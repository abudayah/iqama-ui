import { useTranslation } from 'react-i18next';
import type { ReactNode } from 'react';

const API_BASE = 'https://your-engine.example.com';

function CodeSample({ children }: { children: string }) {
  return (
    <pre className="overflow-x-auto rounded-xl bg-gray-950 p-4 text-xs leading-6 text-gray-100">
      <code>{children}</code>
    </pre>
  );
}

function DocSection({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs sm:p-6">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-gray-900">{title}</h2>
        {description && <p className="mt-1 text-sm leading-6 text-gray-600">{description}</p>}
      </div>
      {children}
    </section>
  );
}

function Endpoint({
  method,
  path,
  description,
}: {
  method: string;
  path: string;
  description: string;
}) {
  return (
    <div className="flex flex-col gap-1 border-b border-gray-100 py-3 last:border-0 sm:flex-row sm:items-start sm:gap-4">
      <span className="w-16 shrink-0 rounded-md bg-gray-100 px-2 py-1 text-center font-mono text-[11px] font-semibold text-gray-700">
        {method}
      </span>
      <div className="min-w-0">
        <code className="break-all text-xs font-semibold text-gray-900">{path}</code>
        <p className="mt-1 text-xs leading-5 text-gray-600">{description}</p>
      </div>
    </div>
  );
}

