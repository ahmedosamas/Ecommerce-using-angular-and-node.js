# ecommerce-app — مشروع كورس Angular 22 بالعربي (Negm Courses)

ده المشروع اللي بيتبني في كورس **Angular 22 بالعربي** على قناة **Negm Courses**، من المحاضرة 2 - الجزء 4 (الراوتنج) لحد المحاضرة 4 - الجزء 4 (الجارد والإنترسبتور).

الفيديوهات اللي المشروع اتبني عليها:

| الفيديو | اللينك |
| --- | --- |
| المحاضرة 2 - الجزء 4: الراوتنج | https://youtu.be/6ZXr14ZVdGw |
| المحاضرة 3 - الجزء 1: Observables و Services | https://www.youtube.com/watch?v=QrolKKGrNFU |
| المحاضرة 3 - الجزء 2: Dependency Injection و HttpClient | https://www.youtube.com/watch?v=HIEnfgHJxdU |
| المحاضرة 3 - الجزء 3: داشبورد الأدمن والسايد بار | https://www.youtube.com/watch?v=Nh95HHbRuiI |
| المحاضرة 3 - الجزء 4: مودالز الإضافة والتعديل والحذف | https://www.youtube.com/watch?v=BNGObqwmiLM |
| المحاضرة 4 - الجزء 1: الفلاتر والسيرش والسورت والباجينيشن | https://www.youtube.com/watch?v=9p0z5tEYoNo |
| المحاضرة 4 - الجزء 2: Debounce والتسجيل وتأكيد الإيميل | https://www.youtube.com/watch?v=R9ISeVNoOEs |
| المحاضرة 4 - الجزء 3: اللوجين وريسيت الباسورد والجاردز | https://www.youtube.com/watch?v=Q_FObv5ywfU |
| المحاضرة 4 - الجزء 4: رول الجارد والإنترسبتور | https://www.youtube.com/watch?v=No17zD2toxg |

## التشغيل

```bash
npm install
npm start        # ng serve على http://localhost:4200
```

المشروع بيتكلم مع الـ Node API بتاع كورس Node.js على `http://localhost:3000/api/v1`.
لو الباك اند عندك على بورت أو مسار تاني، غيّر `apiLink` في:

- `src/environments/environment.development.ts` (اللي بيشتغل مع `npm start`)
- `src/environments/environment.ts` (اللي بيشتغل مع `npm run build`)

مثال:

```ts
export const environment = {
  production: false,
  apiLink: 'http://localhost:3000/api/v1',
};
```

من غير الباك اند الصفحات العامة (Home و About و Login) بتفتح عادي، وصفحة المنتجات بتظهر رسالة الخطأ بتاعتها.

## الهيكل

```
src/
├── environments/
│   ├── environment.ts
│   └── environment.development.ts
├── styles.css
└── app/
    ├── app.ts / app.html / app.css
    ├── app.config.ts          # provideRouter + withComponentInputBinding + withViewTransitions + provideHttpClient + withInterceptors
    ├── app.routes.ts
    ├── layouts/
    │   ├── main-layout/       # navbar + router-outlet + footer
    │   ├── admin-layout/      # sidebar + محتوى الصفحات
    │   └── auth-layout/       # صورة + router-outlet
    ├── components/
    │   ├── general/           # navbar · footer · sidebar
    │   └── products/          # card · placeholder · admin-card · product-form
    │                          # add-modal · edit-modal · delete-modal
    │                          # filter · sort · search · pagination
    ├── pages/
    │   ├── home · about · products · product-details · error
    │   ├── user/profile
    │   ├── admin/             # dashboard · manage-products · manage-users
    │   └── auth/              # login · signup · confirm-email · forget-password · reset-password
    ├── services/              # product · auth · static-product
    ├── models/                # product · user · api-response
    ├── guards/                # auth-guard · home-guard · role-guard
    └── interceptor/           # auth-interceptor
```

## الراوتس

