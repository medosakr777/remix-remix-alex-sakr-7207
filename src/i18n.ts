import { BouquetId, Language } from './types';

export interface Translations {
  appName: string;
  nav: {
    remote: string;
    channels: string;
    epg: string;
    tools: string;
    devices: string;
    connect: string;
  };
  status: {
    demoMode: string;
    liveMode: string;
    standby: string;
    recording: string;
    muted: string;
    paused: string;
    locked: string;
    noLock: string;
    fta: string;
  };
  welcome: {
    morning: string;
    afternoon: string;
    evening: string;
    defaultGreeting: string;
    addNameBtn: string;
    editNameBtn: string;
    nameLabel: string;
    namePlaceholder: string;
    saveBtn: string;
    clearBtn: string;
    cancelBtn: string;
    osdWelcome: string;
    brandNameLabel: string;
    brandNamePlaceholder: string;
    brandResetBtn: string;
    logoLabel: string;
    logoUploadBtn: string;
    logoResetBtn: string;
    logoErrorMsg: string;
    logoGalleryLabel: string;
    logoSelectedLabel: string;
    anthemPlayLabel: string;
    anthemStopLabel: string;
    anthemSettingsLabel: string;
    anthemUploadBtn: string;
    anthemResetBtn: string;
    anthemDefaultName: string;
    anthemErrorMsg: string;
    trackEuropeanLabel: string;
    trackMonAmourLabel: string;
    installAppBtn: string;
    installGuideTitle: string;
    installGuideAndroid: string;
    installGuideIos: string;
    installApkTitle: string;
    installApkDesc: string;
    offlineNotice: string;
    authGateTitle: string;
    authGateSubtitle: string;
    authGoogleBtn: string;
    authSigningIn: string;
    authSignOutBtn: string;
    authAccountLabel: string;
    authPopupBlocked: string;
    authErrorGeneric: string;
    authTabSignIn: string;
    authTabSignUp: string;
    authNameLabel: string;
    authNamePlaceholder: string;
    authEmailLabel: string;
    authEmailPlaceholder: string;
    authPasswordLabel: string;
    authPasswordPlaceholder: string;
    authSignInBtn: string;
    authSignUpBtn: string;
    authOrDivider: string;
    authErrorNameRequired: string;
    authErrorInvalidEmail: string;
    authErrorWeakPassword: string;
    authErrorEmailInUse: string;
    authErrorInvalidCreds: string;
    authErrorProviderDisabled: string;
    authVerifyNotice: string;
    authShowPassword: string;
    authHidePassword: string;
    privacyPolicyBtn: string;
    deleteAccountBtn: string;
    deleteAccountConfirmBtn: string;
    deleteAccountPrompt: string;
    deleteAccountError: string;
  };
  remote: {
    nowPlaying: string;
    nextProgram: string;
    signalQuality: string;
    signalStrength: string;
    power: string;
    mute: string;
    menu: string;
    exit: string;
    back: string;
    info: string;
    epg: string;
    fav: string;
    recall: string;
    volume: string;
    channel: string;
    audio: string;
    subtitle: string;
    aspect: string;
    keypadShow: string;
    keypadHide: string;
    streamUrlLabel: string;
    streamUrlPlaceholder: string;
    playStream: string;
    returnToDemo: string;
    quickStripTitle: string;
    quickActionsTitle: string;
    sendMessage: string;
    messagePlaceholder: string;
    keyboardHint: string;
    osdMenuTitle: string;
    osdMenuItems: string[];
    redLabel: string;
    greenLabel: string;
    yellowLabel: string;
    blueLabel: string;
    lastCommand: string;
    noCommandYet: string;
    livePlaybackActive: string;
    videoErrorMsg: string;
    sleepTimerLabel: string;
    sleepOff: string;
    sleepMinSuffix: string;
    sleepDoneMsg: string;
  };
  channels: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    importM3u: string;
    exportM3u: string;
    addChannelBtn: string;
    addChannelTitle: string;
    channelNameLabel: string;
    freqLabel: string;
    polLabel: string;
    srLabel: string;
    satLabel: string;
    streamOptionalLabel: string;
    saveChannelBtn: string;
    updateLatestBtn: string;
    autoUpdateLabel: string;
    editChannelBtn: string;
    editChannelTitle: string;
    updatedMsg: string;
    upToDateMsg: string;
    deleteChannelBtn: string;
    aerialHint: string;
    clearCustom: string;
    emptyTitle: string;
    emptyDesc: string;
    addFavorite: string;
    removeFavorite: string;
    watchNow: string;
    countSuffix: string;
    bouquets: Record<BouquetId, string>;
    importedMsg: string;
    importErrorMsg: string;
    tableHeaders: {
      num: string;
      channel: string;
      frequency: string;
      satellite: string;
      signal: string;
      actions: string;
    };
  };
  epg: {
    title: string;
    subtitle: string;
    allChannels: string;
    favoritesOnly: string;
    nowBadge: string;
    upNext: string;
    setReminder: string;
    removeReminder: string;
    reminderActive: string;
    tuneTo: string;
    emptyTitle: string;
    emptyDesc: string;
    minutesUnit: string;
  };
  tools: {
    title: string;
    subtitle: string;
    tabSignal: string;
    tabFirmware: string;
    signal: {
      selectTransponder: string;
      azimuthLabel: string;
      elevationLabel: string;
      skewLabel: string;
      optimalTarget: string;
      resetOptimal: string;
      beepOn: string;
      beepOff: string;
      snrLabel: string;
      agcLabel: string;
      berLabel: string;
      lockNote: string;
      noLockNote: string;
      alignmentTip: string;
    };
    firmware: {
      dropTitle: string;
      dropSubtitle: string;
      browseFile: string;
      loadSample: string;
      compareTitle: string;
      compareBtn: string;
      compareSampleBtn: string;
      clearReport: string;
      readOnlyNotice: string;
      platform: string;
      architecture: string;
      fileSize: string;
      crc32: string;
      sha256: string;
      entropy: string;
      customerId: string;
      signature: string;
      flashMap: string;
      hexPreview: string;
      asciiStrings: string;
      diffSummary: string;
      diffCount: string;
      similarity: string;
      crcStatus: string;
      crcMatch: string;
      crcMismatch: string;
      offsetCol: string;
      fileACol: string;
      fileBCol: string;
      noDiffs: string;
      bytesUnit: string;
      bitsPerByte: string;
      emptyStateTitle: string;
      emptyStateDesc: string;
    };
  };
  devices: {
    title: string;
    subtitle: string;
    savedTitle: string;
    addReceiver: string;
    editReceiver: string;
    activeLabel: string;
    activateBtn: string;
    deleteBtn: string;
    testBtn: string;
    testingLabel: string;
    nameLabel: string;
    protocolLabel: string;
    hostLabel: string;
    portLabel: string;
    httpsLabel: string;
    usernameLabel: string;
    passwordLabel: string;
    saveBtn: string;
    cancelBtn: string;
    corsNotice: string;
    openwebifRefTitle: string;
    copied: string;
    copy: string;
    settingsTitle: string;
    languageLabel: string;
    themeLabel: string;
    darkMode: string;
    lightMode: string;
    soundFeedbackLabel: string;
    enabled: string;
    disabled: string;
    powerActionsTitle: string;
    actionStandby: string;
    actionRestartGui: string;
    actionReboot: string;
    actionScreenshot: string;
    commandLogTitle: string;
    clearLog: string;
    backupTitle: string;
    exportBackup: string;
    importBackup: string;
    backupSuccess: string;
    backupError: string;
    testDemoOk: string;
    testCorsFail: string;
    testHttpOk: string;
    supportTitle: string;
    supportSubtitle: string;
    developerAccountTitle: string;
    developerAccountSubtitle: string;
    callBtn: string;
    whatsappBtn: string;
    replayWelcomeBtn: string;
    enterAppBtn: string;
    protocols: {
      demo: string;
      openwebif: string;
      satip: string;
      custom: string;
    };
  };
  modal: {
    connectTitle: string;
    connectSubtitle: string;
    close: string;
    manageAll: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  ar: {
    appName: 'Alex Sat',
    nav: {
      remote: 'التحكم',
      channels: 'القنوات',
      epg: 'الدليل',
      tools: 'الإشارة والملفات',
      devices: 'الأجهزة',
      connect: 'الرسيفر',
    },
    status: {
      demoMode: 'رسيفر تجريبي',
      liveMode: 'اتصال شبكي',
      standby: 'وضع الاستعداد',
      recording: 'تسجيل',
      muted: 'كتم الصوت',
      paused: 'إيقاف مؤقت',
      locked: 'إشارة ثابتة',
      noLock: 'بانتظار الإشارة',
      fta: 'مفتوحة',
    },
    welcome: {
      morning: 'صباح الخير',
      afternoon: 'نهارك سعيد',
      evening: 'مساء الخير',
      defaultGreeting: 'مرحباً بك في اليكس سات',
      addNameBtn: 'إضافة اسم ترحيب',
      editNameBtn: 'تعديل الاسم',
      nameLabel: 'اسم الترحيب',
      namePlaceholder: 'اكتب اسمك ليظهر في الترحيب...',
      saveBtn: 'حفظ',
      clearBtn: 'مسح',
      cancelBtn: 'إلغاء',
      osdWelcome: 'أهلاً بك،',
      brandNameLabel: 'اسم البرنامج (الشعار)',
      brandNamePlaceholder: 'مثال: أحمد سات',
      brandResetBtn: 'افتراضي',
      logoLabel: 'الشعار الداخلي للتطبيق',
      logoUploadBtn: 'اختيار صورة شعار',
      logoResetBtn: 'استعادة الافتراضي',
      logoErrorMsg: 'الرجاء اختيار صورة صالحة (بحجم أقل من 2MB).',
      logoGalleryLabel: 'معرض شعارات وصور كرة القدم والسينما',
      logoSelectedLabel: 'مفعّل',
      anthemPlayLabel: 'نشيد ليالي الأبطال',
      anthemStopLabel: 'إيقاف الموسيقى',
      anthemSettingsLabel: 'موسيقى دوري الأبطال (النشيد)',
      anthemUploadBtn: 'رفع ملف MP3 خاص',
      anthemResetBtn: 'استعادة النشيد الافتراضي',
      anthemDefaultName: 'سيمفونية ليالي أوروبا (مدمج)',
      anthemErrorMsg: 'الرجاء اختيار ملف صوتي صالح (MP3 / WAV / OGG).',
      trackEuropeanLabel: 'ليالي الأبطال',
      trackMonAmourLabel: 'مونامور هادئة',
      installAppBtn: 'تثبيت كتطبيق هاتف',
      installGuideTitle: 'تثبيت التطبيق على الهاتف أو تحويله إلى APK',
      installGuideAndroid:
        'على أندرويد (متصفح Chrome): اضغط قائمة المتصفح (⋮) ثم اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية» ليعمل كتطبيق كامل بملء الشاشة وبدون إنترنت.',
      installGuideIos:
        'على آيفون (متصفح Safari): اضغط زر المشاركة (Share) بالأسفل ثم اختر «إضافة إلى الشاشة الرئيسية» (Add to Home Screen).',
      installApkTitle: 'للحصول على ملف APK مباشر:',
      installApkDesc:
        'بعد نشر البرنامج برابط مباشر من زر النشر، افتح موقع PWABuilder.com وضع رابط التطبيق لتوليد وتحميل ملف APK جاهز وموقّع لهواتف أندرويد.',
      offlineNotice: 'وضع بدون إنترنت — يتم استخدام البيانات المحفوظة',
      authGateTitle: 'تسجيل الدخول قبل الاستخدام',
      authGateSubtitle: 'سجّل حسابك باستخدام Google للمتابعة واستخدام ريموت القنوات والشبكات الهوائية.',
      authGoogleBtn: 'التسجيل والدخول بحساب Google',
      authSigningIn: 'جارٍ تسجيل الدخول...',
      authSignOutBtn: 'تسجيل الخروج',
      authAccountLabel: 'الحساب المسجّل',
      authPopupBlocked: 'تم حظر نافذة تسجيل الدخول من المتصفح، يرجى السماح بالنوافذ المنبثقة ثم المحاولة مجددًا.',
      authErrorGeneric: 'تعذر تسجيل الدخول حاليًا، يرجى المحاولة مرة أخرى.',
      authTabSignIn: 'تسجيل الدخول',
      authTabSignUp: 'إنشاء حساب',
      authNameLabel: 'الاسم',
      authNamePlaceholder: 'اكتب اسمك الكامل',
      authEmailLabel: 'البريد الإلكتروني',
      authEmailPlaceholder: 'name@example.com',
      authPasswordLabel: 'كلمة المرور',
      authPasswordPlaceholder: '6 أحرف على الأقل',
      authSignInBtn: 'دخول بالبريد وكلمة المرور',
      authSignUpBtn: 'إنشاء الحساب والدخول',
      authOrDivider: 'أو',
      authErrorNameRequired: 'يرجى كتابة الاسم.',
      authErrorInvalidEmail: 'يرجى إدخال بريد إلكتروني صحيح.',
      authErrorWeakPassword: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.',
      authErrorEmailInUse: 'هذا البريد الإلكتروني مسجّل بالفعل، يمكنك تسجيل الدخول.',
      authErrorInvalidCreds: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
      authErrorProviderDisabled: 'التسجيل بالبريد وكلمة المرور غير مفعّل بعد في Firebase Console (Authentication ← Sign-in method ← Email/Password).',
      authVerifyNotice: 'تم إنشاء الحساب وإرسال رابط تأكيد إلى بريدك الإلكتروني.',
      authShowPassword: 'إظهار كلمة المرور',
      authHidePassword: 'إخفاء كلمة المرور',
      privacyPolicyBtn: 'سياسة الخصوصية',
      deleteAccountBtn: 'حذف الحساب',
      deleteAccountConfirmBtn: 'تأكيد الحذف النهائي',
      deleteAccountPrompt: 'سيتم حذف حسابك وملفك الشخصي نهائيًا. هل أنت متأكد؟',
      deleteAccountError: 'يرجى تسجيل الخروج ثم الدخول مجددًا قبل حذف الحساب لأسباب أمنية.',
    },
    remote: {
      nowPlaying: 'يُعرض الآن',
      nextProgram: 'التالي',
      signalQuality: 'الجودة SNR',
      signalStrength: 'القوة AGC',
      power: 'طاقة',
      mute: 'كتم',
      menu: 'القائمة',
      exit: 'خروج',
      back: 'رجوع',
      info: 'معلومات',
      epg: 'الدليل',
      fav: 'المفضلة',
      recall: 'السابقة',
      volume: 'الصوت',
      channel: 'القناة',
      audio: 'الصوتيات',
      subtitle: 'الترجمة',
      aspect: 'الأبعاد',
      keypadShow: 'الأرقام',
      keypadHide: 'إخفاء الأرقام',
      streamUrlLabel: 'رابط بث مباشر (اختياري)',
      streamUrlPlaceholder: 'https://example.com/stream.m3u8 أو رابط الرسيفر المحلي',
      playStream: 'تشغيل',
      returnToDemo: 'العودة للشاشة التجريبية',
      quickStripTitle: 'القنوات السريعة',
      quickActionsTitle: 'إجراءات سريعة',
      sendMessage: 'إرسال للشاشة',
      messagePlaceholder: 'اكتب رسالة لتظهر على شاشة التلفزيون...',
      keyboardHint: 'يدعم لوحة المفاتيح: الأسهم · Enter · Esc · +/− · الأرقام 0–9 · M كتم',
      osdMenuTitle: 'القائمة الرئيسية للرسيفر',
      osdMenuItems: [
        'إدارة القنوات والمفضلة',
        'دليل البرامج الإلكتروني',
        'إعدادات الهوائي والأقمار',
        'معلومات الجهاز والتشفير',
        'إعدادات الشبكة والـ SAT>IP',
        'مؤقتات التسجيل',
      ],
      redLabel: 'تسجيل',
      greenLabel: 'الصوتيات',
      yellowLabel: 'الترجمة',
      blueLabel: 'المفضلة',
      lastCommand: 'آخر أمر مرسل',
      noCommandYet: 'لم يُرسل أمر بعد',
      livePlaybackActive: 'بث مخصص نشط',
      videoErrorMsg: 'تعذر تشغيل رابط البث داخل المتصفح. تأكد من الرابط أو دعم CORS/HTTPS.',
      sleepTimerLabel: 'مؤقت النوم',
      sleepOff: 'إيقاف',
      sleepMinSuffix: 'د',
      sleepDoneMsg: 'انتهى مؤقت النوم — تم الانتقال لوضع الاستعداد',
    },
    channels: {
      title: 'قائمة القنوات',
      subtitle: 'تصفح القنوات حسب الباقة، احفظ المفضلة، أو استورد ملف M3U خاص بك.',
      searchPlaceholder: 'ابحث باسم القناة، الرقم، أو التردد...',
      importM3u: 'استيراد M3U',
      exportM3u: 'تصدير M3U',
      addChannelBtn: 'إضافة قناة',
      addChannelTitle: 'إضافة قناة جديدة يدوياً',
      channelNameLabel: 'اسم القناة',
      freqLabel: 'التردد (MHz)',
      polLabel: 'الاستقطاب',
      srLabel: 'معدل الترميز',
      satLabel: 'القمر',
      streamOptionalLabel: 'رابط البث المباشر (اختياري)',
      saveChannelBtn: 'حفظ القناة',
      updateLatestBtn: 'تحديث أحدث القنوات',
      autoUpdateLabel: 'تحديث تلقائي',
      editChannelBtn: 'تعديل',
      editChannelTitle: 'تعديل بيانات القناة',
      updatedMsg: 'تم تحديث قائمة القنوات وإضافة القنوات الجديدة',
      upToDateMsg: 'قائمة القنوات محدّثة بأحدث الترددات',
      deleteChannelBtn: 'حذف',
      aerialHint: 'الشبكات الهوائية الأرضية (DVB-T2 / UHF)',
      clearCustom: 'حذف المستوردة',
      emptyTitle: 'لا توجد قنوات مطابقة',
      emptyDesc: 'جرّب تغيير كلمة البحث أو اختيار باقة أخرى لعرض القنوات.',
      addFavorite: 'إضافة للمفضلة',
      removeFavorite: 'إزالة من المفضلة',
      watchNow: 'تشغيل',
      countSuffix: 'قناة',
      bouquets: {
        all: 'الكل',
        favorites: 'المفضلة',
        aerial: 'الشبكات الهوائية',
        sports: 'الرياضة',
        news: 'الأخبار',
        movies: 'الأفلام',
        drama: 'الدراما',
        documentary: 'الوثائقي',
        family: 'الأسرة',
        custom: 'المستوردة',
      },
      importedMsg: 'تم استيراد القنوات بنجاح',
      importErrorMsg: 'لم يتم العثور على روابط صالحة داخل الملف',
      tableHeaders: {
        num: '#',
        channel: 'القناة',
        frequency: 'التردد والاستقطاب',
        satellite: 'القمر',
        signal: 'الجودة',
        actions: 'إجراء',
      },
    },
    epg: {
      title: 'دليل البرامج الإلكتروني',
      subtitle: 'جدول البث الحالي والقادم مع إمكانية ضبط تذكير والانتقال المباشر للقناة.',
      allChannels: 'جميع القنوات',
      favoritesOnly: 'المفضلة فقط',
      nowBadge: 'الآن',
      upNext: 'قادم',
      setReminder: 'تذكير',
      removeReminder: 'إلغاء التذكير',
      reminderActive: 'تم ضبط التذكير',
      tuneTo: 'مشاهدة',
      emptyTitle: 'لا توجد برامج معروضة',
      emptyDesc: 'أضف قنوات إلى المفضلة أو اعرض جميع القنوات لمتابعة جدول البث.',
      minutesUnit: 'دقيقة',
    },
    tools: {
      title: 'مقياس الإشارة ومحلل السوفتوير',
      subtitle: 'أدوات ضبط الطبق الفضائي وفحص ملفات السوفتوير (قراءة فقط داخل المتصفح).',
      tabSignal: 'مقياس الإشارة',
      tabFirmware: 'محلل السوفتوير',
      signal: {
        selectTransponder: 'اختر القمر والتردد',
        azimuthLabel: 'الاتجاه الأفقي (Azimuth)',
        elevationLabel: 'زاوية الارتفاع (Elevation)',
        skewLabel: 'ميل اللاقط (LNB Skew)',
        optimalTarget: 'الزاوية المثالية',
        resetOptimal: 'ضبط على الإشارة المثالية',
        beepOn: 'إيقاف صوت الضبط',
        beepOff: 'تشغيل صوت الضبط',
        snrLabel: 'جودة الإشارة SNR',
        agcLabel: 'قوة الإشارة AGC',
        berLabel: 'معدل الخطأ BER',
        lockNote: 'تم التقاط القمر والتردد بنجاح',
        noLockNote: 'حرّك المحاور للاقتراب من الزاوية المثالية للقمر',
        alignmentTip: 'يرتفع تردد الصفير الصوتي تلقائياً كلما اقتربت من أعلى جودة SNR.',
      },
      firmware: {
        dropTitle: 'اسحب ملف السوفتوير هنا أو اختره من جهازك',
        dropSubtitle: 'يدعم ملفات .bin / .abs / .img — التحليل يتم محلياً بالكامل (قراءة فقط دون رفع).',
        browseFile: 'اختيار ملف',
        loadSample: 'تجربة ملف عيّنة',
        compareTitle: 'مقارنة ثنائية مع ملف آخر',
        compareBtn: 'اختيار الملف الثاني',
        compareSampleBtn: 'مقارنة بنسخة v3.4.3',
        clearReport: 'مسح التقرير',
        readOnlyNotice: 'فحص محلي آمن للبيانات فقط — لا يتم تعديل الملف أو رفعه لأي خادم.',
        platform: 'العائلة المتوقعة',
        architecture: 'المعمارية',
        fileSize: 'الحجم',
        crc32: 'تحقق CRC32',
        sha256: 'بصمة SHA-256',
        entropy: 'الإنتروبيا',
        customerId: 'معرّف العميل (Header)',
        signature: 'التوقيع المكتشف',
        flashMap: 'تخطيط الذاكرة التقريبي (Flash Layout)',
        hexPreview: 'أول 128 بايت (Hex)',
        asciiStrings: 'النصوص والسلاسل المستخرجة',
        diffSummary: 'نتيجة المقارنة الثنائية',
        diffCount: 'بايتات مختلفة',
        similarity: 'نسبة التطابق',
        crcStatus: 'تطابق CRC32',
        crcMatch: 'متطابق',
        crcMismatch: 'مختلف',
        offsetCol: 'العنوان',
        fileACol: 'الملف الأول',
        fileBCol: 'الملف الثاني',
        noDiffs: 'الملفان متطابقان تماماً بايت ببايت.',
        bytesUnit: 'بايت',
        bitsPerByte: 'بت/بايت',
        emptyStateTitle: 'لم يتم اختيار ملف بعد',
        emptyStateDesc: 'ارفع ملف سوفتوير رسيفر أو اضغط «تجربة ملف عيّنة» لمعاينة الفحص الكامل للذاكرة والبصمات.',
      },
    },
    devices: {
      title: 'الأجهزة وإعدادات الاتصال',
      subtitle: 'أضف أجهزة الرسيفر على شبكتك المحلية (OpenWebif / SAT>IP) وتبدّل بينها وبين الوضع التجريبي.',
      savedTitle: 'أجهزة الرسيفر المحفوظة',
      addReceiver: 'إضافة رسيفر',
      editReceiver: 'تعديل الرسيفر',
      activeLabel: 'نشط حالياً',
      activateBtn: 'تفعيل',
      deleteBtn: 'حذف',
      testBtn: 'فحص الاتصال',
      testingLabel: 'جارٍ الفحص...',
      nameLabel: 'اسم الجهاز',
      protocolLabel: 'البروتوكول',
      hostLabel: 'عنوان IP أو Hostname',
      portLabel: 'المنفذ (Port)',
      httpsLabel: 'استخدام اتصال آمن HTTPS',
      usernameLabel: 'اسم المستخدم (اختياري)',
      passwordLabel: 'كلمة المرور (اختياري)',
      saveBtn: 'حفظ الجهاز',
      cancelBtn: 'إلغاء',
      corsNotice: 'ملاحظة شبكية: يتم الاتصال مباشرة من متصفحك إلى عنوان الـ IP المحلي. قد يمنع المتصفح الطلبات المباشرة عبر HTTP من صفحة HTTPS (CORS أو Mixed Content)، ويمكنك دائماً نسخ رابط OpenWebif وتجربته محلياً.',
      openwebifRefTitle: 'روابط أوامر OpenWebif المباشرة',
      copied: 'تم النسخ',
      copy: 'نسخ',
      settingsTitle: 'تفضيلات التطبيق',
      languageLabel: 'اللغة',
      themeLabel: 'المظهر',
      darkMode: 'داكن',
      lightMode: 'فاتح',
      soundFeedbackLabel: 'صوت نقرات الريموت',
      enabled: 'مفعّل',
      disabled: 'معطّل',
      powerActionsTitle: 'أوامر التحكم بالجهاز',
      actionStandby: 'وضع الاستعداد',
      actionRestartGui: 'إعادة تشغيل الواجهة',
      actionReboot: 'إعادة تشغيل كاملة',
      actionScreenshot: 'طلب لقطة شاشة',
      commandLogTitle: 'سجل الأوامر الأخيرة',
      clearLog: 'مسح السجل',
      backupTitle: 'النسخ الاحتياطي للإعدادات',
      exportBackup: 'تصدير نسخة JSON',
      importBackup: 'استعادة نسخة',
      backupSuccess: 'تمت استعادة الإعدادات بنجاح',
      backupError: 'ملف النسخة الاحتياطية غير صالح',
      testDemoOk: 'الرسيفر التجريبي يعمل محلياً وجاهز للاستجابة الفورية.',
      testCorsFail: 'تعذر الوصول المباشر من المتصفح (تحقق من IP أو نفس شبكة Wi-Fi أو قيود CORS/HTTPS).',
      testHttpOk: 'تم استلام استجابة من الرسيفر بنجاح.',
      supportTitle: 'الدعم الفني',
      supportSubtitle: 'للمساعدة في ضبط الرسيفر أو الشبكات الهوائية أو تحديث القنوات:',
      developerAccountTitle: 'حساب المطوّر',
      developerAccountSubtitle: 'البريد الرسمي للمطوّر وتوثيق المتاجر:',
      callBtn: 'اتصال مباشر',
      whatsappBtn: 'واتساب',
      replayWelcomeBtn: 'عرض شاشة الترحيب',
      enterAppBtn: 'دخول للبرنامج',
      protocols: {
        demo: 'تجريبي مدمج (Demo)',
        openwebif: 'Enigma2 / OpenWebif',
        satip: 'SAT>IP',
        custom: 'HTTP مخصص',
      },
    },
    modal: {
      connectTitle: 'اختيار الرسيفر',
      connectSubtitle: 'التبديل السريع بين الوضع التجريبي وأجهزتك المحفوظة',
      close: 'إغلاق',
      manageAll: 'إدارة الأجهزة والإعدادات',
    },
  },
  en: {
    appName: 'Alex Sat',
    nav: {
      remote: 'Remote',
      channels: 'Channels',
      epg: 'Guide',
      tools: 'Signal & Files',
      devices: 'Devices',
      connect: 'Receiver',
    },
    status: {
      demoMode: 'Demo receiver',
      liveMode: 'Network link',
      standby: 'Standby',
      recording: 'REC',
      muted: 'Muted',
      paused: 'Paused',
      locked: 'Locked',
      noLock: 'No lock',
      fta: 'FTA',
    },
    welcome: {
      morning: 'Good morning',
      afternoon: 'Good afternoon',
      evening: 'Good evening',
      defaultGreeting: 'Welcome to Alex Sat',
      addNameBtn: 'Set welcome name',
      editNameBtn: 'Edit name',
      nameLabel: 'Welcome name',
      namePlaceholder: 'Enter your name for the greeting...',
      saveBtn: 'Save',
      clearBtn: 'Clear',
      cancelBtn: 'Cancel',
      osdWelcome: 'Welcome back,',
      brandNameLabel: 'App name (brand)',
      brandNamePlaceholder: 'e.g., My Sat Hub',
      brandResetBtn: 'Reset',
      logoLabel: 'Internal app logo',
      logoUploadBtn: 'Upload logo image',
      logoResetBtn: 'Restore default',
      logoErrorMsg: 'Please choose a valid image under 2 MB.',
      logoGalleryLabel: 'Football & Cinema Logo Gallery',
      logoSelectedLabel: 'Active',
      anthemPlayLabel: 'Champions Anthem',
      anthemStopLabel: 'Stop Music',
      anthemSettingsLabel: 'Champions Night Anthem',
      anthemUploadBtn: 'Upload custom MP3',
      anthemResetBtn: 'Restore built-in',
      anthemDefaultName: 'European Nights Symphony (Built-in)',
      anthemErrorMsg: 'Please choose a valid audio file (MP3 / WAV / OGG).',
      trackEuropeanLabel: 'European Nights',
      trackMonAmourLabel: 'Mon Amour Mood',
      installAppBtn: 'Install App',
      installGuideTitle: 'Install on Mobile or Package as APK',
      installGuideAndroid:
        'On Android (Chrome): open the browser menu (⋮) and tap “Install app” or “Add to Home screen” to run full-screen offline.',
      installGuideIos:
        'On iPhone/iPad (Safari): tap the Share button and choose “Add to Home Screen”.',
      installApkTitle: 'To generate an APK file:',
      installApkDesc:
        'After publishing the app to a live URL, paste the URL into PWABuilder.com to generate and download a signed Android APK package.',
      offlineNotice: 'Offline mode — using cached data',
      authGateTitle: 'Sign in before continuing',
      authGateSubtitle: 'Register with your Google account to access the satellite and aerial remote.',
      authGoogleBtn: 'Continue with Google',
      authSigningIn: 'Signing in...',
      authSignOutBtn: 'Sign out',
      authAccountLabel: 'Signed-in account',
      authPopupBlocked: 'Popup was blocked by your browser. Please allow popups and try again.',
      authErrorGeneric: 'Could not sign in right now. Please try again.',
      authTabSignIn: 'Sign in',
      authTabSignUp: 'Create account',
      authNameLabel: 'Name',
      authNamePlaceholder: 'Enter your full name',
      authEmailLabel: 'Email',
      authEmailPlaceholder: 'name@example.com',
      authPasswordLabel: 'Password',
      authPasswordPlaceholder: 'At least 6 characters',
      authSignInBtn: 'Sign in with password',
      authSignUpBtn: 'Create account',
      authOrDivider: 'or',
      authErrorNameRequired: 'Please enter your name.',
      authErrorInvalidEmail: 'Please enter a valid email address.',
      authErrorWeakPassword: 'Password must be at least 6 characters.',
      authErrorEmailInUse: 'This email is already registered. Try signing in.',
      authErrorInvalidCreds: 'Invalid email or password.',
      authErrorProviderDisabled: 'Email/Password sign-in is not enabled yet in Firebase Console (Authentication → Sign-in method → Email/Password).',
      authVerifyNotice: 'Account created and a verification link has been sent to your email.',
      authShowPassword: 'Show password',
      authHidePassword: 'Hide password',
      privacyPolicyBtn: 'Privacy Policy',
      deleteAccountBtn: 'Delete Account',
      deleteAccountConfirmBtn: 'Confirm Delete',
      deleteAccountPrompt: 'This permanently deletes your account and profile. Are you sure?',
      deleteAccountError: 'For security, please sign out and sign back in before deleting your account.',
    },
    remote: {
      nowPlaying: 'Now playing',
      nextProgram: 'Up next',
      signalQuality: 'Quality SNR',
      signalStrength: 'Level AGC',
      power: 'Power',
      mute: 'Mute',
      menu: 'Menu',
      exit: 'Exit',
      back: 'Back',
      info: 'Info',
      epg: 'EPG',
      fav: 'Fav',
      recall: 'Prev',
      volume: 'Volume',
      channel: 'Channel',
      audio: 'Audio',
      subtitle: 'Subs',
      aspect: 'Aspect',
      keypadShow: 'Keypad',
      keypadHide: 'Hide keys',
      streamUrlLabel: 'Live stream URL (optional)',
      streamUrlPlaceholder: 'https://example.com/stream.m3u8 or local receiver URL',
      playStream: 'Play',
      returnToDemo: 'Back to demo screen',
      quickStripTitle: 'Quick channels',
      quickActionsTitle: 'Quick actions',
      sendMessage: 'Send to TV',
      messagePlaceholder: 'Type an on-screen message for the receiver...',
      keyboardHint: 'Keyboard: Arrows · Enter · Esc · +/− · 0–9 · M mute',
      osdMenuTitle: 'Receiver Main Menu',
      osdMenuItems: [
        'Channel Lists & Favorites',
        'Electronic Program Guide',
        'Antenna & Satellite Setup',
        'Device & Tuner Information',
        'Network & SAT>IP Settings',
        'Recording Timers',
      ],
      redLabel: 'Record',
      greenLabel: 'Audio',
      yellowLabel: 'Subtitle',
      blueLabel: 'Favorites',
      lastCommand: 'Last command',
      noCommandYet: 'No command sent yet',
      livePlaybackActive: 'Custom stream active',
      videoErrorMsg: 'Unable to play stream in browser. Check URL or CORS/HTTPS headers.',
      sleepTimerLabel: 'Sleep timer',
      sleepOff: 'Off',
      sleepMinSuffix: 'm',
      sleepDoneMsg: 'Sleep timer finished — entering standby',
    },
    channels: {
      title: 'Channel List',
      subtitle: 'Browse bouquets, manage favorites, or import your own M3U playlist.',
      searchPlaceholder: 'Search by channel name, number, or frequency...',
      importM3u: 'Import M3U',
      exportM3u: 'Export M3U',
      addChannelBtn: 'Add channel',
      addChannelTitle: 'Add channel manually',
      channelNameLabel: 'Channel name',
      freqLabel: 'Frequency (MHz)',
      polLabel: 'Polarization',
      srLabel: 'Symbol rate',
      satLabel: 'Satellite',
      streamOptionalLabel: 'Stream URL (optional)',
      saveChannelBtn: 'Save channel',
      updateLatestBtn: 'Update latest channels',
      autoUpdateLabel: 'Auto-update',
      editChannelBtn: 'Edit',
      editChannelTitle: 'Edit channel',
      updatedMsg: 'Channel lineup updated with latest entries',
      upToDateMsg: 'Channel list is already up to date',
      deleteChannelBtn: 'Delete',
      aerialHint: 'Terrestrial Aerial Networks (DVB-T2 / UHF)',
      clearCustom: 'Clear imported',
      emptyTitle: 'No matching channels',
      emptyDesc: 'Try another search term or select a different bouquet.',
      addFavorite: 'Add favorite',
      removeFavorite: 'Remove favorite',
      watchNow: 'Tune',
      countSuffix: 'channels',
      bouquets: {
        all: 'All',
        favorites: 'Favorites',
        aerial: 'Aerial DVB-T2',
        sports: 'Sports',
        news: 'News',
        movies: 'Movies',
        drama: 'Drama',
        documentary: 'Documentary',
        family: 'Family',
        custom: 'Imported',
      },
      importedMsg: 'Channels imported successfully',
      importErrorMsg: 'No valid stream entries found in file',
      tableHeaders: {
        num: '#',
        channel: 'Channel',
        frequency: 'Frequency / Pol',
        satellite: 'Satellite',
        signal: 'SNR',
        actions: 'Action',
      },
    },
    epg: {
      title: 'Program Guide',
      subtitle: 'Current and upcoming broadcasts with local reminders and one-tap tuning.',
      allChannels: 'All channels',
      favoritesOnly: 'Favorites only',
      nowBadge: 'Now',
      upNext: 'Next',
      setReminder: 'Remind',
      removeReminder: 'Cancel',
      reminderActive: 'Reminder set',
      tuneTo: 'Watch',
      emptyTitle: 'No programs to display',
      emptyDesc: 'Add channels to favorites or switch back to all channels.',
      minutesUnit: 'min',
    },
    tools: {
      title: 'Signal Meter & Firmware Analyzer',
      subtitle: 'Satellite dish alignment utility and read-only client-side firmware inspector.',
      tabSignal: 'Signal Meter',
      tabFirmware: 'Firmware Analyzer',
      signal: {
        selectTransponder: 'Select satellite & transponder',
        azimuthLabel: 'Azimuth',
        elevationLabel: 'Elevation',
        skewLabel: 'LNB Skew',
        optimalTarget: 'Target',
        resetOptimal: 'Align to optimal',
        beepOn: 'Mute finder tone',
        beepOff: 'Enable finder tone',
        snrLabel: 'Signal Quality SNR',
        agcLabel: 'Signal Level AGC',
        berLabel: 'Bit Error Rate BER',
        lockNote: 'Transponder locked',
        noLockNote: 'Adjust angles closer to target coordinates',
        alignmentTip: 'Audio pitch rises smoothly as SNR quality improves.',
      },
      firmware: {
        dropTitle: 'Drop firmware image here or browse',
        dropSubtitle: 'Supports .bin / .abs / .img — inspected locally in read-only mode.',
        browseFile: 'Browse file',
        loadSample: 'Load sample dump',
        compareTitle: 'Binary comparison',
        compareBtn: 'Pick second file',
        compareSampleBtn: 'Diff vs v3.4.3 sample',
        clearReport: 'Clear report',
        readOnlyNotice: 'Read-only local inspection — files never leave your browser.',
        platform: 'Detected family',
        architecture: 'Architecture',
        fileSize: 'File size',
        crc32: 'CRC32 checksum',
        sha256: 'SHA-256 digest',
        entropy: 'Entropy',
        customerId: 'Header / Customer ID',
        signature: 'Signature match',
        flashMap: 'Estimated Flash Layout',
        hexPreview: 'First 128 bytes (Hex)',
        asciiStrings: 'Extracted ASCII strings',
        diffSummary: 'Comparison result',
        diffCount: 'Different bytes',
        similarity: 'Similarity',
        crcStatus: 'CRC32 check',
        crcMatch: 'Match',
        crcMismatch: 'Mismatch',
        offsetCol: 'Offset',
        fileACol: 'File A',
        fileBCol: 'File B',
        noDiffs: 'Files are byte-for-byte identical.',
        bytesUnit: 'bytes',
        bitsPerByte: 'bits/byte',
        emptyStateTitle: 'No file loaded',
        emptyStateDesc: 'Drop a receiver firmware dump or click "Load sample dump" to inspect checksums, layout, and strings.',
      },
    },
    devices: {
      title: 'Receivers & Settings',
      subtitle: 'Manage local Wi-Fi receivers (OpenWebif / SAT>IP) and switch anytime with the built-in demo.',
      savedTitle: 'Saved receivers',
      addReceiver: 'Add receiver',
      editReceiver: 'Edit receiver',
      activeLabel: 'Active',
      activateBtn: 'Use',
      deleteBtn: 'Delete',
      testBtn: 'Test link',
      testingLabel: 'Testing...',
      nameLabel: 'Device name',
      protocolLabel: 'Protocol',
      hostLabel: 'IP address or hostname',
      portLabel: 'Port',
      httpsLabel: 'Use HTTPS',
      usernameLabel: 'Username (optional)',
      passwordLabel: 'Password (optional)',
      saveBtn: 'Save device',
      cancelBtn: 'Cancel',
      corsNotice: 'Network note: requests go straight from your browser to your LAN IP. Browser CORS or HTTPS mixed-content policies may block direct HTTP calls; OpenWebif URLs below can also be copied for local testing.',
      openwebifRefTitle: 'Direct OpenWebif endpoints',
      copied: 'Copied',
      copy: 'Copy',
      settingsTitle: 'Preferences',
      languageLabel: 'Language',
      themeLabel: 'Appearance',
      darkMode: 'Dark',
      lightMode: 'Light',
      soundFeedbackLabel: 'Remote click sound',
      enabled: 'On',
      disabled: 'Off',
      powerActionsTitle: 'Receiver actions',
      actionStandby: 'Standby',
      actionRestartGui: 'Restart GUI',
      actionReboot: 'Full reboot',
      actionScreenshot: 'Capture OSD',
      commandLogTitle: 'Recent commands',
      clearLog: 'Clear',
      backupTitle: 'Settings backup',
      exportBackup: 'Export JSON',
      importBackup: 'Restore JSON',
      backupSuccess: 'Settings restored successfully',
      backupError: 'Invalid backup file',
      testDemoOk: 'Built-in demo receiver is ready locally.',
      testCorsFail: 'Direct browser connection failed (verify IP, LAN access, or CORS/HTTPS policy).',
      testHttpOk: 'Received response from receiver.',
      supportTitle: 'Technical Support',
      supportSubtitle: 'For receiver setup, aerial networks, or channel updates:',
      developerAccountTitle: 'Developer Account',
      developerAccountSubtitle: 'Official developer & store contact emails:',
      callBtn: 'Call now',
      whatsappBtn: 'WhatsApp',
      replayWelcomeBtn: 'Show welcome screen',
      enterAppBtn: 'Enter app',
      protocols: {
        demo: 'Built-in Demo',
        openwebif: 'Enigma2 / OpenWebif',
        satip: 'SAT>IP',
        custom: 'Custom HTTP',
      },
    },
    modal: {
      connectTitle: 'Select Receiver',
      connectSubtitle: 'Switch between demo mode and saved local receivers',
      close: 'Close',
      manageAll: 'Manage devices & settings',
    },
  },
  fr: {
    appName: 'Alex Sat',
    nav: {
      remote: 'Télécommande',
      channels: 'Chaînes',
      epg: 'Guide',
      tools: 'Signal & Fichiers',
      devices: 'Appareils',
      connect: 'Récepteur',
    },
    status: {
      demoMode: 'Mode démo',
      liveMode: 'Réseau local',
      standby: 'Veille',
      recording: 'REC',
      muted: 'Muet',
      paused: 'Pause',
      locked: 'Verrouillé',
      noLock: 'Sans signal',
      fta: 'Clair',
    },
    welcome: {
      morning: 'Bonjour',
      afternoon: 'Bon après-midi',
      evening: 'Bonsoir',
      defaultGreeting: 'Bienvenue sur Alex Sat',
      addNameBtn: 'Ajouter un nom',
      editNameBtn: 'Modifier le nom',
      nameLabel: 'Nom d’accueil',
      namePlaceholder: 'Saisissez votre prénom...',
      saveBtn: 'Enregistrer',
      clearBtn: 'Effacer',
      cancelBtn: 'Annuler',
      osdWelcome: 'Bienvenue,',
      brandNameLabel: 'Nom de l’application',
      brandNamePlaceholder: 'ex. Mon Sat Pro',
      brandResetBtn: 'Défaut',
      logoLabel: 'Logo interne de l’application',
      logoUploadBtn: 'Importer un logo',
      logoResetBtn: 'Réinitialiser',
      logoErrorMsg: 'Veuillez choisir une image valide (moins de 2 Mo).',
      logoGalleryLabel: 'Galerie Football & Cinéma',
      logoSelectedLabel: 'Actif',
      anthemPlayLabel: 'Hymne des Champions',
      anthemStopLabel: 'Arrêter la musique',
      anthemSettingsLabel: 'Musique Soirée des Champions',
      anthemUploadBtn: 'Importer un MP3',
      anthemResetBtn: 'Restaurer l’hymne',
      anthemDefaultName: 'Symphonie Européenne (Intégrée)',
      anthemErrorMsg: 'Veuillez choisir un fichier audio valide (MP3 / WAV / OGG).',
      trackEuropeanLabel: 'Soirée Européenne',
      trackMonAmourLabel: 'Ambiance Mon Amour',
      installAppBtn: 'Installer l’app',
      installGuideTitle: 'Installer sur mobile ou créer un APK',
      installGuideAndroid:
        'Sur Android (Chrome) : ouvrez le menu (⋮) puis choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».',
      installGuideIos:
        'Sur iPhone/iPad (Safari) : touchez le bouton Partager puis « Sur l’écran d’accueil ».',
      installApkTitle: 'Pour générer un fichier APK :',
      installApkDesc:
        'Une fois l’application publiée, collez son lien dans PWABuilder.com pour télécharger un fichier APK Android signé.',
      offlineNotice: 'Mode hors ligne — données en cache',
      authGateTitle: 'Connexion requise',
      authGateSubtitle: 'Connectez-vous avec Google pour accéder à la télécommande satellite et TNT.',
      authGoogleBtn: 'Continuer avec Google',
      authSigningIn: 'Connexion en cours...',
      authSignOutBtn: 'Déconnexion',
      authAccountLabel: 'Compte connecté',
      authPopupBlocked: 'La fenêtre a été bloquée par votre navigateur. Autorisez les pop-ups puis réessayez.',
      authErrorGeneric: 'Impossible de se connecter pour le moment. Réessayez.',
      authTabSignIn: 'Connexion',
      authTabSignUp: 'Créer un compte',
      authNameLabel: 'Nom',
      authNamePlaceholder: 'Entrez votre nom complet',
      authEmailLabel: 'E-mail',
      authEmailPlaceholder: 'nom@exemple.com',
      authPasswordLabel: 'Mot de passe',
      authPasswordPlaceholder: '6 caractères minimum',
      authSignInBtn: 'Se connecter',
      authSignUpBtn: 'Créer le compte',
      authOrDivider: 'ou',
      authErrorNameRequired: 'Veuillez saisir votre nom.',
      authErrorInvalidEmail: 'Veuillez saisir une adresse e-mail valide.',
      authErrorWeakPassword: 'Le mot de passe doit contenir au moins 6 caractères.',
      authErrorEmailInUse: 'Cet e-mail est déjà utilisé. Connectez-vous.',
      authErrorInvalidCreds: 'E-mail ou mot de passe incorrect.',
      authErrorProviderDisabled: 'La connexion e-mail/mot de passe n’est pas encore activée dans Firebase Console (Authentication → Sign-in method → Email/Password).',
      authVerifyNotice: 'Compte créé et lien de vérification envoyé par e-mail.',
      authShowPassword: 'Afficher le mot de passe',
      authHidePassword: 'Masquer le mot de passe',
      privacyPolicyBtn: 'Confidentialité',
      deleteAccountBtn: 'Supprimer le compte',
      deleteAccountConfirmBtn: 'Confirmer',
      deleteAccountPrompt: 'Votre compte et profil seront supprimés définitivement. Continuer ?',
      deleteAccountError: 'Par sécurité, reconnectez-vous avant de supprimer votre compte.',
    },
    remote: {
      nowPlaying: 'En cours',
      nextProgram: 'À suivre',
      signalQuality: 'Qualité SNR',
      signalStrength: 'Niveau AGC',
      power: 'Veille',
      mute: 'Muet',
      menu: 'Menu',
      exit: 'Quitter',
      back: 'Retour',
      info: 'Infos',
      epg: 'EPG',
      fav: 'Favoris',
      recall: 'Préc.',
      volume: 'Volume',
      channel: 'Chaîne',
      audio: 'Audio',
      subtitle: 'Sous-titres',
      aspect: 'Format',
      keypadShow: 'Pavé',
      keypadHide: 'Masquer',
      streamUrlLabel: 'Lien de flux en direct (optionnel)',
      streamUrlPlaceholder: 'https://exemple.com/flux.m3u8 ou lien local',
      playStream: 'Lire',
      returnToDemo: 'Retour au mode démo',
      quickStripTitle: 'Chaînes rapides',
      quickActionsTitle: 'Actions rapides',
      sendMessage: 'Envoyer à la TV',
      messagePlaceholder: 'Message à afficher sur le téléviseur...',
      keyboardHint: 'Clavier : Flèches · Entrée · Échap · +/− · 0–9 · M muet',
      osdMenuTitle: 'Menu principal du récepteur',
      osdMenuItems: [
        'Listes de chaînes & Favoris',
        'Guide électronique des programmes',
        'Configuration antenne & satellites',
        'Informations appareil & tuner',
        'Réseau & SAT>IP',
        'Programmateurs d’enregistrement',
      ],
      redLabel: 'Enreg.',
      greenLabel: 'Audio',
      yellowLabel: 'Sous-titres',
      blueLabel: 'Favoris',
      lastCommand: 'Dernière commande',
      noCommandYet: 'Aucune commande envoyée',
      livePlaybackActive: 'Flux personnalisé actif',
      videoErrorMsg: 'Lecture impossible dans le navigateur. Vérifiez le lien ou CORS/HTTPS.',
      sleepTimerLabel: 'Minuterie veille',
      sleepOff: 'Arrêt',
      sleepMinSuffix: 'min',
      sleepDoneMsg: 'Minuterie terminée — mise en veille',
    },
    channels: {
      title: 'Liste des chaînes',
      subtitle: 'Parcourez les bouquets, gérez vos favoris ou importez une liste M3U.',
      searchPlaceholder: 'Rechercher par nom, numéro ou fréquence...',
      importM3u: 'Importer M3U',
      exportM3u: 'Exporter M3U',
      addChannelBtn: 'Ajouter chaîne',
      addChannelTitle: 'Ajouter une chaîne manuellement',
      channelNameLabel: 'Nom de la chaîne',
      freqLabel: 'Fréquence (MHz)',
      polLabel: 'Polarisation',
      srLabel: 'Débit symbole',
      satLabel: 'Satellite',
      streamOptionalLabel: 'Lien de flux (optionnel)',
      saveChannelBtn: 'Enregistrer',
      updateLatestBtn: 'Mettre à jour les chaînes',
      autoUpdateLabel: 'Mise à jour auto',
      editChannelBtn: 'Modifier',
      editChannelTitle: 'Modifier la chaîne',
      updatedMsg: 'Liste mise à jour avec les dernières chaînes',
      upToDateMsg: 'La liste des chaînes est déjà à jour',
      deleteChannelBtn: 'Supprimer',
      aerialHint: 'Réseaux hertziens terrestres (DVB-T2 / UHF)',
      clearCustom: 'Effacer importées',
      emptyTitle: 'Aucune chaîne trouvée',
      emptyDesc: 'Essayez un autre mot-clé ou changez de bouquet.',
      addFavorite: 'Ajouter aux favoris',
      removeFavorite: 'Retirer des favoris',
      watchNow: 'Regarder',
      countSuffix: 'chaînes',
      bouquets: {
        all: 'Toutes',
        favorites: 'Favoris',
        aerial: 'TNT / Hertzien',
        sports: 'Sport',
        news: 'Info',
        movies: 'Cinéma',
        drama: 'Séries',
        documentary: 'Docu',
        family: 'Famille',
        custom: 'Importées',
      },
      importedMsg: 'Chaînes importées avec succès',
      importErrorMsg: 'Aucun flux valide détecté dans le fichier',
      tableHeaders: {
        num: '#',
        channel: 'Chaîne',
        frequency: 'Fréquence / Pol',
        satellite: 'Satellite',
        signal: 'SNR',
        actions: 'Action',
      },
    },
    epg: {
      title: 'Guide des programmes',
      subtitle: 'Programmes en cours et à venir avec rappels locaux et zapping direct.',
      allChannels: 'Toutes les chaînes',
      favoritesOnly: 'Favoris uniquement',
      nowBadge: 'En cours',
      upNext: 'Suivant',
      setReminder: 'Rappel',
      removeReminder: 'Annuler',
      reminderActive: 'Rappel activé',
      tuneTo: 'Voir',
      emptyTitle: 'Aucun programme affiché',
      emptyDesc: 'Ajoutez des chaînes aux favoris ou affichez toutes les chaînes.',
      minutesUnit: 'min',
    },
    tools: {
      title: 'Pointeur de signal & Analyseur firmware',
      subtitle: 'Aide au pointage parabole et inspection locale en lecture seule.',
      tabSignal: 'Signal',
      tabFirmware: 'Firmware',
      signal: {
        selectTransponder: 'Choisir satellite & transpondeur',
        azimuthLabel: 'Azimut',
        elevationLabel: 'Élévation',
        skewLabel: 'Inclinaison LNB',
        optimalTarget: 'Cible',
        resetOptimal: 'Aligner optimalement',
        beepOn: 'Couper le bip',
        beepOff: 'Activer le bip',
        snrLabel: 'Qualité SNR',
        agcLabel: 'Niveau AGC',
        berLabel: 'Taux d’erreur BER',
        lockNote: 'Transpondeur verrouillé',
        noLockNote: 'Ajustez les angles vers la position cible',
        alignmentTip: 'La hauteur du bip augmente avec la qualité SNR.',
      },
      firmware: {
        dropTitle: 'Déposez un firmware ici ou parcourez',
        dropSubtitle: 'Formats .bin / .abs / .img — analyse locale en lecture seule.',
        browseFile: 'Choisir un fichier',
        loadSample: 'Charger un exemple',
        compareTitle: 'Comparaison binaire',
        compareBtn: 'Choisir le 2e fichier',
        compareSampleBtn: 'Comparer à v3.4.3',
        clearReport: 'Effacer',
        readOnlyNotice: 'Analyse locale sécurisée — aucun fichier n’est envoyé.',
        platform: 'Famille détectée',
        architecture: 'Architecture',
        fileSize: 'Taille',
        crc32: 'Somme CRC32',
        sha256: 'Empreinte SHA-256',
        entropy: 'Entropie',
        customerId: 'Identifiant client',
        signature: 'Signature détectée',
        flashMap: 'Structure flash estimée',
        hexPreview: '128 premiers octets (Hex)',
        asciiStrings: 'Chaînes ASCII extraites',
        diffSummary: 'Résultat de la comparaison',
        diffCount: 'Octets différents',
        similarity: 'Similarité',
        crcStatus: 'Vérification CRC32',
        crcMatch: 'Identique',
        crcMismatch: 'Différent',
        offsetCol: 'Offset',
        fileACol: 'Fichier A',
        fileBCol: 'Fichier B',
        noDiffs: 'Les fichiers sont strictement identiques.',
        bytesUnit: 'octets',
        bitsPerByte: 'bits/octet',
        emptyStateTitle: 'Aucun fichier analysé',
        emptyStateDesc: 'Importez un firmware ou cliquez sur « Charger un exemple » pour inspecter CRC, structure et chaînes.',
      },
    },
    devices: {
      title: 'Appareils & Réglages',
      subtitle: 'Gérez vos récepteurs Wi-Fi (OpenWebif / SAT>IP) et le récepteur de démonstration.',
      savedTitle: 'Récepteurs enregistrés',
      addReceiver: 'Ajouter',
      editReceiver: 'Modifier',
      activeLabel: 'Actif',
      activateBtn: 'Utiliser',
      deleteBtn: 'Supprimer',
      testBtn: 'Tester',
      testingLabel: 'Test...',
      nameLabel: 'Nom',
      protocolLabel: 'Protocole',
      hostLabel: 'Adresse IP ou nom d’hôte',
      portLabel: 'Port',
      httpsLabel: 'Utiliser HTTPS',
      usernameLabel: 'Utilisateur (optionnel)',
      passwordLabel: 'Mot de passe (optionnel)',
      saveBtn: 'Enregistrer',
      cancelBtn: 'Annuler',
      corsNotice: 'Note réseau : les requêtes partent directement du navigateur vers votre IP locale. CORS ou HTTPS peuvent bloquer HTTP ; copiez les liens OpenWebif pour tester localement.',
      openwebifRefTitle: 'Points d’accès OpenWebif',
      copied: 'Copié',
      copy: 'Copier',
      settingsTitle: 'Préférences',
      languageLabel: 'Langue',
      themeLabel: 'Thème',
      darkMode: 'Sombre',
      lightMode: 'Clair',
      soundFeedbackLabel: 'Son des touches',
      enabled: 'Activé',
      disabled: 'Désactivé',
      powerActionsTitle: 'Actions récepteur',
      actionStandby: 'Veille',
      actionRestartGui: 'Redémarrer GUI',
      actionReboot: 'Redémarrage',
      actionScreenshot: 'Capture écran',
      commandLogTitle: 'Journal récent',
      clearLog: 'Effacer',
      backupTitle: 'Sauvegarde des réglages',
      exportBackup: 'Exporter JSON',
      importBackup: 'Restaurer JSON',
      backupSuccess: 'Réglages restaurés avec succès',
      backupError: 'Fichier de sauvegarde invalide',
      testDemoOk: 'Récepteur démo prêt localement.',
      testCorsFail: 'Échec de connexion directe (vérifiez IP, Wi-Fi local ou CORS/HTTPS).',
      testHttpOk: 'Réponse reçue du récepteur.',
      supportTitle: 'Support Technique',
      supportSubtitle: 'Pour la configuration récepteur, antenne TNT ou mise à jour:',
      developerAccountTitle: 'Compte développeur',
      developerAccountSubtitle: 'E-mails officiels du développeur :',
      callBtn: 'Appeler',
      whatsappBtn: 'WhatsApp',
      replayWelcomeBtn: 'Écran de bienvenue',
      enterAppBtn: 'Entrer',
      protocols: {
        demo: 'Démo intégrée',
        openwebif: 'Enigma2 / OpenWebif',
        satip: 'SAT>IP',
        custom: 'HTTP personnalisé',
      },
    },
    modal: {
      connectTitle: 'Choisir un récepteur',
      connectSubtitle: 'Basculer entre le mode démo et vos récepteurs locaux',
      close: 'Fermer',
      manageAll: 'Gérer appareils & réglages',
    },
  },
};
