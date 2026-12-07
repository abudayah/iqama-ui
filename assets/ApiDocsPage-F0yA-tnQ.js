import{J as e,at as t,ot as n,q as r,st as i}from"./index-D9S7uAzC.js";var a=i(n(),1),o=`https://your-engine.example.com`;function s(e){return((e?.trim()??``)||o).replace(/\/+$/,``)}function c(e){return`# Iqama Engine API Guide

Use this reference when building integrations or administration tooling against the Iqama Engine.

## Base URL

\`${e}\`

All endpoint paths below are relative to this origin.

## Core Principles

- **The engine is the source of truth.** Never compute prayer times, iqama times, Hijri dates, or rule clamping client-side; always fetch them from the engine.
- **Keep credentials strictly separated.** Partner display API keys (\`x-api-key\`) are read-only and server-to-server only. Admin routes use browser session cookies and CSRF protection.
- **Never expose secrets in client bundles.** Do not embed partner API keys in public browser apps, Git repositories, or \`VITE_*\` environment variables.
- **Do not trust client-supplied \`masjidId\`.** The engine derives tenant scope from the API credential record or authenticated session.

## 1. Partner Server-to-Server Integrations

Use a masjid-specific API key issued by a platform administrator from the Platform page. Keys are hashed at rest and shown only once on creation or rotation.

- **Header:** \`x-api-key: $IQAMA_PARTNER_API_KEY\`
- **Available scopes:**
  - \`schedule:read\` — Read prayer and iqama schedules for the credential's masjid.
  - \`hijri:read\` — Read Hijri calendar data exposed to partner integrations.

### Partner Endpoint

- \`GET /api/v1/schedule/partner\` — Read the partner masjid schedule (requires \`x-api-key\` with \`schedule:read\`).

\`\`\`bash
curl --request GET \\
  --url "${e}/api/v1/schedule/partner" \\
  --header "x-api-key: $IQAMA_PARTNER_API_KEY" \\
  --header "Accept: application/json"
\`\`\`

## 2. Admin Portal Sessions & CSRF

Partner masjid administrators and platform superadmins authenticate with browser sessions (not display API keys).

- \`POST /api/v1/auth/login\` — Sign in and establish \`HttpOnly\` session and CSRF (\`iqama_csrf\`) cookies.
- \`GET /api/v1/auth/me\` — Restore current account, role, permissions, and masjid context.
- \`POST /api/v1/auth/logout\` — End the current session.

Mutating requests (\`POST\`, \`PATCH\`, \`PUT\`, \`DELETE\`) must include browser credentials (\`credentials: 'include'\`) and the \`x-csrf-token\` header matching the \`iqama_csrf\` cookie. Configure CORS for the exact UI origin (never \`*\` with cookie sessions).

## 3. Partner Masjid Administration Endpoints

Scoped to the signed-in administrator's masjid:

- \`GET /api/v1/partner/admin/masjid\` — Read current masjid profile and location.
- \`PATCH /api/v1/partner/admin/masjid\` — Update masjid profile and location.
- \`GET /api/v1/partner/admin/staff\` — List masjid staff accounts.
- \`POST /api/v1/partner/admin/staff\` — Create a masjid staff account.
- \`PATCH /api/v1/partner/admin/staff/:adminId\` — Update staff role, status, or password.
- \`POST /api/v1/partner/admin/masjid/logo\` — Upload masjid logo (\`multipart/form-data\`, field \`file\`).
- \`DELETE /api/v1/partner/admin/masjid/logo\` — Remove masjid logo.

When a \`PLATFORM_ADMIN\` calls \`/api/v1/partner/admin/*\` on behalf of a selected masjid, include the \`x-masjid-id\` header. Never treat this header as a substitute for server-side authorization.

## 4. Platform Superadmin Endpoints (\`PLATFORM_ADMIN\`)

- \`GET /api/v1/platform/masjids\` — List all masjids.
- \`POST /api/v1/platform/masjids\` — Provision a masjid, initial admin, and initial display API key.
- \`PATCH /api/v1/platform/masjids/:id\` — Update masjid details or approval status.
- \`GET /api/v1/platform/masjids/:id/admins\` — List masjid admin accounts.
- \`POST /api/v1/platform/masjids/:id/admins\` — Add a masjid admin account.
- \`PATCH /api/v1/platform/masjids/:id/admins/:adminId\` — Update a masjid admin account.
- \`GET /api/v1/platform/masjids/:id/api-credentials\` — List API credentials for a masjid.
- \`POST /api/v1/platform/masjids/:id/api-credentials\` — Issue a new read-only API credential (full key returned once).
- \`POST /api/v1/platform/masjids/:id/api-credentials/:credentialId/revoke\` — Revoke an API credential.

## 5. Roles

- \`PLATFORM_ADMIN\` — Manage all masjids, central governance, and integration credentials.
- \`MASJID_OWNER\` — Manage one masjid, including staff and permitted API credentials.
- \`MASJID_ADMIN\` — Manage operational settings and the masjid profile.
- \`MASJID_EDITOR\` — Limited editing permissions.
- \`PENDING_USER\` — No permissions until approved and assigned a role.

## 6. Error Handling & Compatibility

- Handle \`400\` (invalid input), \`401\` (missing/invalid auth), \`403\` (insufficient permissions/scope), \`404\` (not found), \`429\` (rate limited), and \`5xx\` (server errors). Inspect the JSON response body for \`code\`, \`message\`, and \`errors\`.
- Legacy public display endpoints remain bound to the initial tenant for backward compatibility. Do not use legacy \`/api/v1/admin\` routes for new partner or session-based integrations.
`}function l(e,t){let n=c(s(t));return e===`skill`?{filename:`SKILL.md`,content:`---
name: iqama-engine-api
description: Integrate with the Iqama Engine partner read API, admin session auth, partner masjid admin routes, and platform superadmin endpoints.
---
${n}`}:{filename:`iqama-api-steering.md`,content:n}}var u=r(),d=`https://your-engine.example.com`;function f({value:e,ariaLabel:n}){let{t:r}=t(),[i,o]=(0,a.useState)(!1),s=(0,a.useRef)(null);(0,a.useEffect)(()=>()=>{s.current!==null&&clearTimeout(s.current)},[]);async function c(){try{await navigator.clipboard.writeText(e),o(!0),s.current!==null&&clearTimeout(s.current),s.current=setTimeout(()=>o(!1),1800)}catch{}}return(0,u.jsx)(`button`,{type:`button`,onClick:()=>void c(),"aria-label":n,className:`inline-flex min-h-[44px] shrink-0 items-center rounded-lg border border-gray-200 bg-white px-3 text-xs font-medium text-gray-700 shadow-theme-xs transition hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500`,children:r(i?`apiDocs.copied`:`apiDocs.copy`)})}function p({children:e}){return(0,u.jsx)(`pre`,{dir:`ltr`,className:`overflow-x-auto rounded-xl bg-gray-950 p-4 text-left text-xs leading-6 text-gray-100`,children:(0,u.jsx)(`code`,{children:e})})}function m({id:e,title:t,description:n,children:r}){return(0,u.jsxs)(`section`,{id:e,className:`scroll-mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs sm:p-6`,children:[(0,u.jsxs)(`div`,{className:`mb-4`,children:[(0,u.jsx)(`h2`,{className:`text-base font-semibold text-gray-900`,children:t}),n&&(0,u.jsx)(`p`,{className:`mt-1 text-sm leading-6 text-gray-600`,children:n})]}),r]})}function h({method:e,path:t,description:n}){return(0,u.jsxs)(`div`,{className:`flex flex-col gap-1 border-b border-gray-100 py-3 last:border-0 sm:flex-row sm:items-start sm:gap-4`,children:[(0,u.jsx)(`span`,{dir:`ltr`,className:`w-16 shrink-0 rounded-md bg-gray-100 px-2 py-1 text-center font-mono text-[11px] font-semibold text-gray-700`,children:e}),(0,u.jsxs)(`div`,{className:`min-w-0`,children:[(0,u.jsx)(`code`,{dir:`ltr`,className:`inline-block break-all text-xs font-semibold text-gray-900`,children:t}),(0,u.jsx)(`p`,{className:`mt-1 text-xs leading-5 text-gray-600`,children:n})]})]})}function g(){let{t:n}=t(),[r,i]=(0,a.useState)(`skill`),[o,s]=(0,a.useState)(!1),c=(0,a.useMemo)(()=>(e().baseUrl.trim()||d).replace(/\/+$/,``),[]),g=(0,a.useMemo)(()=>l(r,c),[r,c]);function _(){let e=new Blob([g.content],{type:`text/markdown;charset=utf-8`}),t=URL.createObjectURL(e),n=document.createElement(`a`);n.href=t,n.download=g.filename,document.body.appendChild(n),n.click(),n.remove(),URL.revokeObjectURL(t)}let v=`curl --request GET --url "${c}/api/v1/schedule/partner" --header "x-api-key: $IQAMA_PARTNER_API_KEY" --header "Accept: application/json"`;return(0,u.jsxs)(`div`,{className:`mx-auto w-full max-w-5xl space-y-6 pb-10`,children:[(0,u.jsxs)(`header`,{className:`rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs sm:p-7`,children:[(0,u.jsx)(`p`,{className:`text-[11px] font-semibold uppercase tracking-widest text-brand-600`,children:n(`apiDocs.eyebrow`)}),(0,u.jsx)(`h1`,{className:`mt-2 text-2xl font-semibold tracking-tight text-gray-900`,children:n(`apiDocs.title`)}),(0,u.jsx)(`p`,{className:`mt-2 max-w-3xl text-sm leading-6 text-gray-600`,children:n(`apiDocs.intro`)}),(0,u.jsxs)(`div`,{className:`mt-5 rounded-xl border border-gray-200 bg-gray-50 p-4`,children:[(0,u.jsxs)(`div`,{className:`flex flex-wrap items-center justify-between gap-2`,children:[(0,u.jsx)(`p`,{className:`text-xs font-semibold text-gray-700`,children:n(`apiDocs.base`)}),(0,u.jsx)(f,{value:c,ariaLabel:n(`apiDocs.copyBaseUrl`)})]}),(0,u.jsx)(`code`,{dir:`ltr`,className:`mt-1 block break-all text-left text-sm text-gray-900`,children:c}),(0,u.jsx)(`p`,{className:`mt-1 text-xs text-gray-500`,children:n(`apiDocs.baseHint`)})]})]}),(0,u.jsx)(m,{id:`agent-skill`,title:n(`apiDocs.agentDocTitle`),description:n(`apiDocs.agentDocDesc`),children:(0,u.jsxs)(`div`,{className:`space-y-4`,children:[(0,u.jsxs)(`div`,{role:`tablist`,"aria-label":n(`apiDocs.agentDocTablistAria`),className:`inline-flex flex-wrap gap-1 rounded-xl border border-gray-200 bg-gray-50 p-1`,children:[(0,u.jsx)(`button`,{type:`button`,role:`tab`,"aria-selected":r===`skill`,onClick:()=>i(`skill`),className:[`min-h-[44px] rounded-lg px-3.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500`,r===`skill`?`bg-white text-brand-500 shadow-theme-xs`:`text-gray-600 hover:text-gray-900`].join(` `),children:n(`apiDocs.agentDocSkillTab`)}),(0,u.jsx)(`button`,{type:`button`,role:`tab`,"aria-selected":r===`steering`,onClick:()=>i(`steering`),className:[`min-h-[44px] rounded-lg px-3.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500`,r===`steering`?`bg-white text-brand-500 shadow-theme-xs`:`text-gray-600 hover:text-gray-900`].join(` `),children:n(`apiDocs.agentDocSteeringTab`)})]}),(0,u.jsx)(`p`,{className:`text-xs leading-5 text-gray-600`,children:n(r===`skill`?`apiDocs.agentDocSkillHint`:`apiDocs.agentDocSteeringHint`)}),(0,u.jsxs)(`div`,{className:`flex flex-wrap items-center gap-2.5`,children:[(0,u.jsx)(`button`,{type:`button`,onClick:_,className:`inline-flex min-h-[44px] items-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white shadow-theme-xs transition hover:bg-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1`,children:n(`apiDocs.agentDocDownload`,{filename:g.filename})}),(0,u.jsx)(f,{value:g.content,ariaLabel:n(`apiDocs.agentDocCopyAria`,{filename:g.filename})}),(0,u.jsx)(`button`,{type:`button`,onClick:()=>s(e=>!e),"aria-expanded":o,className:`inline-flex min-h-[44px] items-center rounded-lg border border-gray-200 bg-white px-3.5 text-xs font-medium text-gray-700 shadow-theme-xs transition hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500`,children:n(o?`apiDocs.agentDocHidePreview`:`apiDocs.agentDocShowPreview`)})]}),o&&(0,u.jsx)(`pre`,{dir:`ltr`,className:`max-h-96 overflow-auto rounded-xl bg-gray-950 p-4 text-left text-xs leading-6 text-gray-100`,children:(0,u.jsx)(`code`,{children:g.content})})]})}),(0,u.jsx)(m,{id:`partner`,title:n(`apiDocs.partnerTitle`),description:n(`apiDocs.partnerDesc`),children:(0,u.jsxs)(`div`,{className:`space-y-3`,children:[(0,u.jsxs)(`div`,{className:`rounded-xl border border-blue-200 bg-blue-50 p-4`,children:[(0,u.jsx)(`h3`,{className:`text-sm font-semibold text-blue-800`,children:n(`apiDocs.keyTitle`)}),(0,u.jsx)(`p`,{className:`mt-1 text-sm leading-6 text-gray-600`,children:n(`apiDocs.keyDesc`)}),(0,u.jsx)(`p`,{className:`mt-2 text-sm font-medium text-blue-700`,children:n(`apiDocs.header`)})]}),(0,u.jsx)(`h3`,{className:`pt-2 text-sm font-semibold text-gray-900`,children:n(`apiDocs.scopes`)}),(0,u.jsxs)(`ul`,{className:`list-disc space-y-1 ps-5 text-sm leading-6 text-gray-600`,children:[(0,u.jsx)(`li`,{children:n(`apiDocs.scheduleScope`)}),(0,u.jsx)(`li`,{children:n(`apiDocs.hijriScope`)})]}),(0,u.jsxs)(`div`,{className:`pt-2`,children:[(0,u.jsx)(`h3`,{className:`text-sm font-semibold text-gray-900`,children:n(`apiDocs.schedule`)}),(0,u.jsx)(`p`,{className:`text-sm leading-6 text-gray-600`,children:n(`apiDocs.scheduleDesc`)}),(0,u.jsx)(h,{method:`GET`,path:`/api/v1/schedule/partner`,description:n(`apiDocs.partnerScheduleEndpoint`)})]}),(0,u.jsxs)(`div`,{className:`flex flex-wrap items-center justify-between gap-2 pt-2`,children:[(0,u.jsx)(`h3`,{className:`text-sm font-semibold text-gray-900`,children:n(`apiDocs.example`)}),(0,u.jsx)(f,{value:v,ariaLabel:n(`apiDocs.copyCurl`)})]}),(0,u.jsx)(p,{children:v})]})}),(0,u.jsxs)(m,{id:`sessions`,title:n(`apiDocs.adminTitle`),description:n(`apiDocs.adminDesc`),children:[(0,u.jsx)(`h3`,{className:`text-sm font-semibold text-gray-900`,children:n(`apiDocs.auth`)}),(0,u.jsxs)(`div`,{className:`mt-2`,children:[(0,u.jsx)(h,{method:`POST`,path:`/api/v1/auth/login`,description:n(`apiDocs.login`)}),(0,u.jsx)(h,{method:`GET`,path:`/api/v1/auth/me`,description:n(`apiDocs.me`)}),(0,u.jsx)(h,{method:`POST`,path:`/api/v1/auth/logout`,description:n(`apiDocs.logout`)})]}),(0,u.jsx)(`p`,{className:`mt-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800`,children:n(`apiDocs.csrf`)})]}),(0,u.jsxs)(m,{id:`partner-admin`,title:n(`apiDocs.partnerAdmin`),description:n(`apiDocs.partnerAdminDesc`),children:[(0,u.jsx)(h,{method:`GET`,path:`/api/v1/partner/admin/masjid`,description:n(`apiDocs.profile`)}),(0,u.jsx)(h,{method:`PATCH`,path:`/api/v1/partner/admin/masjid`,description:n(`apiDocs.profile`)}),(0,u.jsx)(h,{method:`GET`,path:`/api/v1/partner/admin/staff`,description:n(`apiDocs.staff`)}),(0,u.jsx)(h,{method:`POST`,path:`/api/v1/partner/admin/staff`,description:n(`apiDocs.staff`)}),(0,u.jsx)(h,{method:`PATCH`,path:`/api/v1/partner/admin/staff/:adminId`,description:n(`apiDocs.staff`)}),(0,u.jsx)(h,{method:`POST`,path:`/api/v1/partner/admin/masjid/logo`,description:n(`apiDocs.logo`)}),(0,u.jsx)(h,{method:`DELETE`,path:`/api/v1/partner/admin/masjid/logo`,description:n(`apiDocs.logo`)})]}),(0,u.jsxs)(m,{id:`platform`,title:n(`apiDocs.platformTitle`),description:n(`apiDocs.platformDesc`),children:[(0,u.jsx)(h,{method:`GET`,path:`/api/v1/platform/masjids`,description:n(`apiDocs.list`)}),(0,u.jsx)(h,{method:`POST`,path:`/api/v1/platform/masjids`,description:n(`apiDocs.create`)}),(0,u.jsx)(h,{method:`PATCH`,path:`/api/v1/platform/masjids/:id`,description:n(`apiDocs.update`)}),(0,u.jsx)(h,{method:`GET`,path:`/api/v1/platform/masjids/:id/admins`,description:n(`apiDocs.admins`)}),(0,u.jsx)(h,{method:`POST`,path:`/api/v1/platform/masjids/:id/admins`,description:n(`apiDocs.admins`)}),(0,u.jsx)(h,{method:`PATCH`,path:`/api/v1/platform/masjids/:id/admins/:adminId`,description:n(`apiDocs.admins`)}),(0,u.jsx)(h,{method:`GET`,path:`/api/v1/platform/masjids/:id/api-credentials`,description:n(`apiDocs.credentials`)}),(0,u.jsx)(h,{method:`POST`,path:`/api/v1/platform/masjids/:id/api-credentials`,description:n(`apiDocs.credentials`)}),(0,u.jsx)(h,{method:`POST`,path:`/api/v1/platform/masjids/:id/api-credentials/:credentialId/revoke`,description:n(`apiDocs.revoke`)}),(0,u.jsx)(`p`,{className:`mt-3 rounded-xl bg-gray-50 p-4 text-sm leading-6 text-gray-700`,children:n(`apiDocs.selected`)})]}),(0,u.jsx)(m,{id:`roles`,title:n(`apiDocs.rolesTitle`),children:(0,u.jsxs)(`ul`,{className:`space-y-2 text-sm leading-6 text-gray-600`,children:[(0,u.jsx)(`li`,{children:n(`apiDocs.platformRole`)}),(0,u.jsx)(`li`,{children:n(`apiDocs.ownerRole`)}),(0,u.jsx)(`li`,{children:n(`apiDocs.adminRole`)}),(0,u.jsx)(`li`,{children:n(`apiDocs.editorRole`)}),(0,u.jsx)(`li`,{children:n(`apiDocs.pendingRole`)})]})}),(0,u.jsx)(m,{id:`security`,title:n(`apiDocs.securityTitle`),children:(0,u.jsxs)(`ul`,{className:`list-disc space-y-2 ps-5 text-sm leading-6 text-gray-600`,children:[(0,u.jsx)(`li`,{children:n(`apiDocs.security1`)}),(0,u.jsx)(`li`,{children:n(`apiDocs.security2`)}),(0,u.jsx)(`li`,{children:n(`apiDocs.security3`)}),(0,u.jsx)(`li`,{children:n(`apiDocs.security4`)})]})}),(0,u.jsx)(m,{id:`errors`,title:n(`apiDocs.errorsTitle`),children:(0,u.jsx)(`p`,{className:`text-sm leading-6 text-gray-600`,children:n(`apiDocs.errors`)})}),(0,u.jsx)(m,{id:`compatibility`,title:n(`apiDocs.noteTitle`),children:(0,u.jsx)(`p`,{className:`text-sm leading-6 text-gray-600`,children:n(`apiDocs.note`)})})]})}export{g as ApiDocsPage};