| المسار | الكومبوننت | الحماية |
| --- | --- | --- |
| `/` | redirect → `/home` | — |
| `/home` | Home | — |
| `/about` | About | — |
| `/products` | Products | — |
| `/products/:id` | ProductDetails | `authGuard` |
| `/me` | Profile | `authGuard` |
| `/admin` | redirect → `/admin/dashboard` | `roleGuard` (data.role = admin) |
| `/admin/dashboard` | Dashboard | `roleGuard` |
| `/admin/products` | ManageProducts | `roleGuard` |
| `/admin/users` | ManageUsers | `roleGuard` |
| `/auth` | redirect → `/auth/login` | `homeGuard` |
| `/auth/login` · `/auth/signup` · `/auth/confirm-email` · `/auth/forget-password` · `/auth/reset-password/:token` | صفحات الأوث | `homeGuard` |
| `**` | Error (404) | — |

## اللي شغال

- راوتنج كامل بـ layout أب وchildren، `routerLink` و`routerLinkActive` مع `exact: true`، راوت `**`، وريديركت.
- `product/:id` بيتقرأ بـ `withComponentInputBinding` (input signal)، و`withViewTransitions` للانتقال بين الصفحات.
- `ProductService` بـ `httpResource` للفلترة والسيرش والسورت والباجينيشن (signals + params)، و`reload()` بعد أي إضافة أو تعديل أو حذف.
- سيرش بـ debounce 500ms (طلب واحد بعد ما تبطّل كتابة).
- CRUD كامل من الداشبورد: إضافة وتعديل وحذف في مودالز ng-bootstrap، والفورم signal form واحدة للاتنين مع صورة وpreview وفاليديشن.
- فورم المنتج بترفع الصورة كـ `FormData` (زي الباك اند بتاع Node).
- أوث: تسجيل، تأكيد إيميل بالـ OTP، لوجين وتخزين التوكن في `localStorage`، نسيت الباسورد، ريسيت باسورد بالتوكن من اللينك.
- `authInterceptor` بيحط `Authorization: Bearer <token>` على كل الطلبات.
- `roleGuard` بيمنع غير الأدمن من `/admin`، واللوجين بيودّي الأدمن على الداشبورد والباقي على `/home`.
- Navbar بيغيّر زرار Login/Logout حسب وجود التوكن، وfooter بيعرض السنة من `new Date()`.
- توست (`ngx-sonner`) في كل عمليات النجاح والفشل.

## حاجات لازم تعرفها (مش موجودة حرفيًا في الفيديو)

1. **`submit()` في signal forms اتغيرت.** الفيديو بيستخدم `submit(form, (result) => result().value())`، في Angular 22.3 بقت `submit(form, { action })` وبترجع `Promise<boolean>`. عشان كده الفورم بتعمل `markAsTouched()` + `invalid()` وتقرا `value()` من الـ form مباشرة، والنتيجة نفسها.
2. **`debounce(signal, 500)` بقت قاعدة سكيما** (`debounce(path, config)`) مش signal. عملت الـ debounce في `ProductService` بـ `effect` + `setTimeout(500)` بنفس السلوك (اتأكدت: كتابة 5 حروف = طلب واحد).
3. **`@angular/localize`** لازم يكون متسجل في `polyfills` في `angular.json`، وإلا ng-bootstrap بيرمي `$localize is not defined` والصفحة اللي فيها باجينيشن أو مودال ما بتترندرش.
4. **زرار الـ navbar (الموبايل)** بيتفتح بـ signal في الكومبوننت مش بـ Bootstrap JS، لأن الكورس بيستخدم ng-bootstrap ومش بيحمّل `bootstrap.bundle.js`.
5. **صور placeholder** (صورة صفحة الأوث، وصفحة 404، وصفحة التحميل) من روابط خارجية بدل اللينكات اللي اتنسخت في الفيديو.
6. **`apiLink`** مشروح فوق؛ الفيديو بيقول `localhost:3000` وأنا حطيت `/api/v1` على أساس إن الباك اند بتاع كورس Node بيقبل على المسار ده. لو مختلف، سطر واحد في الـ environment.
7. **الـ Home و About** فيهما لسه ديمو الـ Observable والـ `StaticProduct` اللي اتعملوا في المحاضرة 3 جزء 1 (مش اتشالوا في الفيديو).
8. **مفيش tests** — الكورس كله بـ `--skip-tests`، فشلت الملف الافتراضي `app.spec.ts` عشان ما يفضلش test بيفشل.

واجب الطلبة في آخر المحاضرة (directive للبوكس شادو وpipe للـ key-value) **مش مضاف**، عشان المشروع يبقى زي الفيديوهات بالظبط.
