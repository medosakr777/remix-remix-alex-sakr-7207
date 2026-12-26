import {
  Compass,
  Cpu,
  FileCode2,
  RotateCcw,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ChangeEvent, DragEvent, useEffect, useMemo, useRef, useState } from 'react';
import { TRANSPONDERS } from '../data/demoData';
import { Translations } from '../i18n';
import { CompareDiffResult, FirmwarePartition, FirmwareReport } from '../types';
import { startSignalBeep, stopSignalBeep } from '../utils/audio';
import {
  analyzeFirmwareBytes,
  compareFirmwareReports,
  generateSampleFirmwareBytes,
} from '../utils/firmwareAnalyzer';
import { MAX_FIRMWARE_BYTES } from '../utils/security';

interface SignalAndToolsViewProps {
  t: Translations;
}

const PARTITION_COLORS: Record<FirmwarePartition['kind'], string> = {
  bootloader: 'bg-amber-500',
  kernel: 'bg-sky-500',
  rootfs: 'bg-emerald-500',
  data: 'bg-indigo-500',
  config: 'bg-rose-500',
  padding: 'bg-[#6B7280]/40',
};

export function SignalAndToolsView({ t }: SignalAndToolsViewProps) {
  const [subTab, setSubTab] = useState<'signal' | 'firmware'>('signal');

  // --- Signal Meter state ---
  const [selectedTpId, setSelectedTpId] = useState(TRANSPONDERS[0].id);
  const selectedTp = useMemo(
    () => TRANSPONDERS.find((tp) => tp.id === selectedTpId) || TRANSPONDERS[0],
    [selectedTpId]
  );

  const [azimuth, setAzimuth] = useState(selectedTp.targetAzimuth - 4);
  const [elevation, setElevation] = useState(selectedTp.targetElevation + 2);
  const [skew, setSkew] = useState(selectedTp.targetSkew - 5);
  const [beepEnabled, setBeepEnabled] = useState(false);

  const metrics = useMemo(() => {
    const dAz = Math.abs(azimuth - selectedTp.targetAzimuth);
    const dEl = Math.abs(elevation - selectedTp.targetElevation);
    const dSk = Math.abs(skew - selectedTp.targetSkew);
    const penalty = dAz * 4.5 + dEl * 6.5 + dSk * 1.4;
    const rawSnr = Math.max(0, Math.min(96, Math.round(96 - penalty)));
    const rawAgc = Math.max(12, Math.min(94, Math.round(92 - penalty * 0.65)));
    const locked = rawSnr >= 48;
    const ber = locked ? Math.max(0, Math.round((96 - rawSnr) * 0.4)) : 999;
    return { snr: rawSnr, agc: rawAgc, ber, locked };
  }, [azimuth, elevation, skew, selectedTp]);

  const snrRef = useRef(metrics.snr);
  snrRef.current = metrics.snr;

  useEffect(() => {
    if (subTab === 'signal' && beepEnabled) {
      startSignalBeep(() => snrRef.current);
      return () => stopSignalBeep();
    }
    stopSignalBeep();
    return undefined;
  }, [beepEnabled, subTab]);

  useEffect(() => {
    return () => stopSignalBeep();
  }, []);

  const handleSelectTp = (id: string) => {
    setSelectedTpId(id);
    const tp = TRANSPONDERS.find((item) => item.id === id);
    if (tp) {
      setAzimuth(tp.targetAzimuth - 3);
      setElevation(tp.targetElevation + 1);
      setSkew(tp.targetSkew - 4);
    }
  };

  // --- Firmware Analyzer state ---
  const [reportA, setReportA] = useState<FirmwareReport | null>(null);
  const [diffResult, setDiffResult] = useState<CompareDiffResult | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileARef = useRef<HTMLInputElement>(null);
  const fileBRef = useRef<HTMLInputElement>(null);

  const isFileWithinLimit = (file: File): boolean => {
    if (file.size > MAX_FIRMWARE_BYTES) {
      setFileError('File exceeds the 64 MB local analysis limit.');
      return false;
    }
    setFileError(null);
    return true;
  };

  const runAnalysis = async (name: string, bytes: Uint8Array) => {
    setIsAnalyzing(true);
    try {
      const report = await analyzeFirmwareBytes(name, bytes);
      setReportA(report);
      setDiffResult(null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileA = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!isFileWithinLimit(file)) {
      e.target.value = '';
      return;
    }
    const buffer = await file.arrayBuffer();
    await runAnalysis(file.name, new Uint8Array(buffer));
    e.target.value = '';
  };

  const handleFileB = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !reportA) return;
    if (!isFileWithinLimit(file)) {
      e.target.value = '';
      return;
    }
    const buffer = await file.arrayBuffer();
    const reportB = await analyzeFirmwareBytes(file.name, new Uint8Array(buffer));
    setDiffResult(compareFirmwareReports(reportA, reportB));
    e.target.value = '';
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (!file || !isFileWithinLimit(file)) return;
    const buffer = await file.arrayBuffer();
    await runAnalysis(file.name, new Uint8Array(buffer));
  };

  const handleLoadSample = async () => {
    const sampleBytes = generateSampleFirmwareBytes('A');
    await runAnalysis('sample_sphe1506t_v3.4.2.bin', sampleBytes);
  };

  const handleCompareWithSampleB = async () => {
    if (!reportA) return;
    const sampleB = await analyzeFirmwareBytes('sample_sphe1506t_v3.4.3.bin', generateSampleFirmwareBytes('B'));
    setDiffResult(compareFirmwareReports(reportA, sampleB));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#E7ECF2]">
            {t.tools.title}
          </h1>
          <p className="mt-1 text-sm text-[#4B5563] dark:text-[#9AA6B6]">{t.tools.subtitle}</p>
        </div>

        <div className="flex w-fit items-center gap-1 rounded-lg bg-[#EAECEF] p-1 dark:bg-[#121821]">
          <button
            type="button"
            onClick={() => setSubTab('signal')}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
              subTab === 'signal'
                ? 'bg-[#FFFFFF] text-[#111827] shadow-xs dark:bg-[#1E293B] dark:text-amber-400'
                : 'text-[#4B5563] hover:text-[#111827] dark:text-[#9AA6B6]'
            }`}
          >
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.tools.tabSignal}</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('firmware')}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
              subTab === 'firmware'
                ? 'bg-[#FFFFFF] text-[#111827] shadow-xs dark:bg-[#1E293B] dark:text-amber-400'
                : 'text-[#4B5563] hover:text-[#111827] dark:text-[#9AA6B6]'
            }`}
          >
            <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.tools.tabFirmware}</span>
          </button>
        </div>
      </div>

      {/* ================= SIGNAL METER TAB ================= */}
      {subTab === 'signal' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Transponder picker */}
          <div className="rounded-xl border border-[#D9DFE7] bg-[#FFFFFF] p-5 dark:border-[#232F40] dark:bg-[#121821] lg:col-span-5">
            <h2 className="text-sm font-semibold text-[#111827] dark:text-[#E7ECF2]">
              {t.tools.signal.selectTransponder}
            </h2>

            <div className="mt-3 divide-y divide-[#EAECEF] dark:divide-[#1F2B3C]">
              {TRANSPONDERS.map((tp) => {
                const active = tp.id === selectedTp.id;
                return (
                  <button
                    key={tp.id}
                    type="button"
                    onClick={() => handleSelectTp(tp.id)}
                    className={`flex w-full items-center justify-between gap-3 py-3 text-start transition-colors ${
                      active ? 'text-amber-600 dark:text-amber-400' : 'text-[#111827] hover:text-amber-600 dark:text-[#E7ECF2] dark:hover:text-amber-400'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{tp.satellite}</p>
                      <p className="mt-0.5 text-xs text-[#6B7280] dark:text-[#707E92]">{tp.channelsHint}</p>
                    </div>
                    <div className="shrink-0 text-end font-mono text-xs tabular-nums">
                      <p className="font-semibold">
                        {tp.isAerial ? `${tp.frequency} MHz` : `${tp.frequency} ${tp.polarization}`}
                      </p>
                      <p className="text-[11px] text-[#6B7280] dark:text-[#707E92]">
                        {tp.isAerial ? `${tp.orbitalPos} · DVB-T2` : `${tp.symbolRate} · ${tp.orbitalPos}`}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Signal Readout & Dish Alignment Sliders */}
          <div className="rounded-xl border border-[#D9DFE7] bg-[#FFFFFF] p-5 dark:border-[#232F40] dark:bg-[#121821] lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-[#6B7280] dark:text-[#707E92]">
                  {selectedTp.satellite} · {selectedTp.system} · {selectedTp.modulation}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-[#111827] dark:text-[#E7ECF2]">
                  {metrics.locked ? t.tools.signal.lockNote : t.tools.signal.noLockNote}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBeepEnabled((prev) => !prev)}
                  className={`flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    beepEnabled
                      ? 'border-amber-500 bg-amber-500 text-[#0B0F14]'
                      : 'border-[#D9DFE7] text-[#111827] hover:bg-[#F4F5F7] dark:border-[#2A394D] dark:text-[#E7ECF2] dark:hover:bg-[#1A2330]'
                  }`}
                >
                  {beepEnabled ? <Volume2 className="h-3.5 w-3.5" aria-hidden="true" /> : <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>{beepEnabled ? t.tools.signal.beepOn : t.tools.signal.beepOff}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAzimuth(selectedTp.targetAzimuth);
                    setElevation(selectedTp.targetElevation);
                    setSkew(selectedTp.targetSkew);
                  }}
                  className="flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#D9DFE7] px-3 py-1.5 text-xs font-medium text-[#4B5563] transition-colors hover:text-[#111827] dark:border-[#2A394D] dark:text-[#9AA6B6] dark:hover:text-[#E7ECF2]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.tools.signal.resetOptimal}</span>
                </button>
              </div>
            </div>

            {/* Big Tabular Readouts */}
            <div className="mt-6 grid grid-cols-3 gap-4 border-y border-[#EAECEF] py-5 dark:border-[#202B3B]">
              <div>
                <p className="text-xs text-[#6B7280] dark:text-[#707E92]">{t.tools.signal.snrLabel}</p>
                <p
                  className={`mt-1 font-mono text-3xl font-bold tabular-nums sm:text-4xl ${
                    metrics.locked ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {metrics.snr}%
                </p>
              </div>
              <div>
                <p className="text-xs text-[#6B7280] dark:text-[#707E92]">{t.tools.signal.agcLabel}</p>
                <p className="mt-1 font-mono text-3xl font-bold text-[#111827] tabular-nums dark:text-[#E7ECF2] sm:text-4xl">
                  {metrics.agc}%
                </p>
              </div>
              <div>
                <p className="text-xs text-[#6B7280] dark:text-[#707E92]">{t.tools.signal.berLabel}</p>
                <p className="mt-1 font-mono text-3xl font-bold text-[#111827] tabular-nums dark:text-[#E7ECF2] sm:text-4xl">
                  {metrics.ber}
                </p>
              </div>
            </div>

            {/* Horizontal Segmented Bars */}
            <div className="mt-5 space-y-3">
              <div>
                <div className="mb-1 flex justify-between text-xs text-[#6B7280] dark:text-[#9AA6B6]">
                  <span>SNR</span>
                  <span className="font-mono tabular-nums">
                    {metrics.locked ? t.status.locked : t.status.noLock}
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-[#EAECEF] dark:bg-[#1A2330]">
                  <div
                    className={`h-full transition-all duration-200 ${metrics.locked ? 'bg-emerald-500' : 'bg-amber-500'}`}
                    style={{ width: `${metrics.snr}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="mb-1 flex justify-between text-xs text-[#6B7280] dark:text-[#9AA6B6]">
                  <span>AGC</span>
                  <span className="font-mono tabular-nums">{metrics.agc}%</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EAECEF] dark:bg-[#1A2330]">
                  <div className="h-full bg-amber-500 transition-all duration-200" style={{ width: `${metrics.agc}%` }} />
                </div>
              </div>
            </div>

            {/* Dish Alignment Sliders */}
            <div className="mt-6 space-y-5">
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <label htmlFor="slider-az" className="font-medium text-[#111827] dark:text-[#E7ECF2]">
                    {t.tools.signal.azimuthLabel}
                  </label>
                  <span className="font-mono text-[#6B7280] tabular-nums dark:text-[#9AA6B6]">
                    {azimuth}° · {t.tools.signal.optimalTarget}: {selectedTp.targetAzimuth}°
                  </span>
                </div>
                <input
                  id="slider-az"
                  type="range"
                  min={selectedTp.targetAzimuth - 20}
                  max={selectedTp.targetAzimuth + 20}
                  value={azimuth}
                  onChange={(e) => setAzimuth(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <label htmlFor="slider-el" className="font-medium text-[#111827] dark:text-[#E7ECF2]">
                    {t.tools.signal.elevationLabel}
                  </label>
                  <span className="font-mono text-[#6B7280] tabular-nums dark:text-[#9AA6B6]">
                    {elevation}° · {t.tools.signal.optimalTarget}: {selectedTp.targetElevation}°
                  </span>
                </div>
                <input
                  id="slider-el"
                  type="range"
                  min={selectedTp.targetElevation - 15}
                  max={selectedTp.targetElevation + 15}
                  value={elevation}
                  onChange={(e) => setElevation(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <label htmlFor="slider-skew" className="font-medium text-[#111827] dark:text-[#E7ECF2]">
                    {t.tools.signal.skewLabel}
                  </label>
                  <span className="font-mono text-[#6B7280] tabular-nums dark:text-[#9AA6B6]">
                    {skew}° · {t.tools.signal.optimalTarget}: {selectedTp.targetSkew}°
                  </span>
                </div>
                <input
                  id="slider-skew"
                  type="range"
                  min={selectedTp.targetSkew - 25}
                  max={selectedTp.targetSkew + 25}
                  value={skew}
                  onChange={(e) => setSkew(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>
            </div>

            <p className="mt-5 text-xs text-[#6B7280] dark:text-[#707E92]">{t.tools.signal.alignmentTip}</p>
          </div>
        </div>
      )}

      {/* ================= FIRMWARE ANALYZER TAB ================= */}
      {subTab === 'firmware' && (
        <div className="space-y-6">
          {/* Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`rounded-xl border border-dashed p-8 text-center transition-colors ${
              isDragging
                ? 'border-amber-500 bg-amber-500/10'
                : 'border-[#C5CDD8] bg-[#FFFFFF] dark:border-[#2C3A4E] dark:bg-[#121821]'
            }`}
          >
            <input ref={fileARef} type="file" onChange={handleFileA} className="hidden" />
            <input ref={fileBRef} type="file" onChange={handleFileB} className="hidden" />
            <Upload className="mx-auto mb-3 h-7 w-7 text-amber-500" aria-hidden="true" />
            <p className="text-base font-semibold text-[#111827] dark:text-[#E7ECF2]">
              {t.tools.firmware.dropTitle}
            </p>
            <p className="mt-1 text-xs text-[#6B7280] dark:text-[#9AA6B6]">
              {t.tools.firmware.dropSubtitle}
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => fileARef.current?.click()}
                className="min-h-[40px] rounded-lg bg-[#111827] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1F2937] dark:bg-amber-500 dark:text-[#0B0F14] dark:hover:bg-amber-400"
              >
                {t.tools.firmware.browseFile}
              </button>
              <button
                type="button"
                onClick={handleLoadSample}
                className="min-h-[40px] rounded-lg border border-[#D9DFE7] px-5 py-2 text-xs font-semibold text-[#111827] transition-colors hover:bg-[#EAECEF] dark:border-[#2A394D] dark:text-[#E7ECF2] dark:hover:bg-[#1A2330]"
              >
                {t.tools.firmware.loadSample}
              </button>
              {reportA && (
                <button
                  type="button"
                  onClick={() => {
                    setReportA(null);
                    setDiffResult(null);
                  }}
                  className="min-h-[40px] px-3 text-xs font-medium text-[#6B7280] underline underline-offset-2 hover:text-[#111827] dark:text-[#9AA6B6] dark:hover:text-[#E7ECF2]"
                >
                  {t.tools.firmware.clearReport}
                </button>
              )}
            </div>
            {fileError && (
              <p className="mt-3 text-xs font-medium text-red-600 dark:text-red-400">{fileError}</p>
            )}
          </div>

          {isAnalyzing && (
            <div className="rounded-xl border border-[#D9DFE7] bg-[#FFFFFF] p-6 text-center text-sm text-[#6B7280] dark:border-[#232F40] dark:bg-[#121821]">
              {t.devices.testingLabel}
            </div>
          )}

          {!reportA && !isAnalyzing && (
            <div className="rounded-xl border border-[#D9DFE7] bg-[#FFFFFF] p-8 text-center dark:border-[#232F40] dark:bg-[#121821]">
              <Cpu className="mx-auto mb-2.5 h-6 w-6 text-[#6B7280] dark:text-[#707E92]" aria-hidden="true" />
              <p className="text-sm font-semibold text-[#111827] dark:text-[#E7ECF2]">
                {t.tools.firmware.emptyStateTitle}
              </p>
              <p className="mx-auto mt-1 max-w-lg text-xs text-[#6B7280] dark:text-[#9AA6B6]">
                {t.tools.firmware.emptyStateDesc}
              </p>
            </div>
          )}

          {reportA && (
            <div className="space-y-6">
              {/* Primary Metrics Summary */}
              <div className="rounded-xl border border-[#D9DFE7] bg-[#FFFFFF] p-5 dark:border-[#232F40] dark:bg-[#121821]">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EAECEF] pb-4 dark:border-[#202B3B]">
                  <div>
                    <p className="font-mono text-sm font-semibold text-amber-600 dark:text-amber-400">
                      {reportA.fileName}
                    </p>
                    <p className="mt-0.5 text-xs text-[#6B7280] dark:text-[#707E92]">
                      {t.tools.firmware.readOnlyNotice}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileBRef.current?.click()}
                      className="min-h-[36px] rounded-lg border border-[#D9DFE7] px-3 py-1.5 text-xs font-medium text-[#111827] transition-colors hover:bg-[#EAECEF] dark:border-[#2A394D] dark:text-[#E7ECF2] dark:hover:bg-[#1A2330]"
                    >
                      {t.tools.firmware.compareBtn}
                    </button>
                    <button
                      type="button"
                      onClick={handleCompareWithSampleB}
                      className="min-h-[36px] rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-700 transition-colors hover:bg-amber-500/20 dark:text-amber-300"
                    >
                      {t.tools.firmware.compareSampleBtn}
                    </button>
                  </div>
                </div>

                <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:grid-cols-4">
                  <div>
                    <dt className="text-xs text-[#6B7280] dark:text-[#707E92]">{t.tools.firmware.platform}</dt>
                    <dd className="mt-1 text-sm font-semibold text-[#111827] dark:text-[#E7ECF2]">
                      {reportA.detectedPlatform}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#6B7280] dark:text-[#707E92]">{t.tools.firmware.architecture}</dt>
                    <dd className="mt-1 text-sm font-semibold text-[#111827] dark:text-[#E7ECF2]">
                      {reportA.architecture}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#6B7280] dark:text-[#707E92]">{t.tools.firmware.fileSize}</dt>
                    <dd className="mt-1 font-mono text-sm font-semibold text-[#111827] tabular-nums dark:text-[#E7ECF2]">
                      {reportA.fileSize.toLocaleString()} {t.tools.firmware.bytesUnit}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#6B7280] dark:text-[#707E92]">{t.tools.firmware.entropy}</dt>
                    <dd className="mt-1 font-mono text-sm font-semibold text-[#111827] tabular-nums dark:text-[#E7ECF2]">
                      {reportA.entropy} {t.tools.firmware.bitsPerByte}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#6B7280] dark:text-[#707E92]">{t.tools.firmware.crc32}</dt>
                    <dd className="mt-1 font-mono text-sm font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                      0x{reportA.crc32}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#6B7280] dark:text-[#707E92]">{t.tools.firmware.customerId}</dt>
                    <dd dir="ltr" className="mt-1 text-start font-mono text-xs font-medium text-[#111827] tabular-nums dark:text-[#E7ECF2]">
                      {reportA.customerIdHex}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-xs text-[#6B7280] dark:text-[#707E92]">{t.tools.firmware.signature}</dt>
                    <dd dir="ltr" className="mt-1 truncate text-start font-mono text-xs text-[#111827] dark:text-[#E7ECF2]">
                      {reportA.signatureMatch}
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 border-t border-[#EAECEF] pt-4 dark:border-[#202B3B]">
                  <p className="text-xs text-[#6B7280] dark:text-[#707E92]">{t.tools.firmware.sha256}</p>
                  <p dir="ltr" className="mt-1 break-all font-mono text-xs text-[#4B5563] dark:text-[#9AA6B6]">
                    {reportA.sha256}
                  </p>
                </div>
              </div>

              {/* Flash Layout Visualization */}
              <div className="rounded-xl border border-[#D9DFE7] bg-[#FFFFFF] p-5 dark:border-[#232F40] dark:bg-[#121821]">
                <h2 className="text-sm font-semibold text-[#111827] dark:text-[#E7ECF2]">
                  {t.tools.firmware.flashMap}
                </h2>
                <div className="mt-3 flex h-7 w-full overflow-hidden rounded-lg">
                  {reportA.partitions.map((part) => (
                    <div
                      key={part.offsetHex}
                      title={`${part.name} (${part.offsetHex})`}
                      className={`${PARTITION_COLORS[part.kind]} h-full border-e border-black/20 last:border-e-0`}
                      style={{ width: `${part.ratio}%` }}
                    />
                  ))}
                </div>
                <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {reportA.partitions.map((part) => (
                    <div key={part.offsetHex} className="flex items-center justify-between gap-2 border-b border-[#EAECEF] py-1.5 text-xs dark:border-[#1E293B]">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`h-2.5 w-2.5 shrink-0 rounded-xs ${PARTITION_COLORS[part.kind]}`} />
                        <span className="truncate text-[#111827] dark:text-[#E7ECF2]">{part.name}</span>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] text-[#6B7280] tabular-nums dark:text-[#707E92]">
                        {part.offsetHex}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Hex Preview & ASCII Strings */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-xl border border-[#D9DFE7] bg-[#FFFFFF] p-5 dark:border-[#232F40] dark:bg-[#121821]">
                  <h2 className="text-sm font-semibold text-[#111827] dark:text-[#E7ECF2]">
                    {t.tools.firmware.hexPreview}
                  </h2>
                  <pre
                    dir="ltr"
                    className="mt-3 overflow-x-auto rounded-lg bg-[#F4F5F7] p-3 font-mono text-[11px] leading-relaxed text-[#1F2937] tabular-nums dark:bg-[#0B0F14] dark:text-[#9AA6B6]"
                  >
                    {Array.from({ length: Math.ceil(reportA.headerHex.length / 16) }, (_, row) => {
                      const slice = reportA.headerHex.slice(row * 16, row * 16 + 16);
                      const offset = (row * 16).toString(16).toUpperCase().padStart(4, '0');
                      return `${offset}: ${slice.join(' ')}`;
                    }).join('\n')}
                  </pre>
                </div>

                <div className="rounded-xl border border-[#D9DFE7] bg-[#FFFFFF] p-5 dark:border-[#232F40] dark:bg-[#121821]">
                  <h2 className="text-sm font-semibold text-[#111827] dark:text-[#E7ECF2]">
                    {t.tools.firmware.asciiStrings}
                  </h2>
                  <div
                    dir="ltr"
                    className="mt-3 max-h-48 space-y-1 overflow-y-auto rounded-lg bg-[#F4F5F7] p-3 font-mono text-xs text-[#1F2937] dark:bg-[#0B0F14] dark:text-[#E7ECF2]"
                  >
                    {reportA.asciiPreview.map((str, idx) => (
                      <div key={`${str}-${idx}`} className="truncate">
                        {str}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Binary Diff Comparison Output */}
              {diffResult && (
                <div className="rounded-xl border border-[#D9DFE7] bg-[#FFFFFF] p-5 dark:border-[#232F40] dark:bg-[#121821]">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-sm font-semibold text-[#111827] dark:text-[#E7ECF2]">
                      {t.tools.firmware.diffSummary}
                    </h2>
                    <p className="font-mono text-xs text-[#6B7280] dark:text-[#9AA6B6]">
                      {diffResult.fileAName} ↔ {diffResult.fileBName}
                    </p>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-4 border-y border-[#EAECEF] py-3.5 text-sm dark:border-[#202B3B]">
                    <div>
                      <p className="text-xs text-[#6B7280] dark:text-[#707E92]">{t.tools.firmware.diffCount}</p>
                      <p className="mt-0.5 font-mono font-bold text-[#111827] tabular-nums dark:text-[#E7ECF2]">
                        {diffResult.differentBytesCount.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#6B7280] dark:text-[#707E92]">{t.tools.firmware.similarity}</p>
                      <p className="mt-0.5 font-mono font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
                        {diffResult.similarityPercent}%
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#6B7280] dark:text-[#707E92]">{t.tools.firmware.crcStatus}</p>
                      <p
                        className={`mt-0.5 font-semibold ${
                          diffResult.crcMatch
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {diffResult.crcMatch ? t.tools.firmware.crcMatch : t.tools.firmware.crcMismatch}
                      </p>
                    </div>
                  </div>

                  {diffResult.firstDiffs.length === 0 ? (
                    <p className="mt-4 text-sm text-emerald-600 dark:text-emerald-400">
                      {t.tools.firmware.noDiffs}
                    </p>
                  ) : (
                    <div className="mt-4 overflow-x-auto">
                      <table dir="ltr" className="w-full max-w-md border-collapse font-mono text-xs tabular-nums">
                        <thead>
                          <tr className="border-b border-[#EAECEF] text-[#6B7280] dark:border-[#202B3B] dark:text-[#707E92]">
                            <th className="py-2 text-start">{t.tools.firmware.offsetCol}</th>
                            <th className="py-2 text-start">{t.tools.firmware.fileACol}</th>
                            <th className="py-2 text-start">{t.tools.firmware.fileBCol}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EAECEF] dark:divide-[#1D2736]">
                          {diffResult.firstDiffs.map((row) => (
                            <tr key={row.offsetHex}>
                              <td className="py-1.5 text-[#6B7280] dark:text-[#9AA6B6]">{row.offsetHex}</td>
                              <td className="py-1.5 text-red-600 dark:text-red-400">0x{row.byteA}</td>
                              <td className="py-1.5 text-emerald-600 dark:text-emerald-400">0x{row.byteB}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