export function ApiDocsPage() {
  const { i18n } = useTranslation();
  const ar = i18n.language.startsWith('ar');
  const copy = ar
    ? {
        eyebrow: 'مرجع المطورين',
        title: 'توثيق واجهات API',
        intro: 'دليل ربط المساجد بمحرك الإقامة، وإدارة التكاملات الخاصة بمسجدك أو بالمنصة.',
        base: 'عنوان API الأساسي',
        baseHint: 'استبدل هذا العنوان بعنوان نشر محرك الإقامة لديك. جميع المسارات أدناه نسبية لهذا العنوان.',
        partnerTitle: 'تكاملات المساجد الشريكة',
        partnerDesc: 'استخدم مفتاح API خاصاً بالمسجد لقراءة بيانات العرض. هذه المفاتيح مخصصة للتكاملات من خادم إلى خادم ولا تمنح صلاحيات الإدارة.',
        keyTitle: 'مفتاح API',
        keyDesc: 'ينشئ مسؤول المنصة المفتاح من صفحة المنصة. يتم تخزين المفتاح بصورة hash ويظهر كاملاً مرة واحدة فقط عند إنشائه أو تدويره.',
        header: 'أرسل المفتاح في ترويسة x-api-key. لا تضعه في تطبيق متصفح عام أو مستودع Git أو متغير VITE_*.',
        scopes: 'النطاقات المتاحة حالياً',
        scheduleScope: 'schedule:read — قراءة جدول الصلاة والإقامة الخاص بالمسجد المرتبط بالمفتاح.',
        hijriScope: 'hijri:read — صلاحية قراءة بيانات التقويم الهجري المتاحة لتكاملات الشريك.',
        schedule: 'قراءة الجدول',
        scheduleDesc: 'نقطة الدخول الموثقة لقراءة جدول المسجد باستخدام مفتاح الشريك.',
        example: 'مثال باستخدام curl',
        adminTitle: 'إدارة لوحة التحكم',
        adminDesc: 'يستخدم مسؤولو المساجد ومسؤولو المنصة جلسة تسجيل دخول، وليس مفتاح API الخاص بالعرض. يحدد الخادم المسجد والدور والصلاحيات من الجلسة.',
        auth: 'المصادقة والجلسات',
        login: 'تسجيل الدخول وإنشاء جلسة HttpOnly وملف CSRF.',
        me: 'استعادة المستخدم الحالي والدور والمسجد المرتبط به.',
        logout: 'إنهاء الجلسة الحالية.',
        csrf: 'تُرسل طلبات التعديل مع ملفات تعريف الارتباط credentials ومع ترويسة x-csrf-token. يجب ضبط CORS على عنوان الواجهة المحدد، ولا تستخدم wildcard مع جلسات ملفات الارتباط.',
        partnerAdmin: 'واجهات إدارة المسجد الشريك',
        partnerAdminDesc: 'تستخدم هذه المسارات جلسة مسؤول المسجد. يحدد الخادم نطاق المسجد من الحساب؛ لا ترسل masjidId لتجاوز هذا النطاق.',
        profile: 'قراءة وتحديث ملف المسجد وإعدادات الموقع.',
        staff: 'إدارة المستخدمين والأدوار داخل المسجد، بحسب صلاحيات الحساب.',
        logo: 'رفع شعار المسجد أو حذفه.',
        platformTitle: 'واجهات مسؤول المنصة الأعلى',
        platformDesc: 'هذه العمليات مخصصة لدور PLATFORM_ADMIN. يمكن لمسؤول المنصة إنشاء المساجد وإدارتها، وإدارة حسابات المسؤولين ومفاتيح التكامل.',
        list: 'عرض المساجد.',
        create: 'إنشاء مسجد جديد وإعداد أول مسؤول ومفتاح العرض.',
        update: 'تحديث بيانات المسجد أو حالته.',
        admins: 'إدارة حسابات مسؤولي المسجد.',
        credentials: 'إصدار مفتاح قراءة جديد للمسجد. يعرض الخادم قيمة المفتاح مرة واحدة فقط.',
        revoke: 'إلغاء مفتاح تكامل.',
        selected: 'عند استدعاء مسارات /partner/admin نيابة عن مسجد محدد من مسؤول المنصة، يرسل التطبيق ترويسة x-masjid-id للسياق المحدد. لا تعتمد على هذه الترويسة كبديل عن فحوص الصلاحيات في الخادم.',
        rolesTitle: 'الأدوار والصلاحيات',
        platformRole: 'PLATFORM_ADMIN: إدارة جميع المساجد والإعدادات المركزية وإصدار مفاتيح التكامل.',
        ownerRole: 'MASJID_OWNER: إدارة مسجد واحد، بما في ذلك المستخدمون ومفاتيح API المسموح بها.',
        adminRole: 'MASJID_ADMIN: إدارة إعدادات المسجد التشغيلية وملفه.',
        editorRole: 'MASJID_EDITOR: صلاحيات تحرير محدودة.',
        pendingRole: 'PENDING_USER: لا توجد صلاحيات حتى الموافقة وإسناد الدور.',
        securityTitle: 'ملاحظات أمنية مهمة',
        security1: 'لا تستخدم مفتاح العرض للوصول إلى واجهات الإدارة أو العكس.',
        security2: 'لا تثق في masjidId القادم من العميل. يحدد الخادم نطاق الوصول من الجلسة أو سجل مفتاح API.',
        security3: 'لا تشارك المفتاح كاملاً بعد إنشائه؛ خزّنه في مدير أسرار ودوّره فور الاشتباه بتسريبه.',
        security4: 'إخفاء عناصر الواجهة ليس حماية. يفرض المحرك الصلاحيات ونطاق المسجد على كل طلب.',
        errorsTitle: 'الاستجابات والأخطاء',
        errors: 'تعامل مع 400 للمدخلات غير الصحيحة، و401 للمصادقة المفقودة أو غير الصالحة، و403 للصلاحيات غير الكافية أو النطاق غير المسموح، و404 للمورد غير الموجود، و429 لتجاوز حد الطلبات، و5xx لأخطاء الخادم. راجع response body لمعرفة رمز الخطأ التفصيلي.',
        noteTitle: 'ملاحظة توافق',
        note: 'هذه الوثائق تصف واجهات multi-masjid الحالية الموثقة في المحرك والواجهة. تبقى واجهات العرض العامة القديمة مرتبطة بالمسجد الأول للتوافق. لا تعتبر مسارات /api/v1/admin القديمة بديلاً عن واجهات الشريك أو جلسات الإدارة.',
      }
    : {
        eyebrow: 'DEVELOPER REFERENCE',
        title: 'API Documentation',
        intro: 'Integrate partner masjids with the Iqama Engine and manage platform-level integrations.',
        base: 'API base URL',
        baseHint: 'Replace this with your deployed Iqama Engine origin. All paths below are relative to this URL.',
        partnerTitle: 'Partner masjid integrations',
        partnerDesc: 'Use a masjid-specific API key for display/read integrations. These credentials are intended for server-to-server clients and do not grant admin access.',
        keyTitle: 'API credentials',
        keyDesc: 'A platform administrator issues a key from the Platform page. Keys are hashed at rest and the full value is shown only once when created or rotated.',
        header: 'Send the key in the x-api-key header. Never embed it in a public browser app, Git repository, or VITE_* environment variable.',
        scopes: 'Currently available scopes',
        scheduleScope: 'schedule:read — Read the prayer and iqama schedule for the masjid assigned to the credential.',
        hijriScope: 'hijri:read — Read the Hijri calendar data exposed to partner integrations.',
        schedule: 'Read the partner schedule',
        scheduleDesc: 'Documented partner schedule endpoint using a read-only partner credential.',
        example: 'curl example',
        adminTitle: 'Admin portal sessions',
        adminDesc: 'Partner administrators and platform administrators use a browser session, not a display API key. The engine resolves the masjid, role, and permissions from the authenticated session.',
        auth: 'Authentication and sessions',
        login: 'Sign in and establish HttpOnly session and CSRF cookies.',
        me: 'Restore the current account, role, and masjid context.',
        logout: 'End the current session.',
        csrf: 'Mutating requests send browser credentials and the x-csrf-token header. Configure CORS for the exact UI origin; do not use a wildcard origin with cookie sessions.',
        partnerAdmin: 'Partner masjid administration endpoints',
        partnerAdminDesc: 'These routes use the signed-in masjid administrator session. The engine derives tenant scope from the account; do not supply a masjidId to override it.',
        profile: 'Read and update the current masjid profile and location.',
        staff: 'Manage users and roles within the masjid, subject to account permissions.',
        logo: 'Upload or remove the masjid logo.',
        platformTitle: 'Platform superadmin endpoints',
        platformDesc: 'These operations require the PLATFORM_ADMIN role. Platform administrators provision masjids, manage admin accounts, and issue or revoke integration credentials.',
        list: 'List masjids.',
        create: 'Create a masjid, its initial administrator, and an initial display credential.',
        update: 'Update masjid details or status.',
        admins: 'Manage administrator accounts for a masjid.',
        credentials: 'Issue a new read-only masjid credential. The complete key is returned once.',
        revoke: 'Revoke an integration credential.',
        selected: 'When a platform administrator calls /partner/admin routes for a selected masjid, the UI sends x-masjid-id for that context. This header is not a substitute for backend permission checks.',
        rolesTitle: 'Roles and permissions',
        platformRole: 'PLATFORM_ADMIN: manage all masjids, central governance, and integration credentials.',
        ownerRole: 'MASJID_OWNER: manage one masjid, including staff and permitted API credentials.',
        adminRole: 'MASJID_ADMIN: manage operational settings and the masjid profile.',
        editorRole: 'MASJID_EDITOR: limited editing permissions.',
        pendingRole: 'PENDING_USER: no permissions until approved and assigned a role.',
        securityTitle: 'Security essentials',
        security1: 'Never use a display API key to access admin endpoints, or an admin session as a public display credential.',
        security2: 'Do not trust a client-supplied masjidId. The engine derives tenant scope from the session or API credential record.',
        security3: 'Do not share a key after creation. Store it in a secrets manager and rotate it immediately if exposure is suspected.',
        security4: 'Hiding UI controls is not authorization. The engine enforces permissions and tenant scope on every request.',
        errorsTitle: 'Responses and errors',
        errors: 'Handle 400 for invalid input, 401 for missing or invalid authentication, 403 for insufficient permissions or tenant scope, 404 for missing resources, 429 for rate limits, and 5xx for server errors. Inspect the response body for the specific error code.',
        noteTitle: 'Compatibility notes',
        note: 'This guide documents the current multi-masjid contract described by the engine and UI. Legacy public display endpoints remain bound to the initial tenant for backward compatibility. Do not treat legacy /api/v1/admin routes as a replacement for partner routes or session-based administration.',
      };

  const L = ({ children }: { children: ReactNode }) => (
    <p className="text-sm leading-6 text-gray-600">{children}</p>
  );

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-10">
      <header className="rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs sm:p-7">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-brand-600">{copy.eyebrow}</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-gray-950">{copy.title}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-gray-600">{copy.intro}</p>
        <div className="mt-5 rounded-xl bg-gray-50 p-4">
          <p className="text-xs font-semibold text-gray-700">{copy.base}</p>
          <code className="mt-1 block break-all text-sm text-gray-900">{API_BASE}</code>
          <p className="mt-1 text-xs text-gray-500">{copy.baseHint}</p>
        </div>
      </header>

      <DocSection id="partner" title={copy.partnerTitle} description={copy.partnerDesc}>
        <div className="space-y-3">
          <div className="rounded-xl bg-blue-50 p-4">
            <h3 className="text-sm font-semibold text-blue-950">{copy.keyTitle}</h3>
            <L>{copy.keyDesc}</L>
            <p className="mt-2 text-sm font-medium text-blue-900">{copy.header}</p>
          </div>
          <h3 className="pt-2 text-sm font-semibold text-gray-900">{copy.scopes}</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm leading-6 text-gray-600">
            <li>{copy.scheduleScope}</li>
            <li>{copy.hijriScope}</li>
          </ul>
          <div className="pt-2">
            <h3 className="text-sm font-semibold text-gray-900">{copy.schedule}</h3>
            <L>{copy.scheduleDesc}</L>
            <Endpoint method="GET" path="/api/v1/schedule/partner" description="Partner schedule read; requires x-api-key with schedule:read." />
          </div>
          <h3 className="pt-2 text-sm font-semibold text-gray-900">{copy.example}</h3>
          <CodeSample>{`curl --request GET \\\n  --url "${API_BASE}/api/v1/schedule/partner" \\\n  --header "x-api-key: $IQAMA_PARTNER_API_KEY" \\\n  --header "Accept: application/json"`}</CodeSample>
        </div>
      </DocSection>

      <DocSection id="sessions" title={copy.adminTitle} description={copy.adminDesc}>
        <h3 className="text-sm font-semibold text-gray-900">{copy.auth}</h3>
        <div className="mt-2">
          <Endpoint method="POST" path="/api/v1/auth/login" description={copy.login} />
          <Endpoint method="GET" path="/api/v1/auth/me" description={copy.me} />
          <Endpoint method="POST" path="/api/v1/auth/logout" description={copy.logout} />
        </div>
        <p className="mt-3 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-950">{copy.csrf}</p>
      </DocSection>

      <DocSection id="partner-admin" title={copy.partnerAdmin} description={copy.partnerAdminDesc}>
        <Endpoint method="GET" path="/api/v1/partner/admin/masjid" description={copy.profile} />
        <Endpoint method="PATCH" path="/api/v1/partner/admin/masjid" description={copy.profile} />
        <Endpoint method="GET" path="/api/v1/partner/admin/staff" description={copy.staff} />
        <Endpoint method="POST" path="/api/v1/partner/admin/staff" description={copy.staff} />
        <Endpoint method="PATCH" path="/api/v1/partner/admin/staff/:adminId" description={copy.staff} />
        <Endpoint method="POST" path="/api/v1/partner/admin/masjid/logo" description={copy.logo} />
        <Endpoint method="DELETE" path="/api/v1/partner/admin/masjid/logo" description={copy.logo} />
      </DocSection>

      <DocSection id="platform" title={copy.platformTitle} description={copy.platformDesc}>
        <Endpoint method="GET" path="/api/v1/platform/masjids" description={copy.list} />
        <Endpoint method="POST" path="/api/v1/platform/masjids" description={copy.create} />
        <Endpoint method="PATCH" path="/api/v1/platform/masjids/:id" description={copy.update} />
        <Endpoint method="GET" path="/api/v1/platform/masjids/:id/admins" description={copy.admins} />
        <Endpoint method="POST" path="/api/v1/platform/masjids/:id/admins" description={copy.admins} />
        <Endpoint method="PATCH" path="/api/v1/platform/masjids/:id/admins/:adminId" description={copy.admins} />
        <Endpoint method="GET" path="/api/v1/platform/masjids/:id/api-credentials" description={copy.credentials} />
        <Endpoint method="POST" path="/api/v1/platform/masjids/:id/api-credentials" description={copy.credentials} />
        <Endpoint method="POST" path="/api/v1/platform/masjids/:id/api-credentials/:credentialId/revoke" description={copy.revoke} />
        <p className="mt-3 rounded-xl bg-gray-50 p-4 text-sm leading-6 text-gray-700">{copy.selected}</p>
      </DocSection>

      <DocSection id="roles" title={copy.rolesTitle}>
        <ul className="space-y-2 text-sm leading-6 text-gray-600">
          <li>{copy.platformRole}</li>
          <li>{copy.ownerRole}</li>
          <li>{copy.adminRole}</li>
          <li>{copy.editorRole}</li>
          <li>{copy.pendingRole}</li>
        </ul>
      </DocSection>

      <DocSection id="security" title={copy.securityTitle}>
        <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-gray-600">
          <li>{copy.security1}</li>
          <li>{copy.security2}</li>
          <li>{copy.security3}</li>
          <li>{copy.security4}</li>
        </ul>
      </DocSection>

      <DocSection id="errors" title={copy.errorsTitle}>
        <L>{copy.errors}</L>
      </DocSection>

      <DocSection id="compatibility" title={copy.noteTitle}>
        <L>{copy.note}</L>
      </DocSection>
    </div>
  );
}
