import { ShieldCheck, X } from 'lucide-react';
import { DEVELOPER_EMAILS, SUPPORT_PHONE } from '../data/demoData';
import { Language } from '../types';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
  brandName: string;
  lang: Language;
}

const COPY: Record<
  Language,
  {
    title: string;
    close: string;
    sections: Array<{ heading: string; body: string }>;
  }
> = {
  ar: {
    title: 'سياسة الخصوصية وحماية البيانات',
    close: 'إغلاق',
    sections: [
      {
        heading: 'البيانات التي نجمعها',
        body: 'عند تسجيل الدخول بحساب Google، نحتفظ فقط بالاسم والبريد الإلكتروني وصورة الحساب لإنشاء ملفك الشخصي داخل التطبيق وتخصيص شاشة الترحيب. يتم حفظ قوائم القنوات وإعدادات الرسيفر محليًا على جهازك فقط.',
      },
      {
        heading: 'كيف نستخدم البيانات',
        body: 'لا نبيع أو نشارك بياناتك مع أي جهات إعلانية أو أطراف ثالثة. تُستخدم بيانات الاتصال بالرسيفر المحلي مباشرةً بين جهازك وجهاز الرسيفر داخل شبكتك المنزلية فقط.',
      },
      {
        heading: 'حذف الحساب والبيانات',
        body: 'يمكنك حذف حسابك وجميع بياناتك المحفوظة في أي وقت مباشرةً من داخل التطبيق عبر قسم الأجهزة والإعدادات ← حذف الحساب.',
      },
      {
        heading: 'التواصل وحساب المطوّر',
        body: `لأي استفسار يخص الخصوصية أو الدعم الفني، تواصل معنا على الرقم: ${SUPPORT_PHONE} أو عبر بريد المطوّر: ${DEVELOPER_EMAILS.join(' / ')}.`,
      },
    ],
  },
  en: {
    title: 'Privacy Policy & Data Protection',
    close: 'Close',
    sections: [
      {
        heading: 'Data we collect',
        body: 'When signing in with Google, we only store your name, email address, and profile photo to personalize your account. Channels, favorites, and receiver settings stay stored locally on your device.',
      },
      {
        heading: 'How we use data',
        body: 'We never sell or share personal information with advertisers or third parties. Local receiver commands are sent directly from your device to your receiver on your LAN.',
      },
      {
        heading: 'Account & data deletion',
        body: 'You can permanently delete your account and stored profile at any time from Devices & Settings → Delete Account.',
      },
      {
        heading: 'Developer & support contact',
        body: `For privacy questions or technical support, call or message: ${SUPPORT_PHONE} or email: ${DEVELOPER_EMAILS.join(' / ')}.`,
      },
    ],
  },
  fr: {
    title: 'Politique de confidentialité',
    close: 'Fermer',
    sections: [
      {
        heading: 'Données collectées',
        body: 'Lors de la connexion Google, seuls votre nom, e-mail et photo de profil sont enregistrés pour votre compte. Vos chaînes et réglages restent stockés localement sur votre appareil.',
      },
      {
        heading: 'Utilisation des données',
        body: 'Nous ne vendons ni ne partageons vos données avec des tiers. Les commandes vers le récepteur sont envoyées directement sur votre réseau local.',
      },
      {
        heading: 'Suppression du compte',
        body: 'Vous pouvez supprimer votre compte et vos données à tout moment depuis Appareils & Paramètres → Supprimer le compte.',
      },
      {
        heading: 'Développeur & support',
        body: `Pour toute question ou assistance technique : ${SUPPORT_PHONE} ou e-mail : ${DEVELOPER_EMAILS.join(' / ')}.`,
      },
    ],
  },
};

export function PrivacyPolicyModal({ isOpen, onClose, brandName, lang }: PrivacyPolicyModalProps) {
  if (!isOpen) return null;
  const copy = COPY[lang];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={copy.title}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#D9DFE7] bg-[#FFFFFF] p-6 text-start shadow-2xl dark:border-[#232F40] dark:bg-[#121821]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#EAECEF] pb-4 dark:border-[#202B3B]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-bold text-[#111827] dark:text-[#E7ECF2]">{copy.title}</h2>
              <p className="text-xs text-[#6B7280] dark:text-[#9AA6B6]">{brandName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="rounded-lg p-1.5 text-[#6B7280] hover:bg-[#EAECEF] dark:text-[#9AA6B6] dark:hover:bg-[#1E293B]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {copy.sections.map((section) => (
            <div key={section.heading}>
              <h3 className="text-sm font-semibold text-[#111827] dark:text-[#E7ECF2]">{section.heading}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#4B5563] dark:text-[#9AA6B6]">{section.body}</p>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 min-h-[42px] w-full rounded-xl bg-[#111827] text-xs font-bold text-white transition-colors hover:bg-[#1F2937] dark:bg-amber-500 dark:text-[#0B0F14] dark:hover:bg-amber-400"
        >
          {copy.close}
        </button>
      </div>
    </div>
  );
}
