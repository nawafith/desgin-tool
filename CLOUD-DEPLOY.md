# النشر السحابي

## Render

1. أنشئ حسابًا في https://render.com وسجّل الدخول بواسطة GitHub.
2. ارفع مجلد المشروع إلى مستودع GitHub جديد.
3. من Render اختر **New > Blueprint** واختر المستودع.
4. سيقرأ Render ملف `render.yaml` تلقائيًا.
5. في خانة `OPENAI_API_KEY` ضع مفتاح OpenAI الحقيقي، ولا تضعه داخل الملفات.
6. اضغط Deploy، وبعد اكتمال النشر سيظهر رابط عام مثل:

`https://smart-design-editor.onrender.com`

بعد ذلك افتح الرابط العام من أي جهاز، ولا تحتاج إلى تشغيل PowerShell أو Node.js محليًا.
