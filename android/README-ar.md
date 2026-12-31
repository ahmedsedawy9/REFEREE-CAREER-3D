# REFEREE CAREER 3D

معرّف النسخة الجديدة المعتمد هو `com.ahmedsedawy.refereecareer3d`. تستخدم النسخة ملفات الويب المحلية داخل WebView. يتطلب التشغيل Android 8 أو أحدث وWebView يدعم WebGL 2. بيانات التخزين مرتبطة بالتطبيق ولا تنتقل تلقائياً من المتصفح أو من تطبيق بمعرّف مختلف.

## البناء باستخدام GitHub Actions

فك ضغط الحزمة وارفع محتوياتها إلى جذر مستودع GitHub موثوق مع مجلد .github المخفي ومجلد android جنباً إلى جنب. لا ترفع ملف ZIP وحده. فعّل Actions في المستودع. يبدأ Android Debug عند دفع ملفات Android، ويمكن تشغيله من Run workflow بعد وصول الملف إلى الفرع الافتراضي.

يجهّز المسار Java 17 وSDK 35 ويستدعي Gradle 8.9. ينزّل Bootstrap.java ملف gradle-wrapper.jar غير المضمّن في الأرشيف من مستودع Gradle الرسمي عند أول بناء، ويتحقق من [بصمات Gradle](https://gradle.org/release-checksums/). يحتاج البناء الأول إلى شبكة. لا يطلب التطبيق إذن الإنترنت.

بعد اجتياز التحقق يعرض ملخص التشغيل رابط APK عبر [مخرجات Actions](https://github.com/actions/upload-artifact). الملف للاختبار فقط. تُحفظ سجلات البناء منفصلة. يبدأ اختبار تثبيت وتشغيل المحاكي بعد رفع APK. راجع لقطة startup.png وسجل المحاكي، فبقاء العملية حية لا يثبت عمل التحكم. قد يتطلب التنزيل صلاحية دخول إلى المستودع.

## إعادة البناء والتوقيع

من جذر الحزمة على Linux مع JDK 17 وANDROID_HOME وأدوات 34.0.0 و35.0.0 ومنصة 35 شغّل

    bash android/tools/build-debug.sh

المخرج بعد النجاح هو android/build/verified/RefereeCareer3D-debug.apk. تتولى أدوات Android توقيع Debug تلقائياً. قد تتغير شهادة الاختبار بين تشغيلين على أجهزة مؤقتة، فيرفض Android تحديث النسخة السابقة. لا تزل نسخة بها تقدم مهم قبل حفظ بياناتها.

لا يتوفر مفتاح أصلي. يتطلب Release إعداداً منفصلاً عبر RC_KEYSTORE وRC_KEY_ALIAS وRC_STORE_PASSWORD وRC_KEY_PASSWORD وRC_VERSION_CODE وRC_VERSION_NAME خارج مستودع المصدر. مسار Actions لا ينشر إصدار Release ولا يستعمل مفاتيحه.

لإعادة تضمين تصدير ويب محدّث شغّل python3 android/tools/sync_game.py web من الحزمة الكاملة. عند تغير عدد الموارد حدّث شرط العدد بعد مراجعة القائمة.
