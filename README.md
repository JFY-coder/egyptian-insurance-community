# مجتمع التأمين المصري | Egyptian Insurance Community

منصة مجتمعية مهنية مفتوحة للعاملين والدارسين والمتطوعين والمهتمين بقطاع التأمين في مصر، مبنية باستخدام **React + Vite + Tailwind CSS v4** ومربوطة بقاعدة بيانات وخدمات **Supabase (Auth, PostgreSQL + RLS, Storage, Realtime)**.

---

## المراحل المكتملة (Phases 1 → 5)

1. **المرحلة الأولى (Foundation):**
   - واجهة عربية أصيلة `RTL` مع تبديل فوري للإنجليزية `LTR`، شريط تنقل متجاوب ذو 6 أقسام (5 أقسام معتمدة + القسم السادس المؤجل)، ونظام التسجيل وتوثيق البريد الإلكتروني واستعادة كلمة المرور.
2. **المرحلة الثانية (Member Profiles & Privacy):**
   - الملفات الشخصية الأساسية والمهنية الاختيارية، رفع الصور الشخصية إلى حاوية `avatars` بحد `2 MB`، مفاتيح خصوصية دقيقة لكل حقل مطبقة على مستوى قاعدة البيانات (`public_profiles`)، ودليل الأعضاء العام (`/members`).
3. **المرحلة الثالثة (Community Engine & Moderation):**
   - محرك نقاشات مشترك (`categories`, `posts`, `comments`, `reactions`, `reports`) يغذي قسمي **النقاشات العامة** و**النقاشات التأمينية المتخصصة**، مع الردود المتداخلة، التفاعلات (`أعجبني` و`طرح قيّم`)، نظام الإبلاغ، ولوحة الإشراف (`/moderation`).
4. **المرحلة الرابعة (Specialized Modules):**
   - **فرق المتطوعين (`/volunteer-teams`):** التقديم للفرق، إدارة العضوية وتعيين القادة والمنسقين، ونشر المبادرات.
   - **الوظائف والفرص التأمينية (`/careers`):** نشر الوظائف والتدريب، المراجعة الإشرافية قبل النشر العام، حفظ الفرص، وإغلاق الفرص المنتهية.
   - **التعلم والتطوير المهني (`/development`):** دليل الشهادات المهنية المعتمدة (`CII`, `LOMA`, `SOA`) والدورات والمراجع التشريعية مع صلاحية النشر للإدارة والمساهمين المعتمدين (`contributor`).
5. **المرحلة الخامسة (Administration, Notifications & Launch):**
   - **لوحة الإدارة الشاملة (`/admin`):** مؤشرات المنصة الحية، إدارة أدوار الأعضاء (`contributor`, `moderator`, `admin`)، إدارة الإعلانات الرسمية، وسجل التدقيق الأمني غير القابل للتعديل (`audit_logs`).
   - **نظام الإشعارات الفورية (`/notifications`):** إشعارات تلقائية عند التعليقات والردود والتفاعلات ومراجعة طلبات التطوع والفرص ومنح الصلاحيات، مع جرس تنبيهات حي في الشريط العلوي.
   - **النشر التلقائي (`CI/CD`):** ملف جاهز للنشر على **GitHub Pages** عبر `.github/workflows/deploy.yml` مع تقسيم الحزم (`Lazy Loading`) ودعم مسارات `SPA` عبر `public/404.html`.

---

## التشغيل المحلي

```powershell
npm.cmd install
npm.cmd run dev
```

---

## النشر على GitHub Pages

1. ادفع الكود إلى مستودع GitHub على الفرع `main` (تأكد أن ملف `.env` المحلي مستبعد عبر `.gitignore`).
2. من إعدادات المستودع في GitHub انتقل إلى:
   - **Settings → Pages → Build and deployment → Source** واختر **GitHub Actions**.
   - **Settings → Secrets and variables → Actions → Variables** وأضف المتغيرات العامة التالية:
     - `VITE_SUPABASE_URL`: رابط مشروعك (مثال: `https://YOUR_PROJECT.supabase.co`)
     - `VITE_SUPABASE_ANON_KEY`: المفتاح العام القابل للنشر فقط (`sb_publishable_...`) — **لا تضع أبداً أي مفتاح `sb_secret_` أو `service_role`!**
     - `VITE_BASE_PATH` *(اختياري)*: يُضبط تلقائياً على `/<اسم-المستودع>/`، أو اضبطه على `/` في حال ربط نطاق مخصص (`Custom Domain`).
3. في لوحة تحكم **Supabase → Authentication → URL Configuration**:
   - اجعل **Site URL** يطابق رابط موقعك المنشور على GitHub Pages.
   - أضف روابط إعادة التوجيه التالية إلى **Redirect URLs**:
     - `https://<USERNAME>.github.io/<REPO_NAME>/verify-email`
     - `https://<USERNAME>.github.io/<REPO_NAME>/forgot-password**`
4. من لوحة تحكم **Supabase → Authentication → Providers / Attack Protection**:
   - يُوصى بتفعيل خيار **Leaked Password Protection** لتعزيز حماية كلمات المرور.
