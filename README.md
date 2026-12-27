# Alex Sat — اليكس سات

## التشغيل المحلي

1. ثبّت الحزم: `npm install`
2. انسخ `.env.example` إلى `.env` وحدّث القيم المطلوبة.
3. شغّل المشروع: `npm run dev`

## الفحص والبناء

- فحص TypeScript: `npm run typecheck`
- بناء نسخة الإنتاج: `npm run build`

## التحويل إلى تطبيق أندرويد (APK)

1. ثبّت أدوات Capacitor:
   `npm install @capacitor/core @capacitor/cli @capacitor/android`
2. أضف منصة أندرويد: `npx cap add android`
3. ابنِ المشروع وانسخه إلى أندرويد: `npm run. cap:sync`
4. افتح المشروع في Android Studio: `npm run cap:open`
5. من القائمة العلوية: **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
