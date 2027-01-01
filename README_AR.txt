منصة MR/ YASSEIN ZAHER

الملفات:
- index.html : الصفحة الرئيسية
- assets : الصور والتصميم (style.css) والتأثيرات (script.js)
- database.sql : جداول مبدئية، غير متصلة بالموقع

التشغيل: فك الضغط وافتح index.html.
الرفع المجاني: افتح https://app.netlify.com/drop واسحب الفولدر كله.
تعديل الكلام: افتح index.html ببرنامج Notepad.

صفحة تسجيل الدخول:
- login.html و assets/login.css و assets/login.js

حفظ بيانات الطلاب على Netlify (بدون Firebase):
  1) ارفع الفولدر على Netlify (من حسابك).
  2) افتح المشروع ثم Forms واضغط Enable form detection.
  3) ارفع الفولدر مرة ثانية (ضروري).
  4) ستجد البيانات في Forms > students.

تسجيل الدخول بجوجل (بدون Firebase):
  1) في Netlify افتح المشروع ثم Project configuration ثم Identity واضغط Enable Identity.
  2) من Registration ثم External providers اضغط Add provider واختر Google (الإعداد الافتراضي).
  3) جرّب من رابط الموقع على Netlify وليس من الملف.

  ملاحظة: كلمة السر لا تُحفظ، ولا توجد حسابات حقيقية بهذه الطريقة.

لتفعيل تسجيل جوجل والحسابات (Firebase):
  1) أنشئ مشروع في console.firebase.google.com وأضف Web App.
  2) فعّل Google و Email/Password من Authentication.
  3) الصق firebaseConfig في أول assets/login.js
  4) أنشئ Firestore وضع هذه القواعد:
     rules_version = '2';
     service cloud.firestore {
       match /databases/{database}/documents {
         match /users/{uid} {
           allow read, write: if request.auth != null && request.auth.uid == uid;
         }
       }
     }
  5) بعد الرفع على Netlify أضف الدومين في Authentication > Settings > Authorized domains
- بيانات الطلاب تُحفظ في Firestore وليس في database.sql
