# RBAC, Google Sign-In / Sign-Up, and Masjid Logo Upload — Frontend Plan

> **Repository:** `iqama-ui`  
> **Scope:** Frontend (`React 19` + `Vite` + `Tailwind` + `TypeScript`)  
> **Backend counterpart:** `iqama-engine/docs/rbac-google-auth-logo-plan.md`  
> **Related docs:** [multi-masjid-admin.md](./multi-masjid-admin.md)

---

## 1. Guiding Principles (from `AGENTS.md`)

1. **Backend is the source of truth.** UI RBAC hides/disables unauthorized controls for good UX, while `iqama-engine` enforces all permissions and tenant boundaries.
2. **All API calls go through `apiFetch` (`src/api/api-client.ts`) via `src/services/`.** Never call `fetch` directly inside components.
3. **CSP is strictly managed in `vite.config.ts`.** Any external origin (Google Identity Services, CDN logo host) must be explicitly added without loosening `default-src`.
4. **Mobile-first & accessible:** 360px support, `min-h-[44px]` touch targets, no drag-and-drop requirement (use native `<input type="file">`), proper labels/roles/Escape handling.
5. **i18n:** Every new user-visible string must be added to both `src/i18n/en.ts` and `src/i18n/ar.ts`.
6. **Optional fields stay optional** in TypeScript types so the UI stays compatible with older engine builds.

---

## 2. Role & Permission Handling (RBAC in UI)

### Session & Principal Types (`src/store/session-store.ts`)

Extend `AdminRole` and `AuthPrincipal` to match the engine contract:

```ts
export type AdminRole =
  | 'PLATFORM_ADMIN'
  | 'MASJID_OWNER'
  | 'MASJID_ADMIN'
  | 'MASJID_EDITOR'
  | 'PENDING_USER';

export type Permission =
  | 'platform:masjids:manage'
  | 'platform:governance:write'
  | 'platform:governance:read'
  | 'masjid:profile:write'
  | 'masjid:iqama:write'
  | 'masjid:overrides:write'
  | 'masjid:staff:manage'
  | 'masjid:apikeys:manage';

export interface AuthPrincipal {
  actorId: number;
  username: string;
  email?: string | null;
  displayName?: string | null;
  avatarUrl?: string | null;
  role: AdminRole;
  masjidId: number | null;
  masjidStatus?: 'PENDING_APPROVAL' | 'ACTIVE' | 'SUSPENDED' | null;
  authType: 'session';
  scopes: string[];
  permissions?: Permission[]; // returned by /api/v1/auth/me (with client fallback map)
}
```

### Pure Permission Helper (`src/logic/permissions.ts`)

Create a pure, unit-tested helper `hasPermission(principal, permission)`:
- Uses `principal.permissions` when provided by the engine.
- Falls back to a client-side role-to-permission map matching `iqama-engine` if an older backend omits `permissions`.

### UI Gating

- **`src/components/AdminNav.tsx`:**
  - Show **Platform** tab only for `platform:masjids:manage`.
  - Show **Masjid Settings** (and logo upload) for `masjid:profile:write`.
  - Show **Iqama Rules** edit actions for `masjid:iqama:write` (read-only view for `MASJID_EDITOR`).
  - Show **Overrides / Ramadan & Eid** edit actions for `masjid:overrides:write`.
  - Show **Adhan Config** as read-only for masjid roles (`platform:governance:read`) and editable only for `platform:governance:write`.
- **`src/pages/AdminPage.tsx` & route guards:**
  - If `principal.role === 'PENDING_USER'` or `principal.masjidId === null` (non-platform), redirect/render the **Masjid Onboarding** flow instead of admin tabs.
  - If `principal.masjidStatus === 'PENDING_APPROVAL'`, render a clear non-blocking status banner explaining that the masjid is awaiting platform approval (draft settings/logo/rules can still be configured, but public schedule and API keys are inactive until approved).
  - If `principal.masjidStatus === 'SUSPENDED'`, show a read-only suspended notice.
- **`src/pages/PlatformPage.tsx`:**
  - Add status filter/badge (`PENDING_APPROVAL`, `ACTIVE`, `SUSPENDED`) and one-click **Approve** / **Suspend** actions (`PATCH /api/v1/platform/masjids/:id`).

---

## 3. Google Sign-In, Sign-Up & Onboarding

### Environment Variables (`.env.example`)

| Variable | Required | Purpose |
| --- | --- | --- |
| `VITE_GOOGLE_CLIENT_ID` | Optional | Public Google OAuth Client ID for Google Identity Services button. When unset, the Google button is hidden and username/password login works as before. |
| `VITE_LOGO_CDN_ORIGIN` | Optional | Public CDN origin (e.g. `https://assets.example.com`) if the engine uses S3/R2 for logos; added to CSP `img-src`. |

> Never put a Google Client Secret in any `VITE_*` variable — only the public Client ID belongs in the browser bundle.

### CSP Updates (`vite.config.ts`)

When `VITE_GOOGLE_CLIENT_ID` is configured, extend `buildCsp()` deliberately:
- `script-src`: add `https://accounts.google.com/gsi/client`
- `connect-src`: add `https://accounts.google.com/gsi/`
- `frame-src`: add `'self' https://accounts.google.com/gsi/`
- `style-src`: add `https://accounts.google.com/gsi/style`
- `img-src`: add `${apiOrigin} blob:` (plus `VITE_LOGO_CDN_ORIGIN` if set, and `https://lh3.googleusercontent.com` if rendering Google avatars)

### Auth Service (`src/services/auth-service.ts`)

Add:
- `loginWithGoogle(idToken: string, inviteToken?: string): Promise<GoogleAuthResponse>` -> `POST /api/v1/auth/google`
- `completeMasjidOnboarding(payload: OnboardingMasjidPayload): Promise<OnboardingResponse>` -> `POST /api/v1/onboarding/masjid`

### Login & Sign-Up UI (`src/components/ApiKeyEntryScreen.tsx` + `src/components/GoogleSignInButton.tsx`)

1. **`GoogleSignInButton.tsx`:**
   - Dynamically loads `https://accounts.google.com/gsi/client` only when `VITE_GOOGLE_CLIENT_ID` is set.
   - Renders Google's official button (`google.accounts.id.renderButton`) with `min-h-[44px]` container.
   - On callback, sends `credential` (ID token) to `loginWithGoogle(credential)`.
   - Handles errors cleanly:
     - `403` (sign-up disabled / account inactive) -> friendly localized message
     - `429` -> `t('api.tooManyRequests')`
     - Network / GIS load failure -> fallback message telling the user they can still sign in with username & password.
2. **`ApiKeyEntryScreen.tsx`:**
   - Keep existing username/password login form intact.
   - When `VITE_GOOGLE_CLIENT_ID` is set, display a divider ("or") and `<GoogleSignInButton />` (supporting both existing Google sign-in and new masjid sign-up).
   - Support an optional `?invite=<token>` query param so invited masjid admins can accept an invite with one Google click.

### Masjid Onboarding Screen (`src/pages/OnboardingPage.tsx`)

Shown automatically inside `AdminAuthGate` when `principal.role === 'PENDING_USER'`:
- Reuses `useAddressGeocode` and `THEME_PRESETS` from `MasjidSettingsPage.tsx`.
- Collects:
  - Masjid Name
  - URL Slug (auto-suggested from name, editable, validated `^[a-z0-9]+(?:-[a-z0-9]+)*$`)
  - Address + Latitude / Longitude (with geocoding lookup)
  - IANA Timezone (pre-filled with `Intl.DateTimeFormat().resolvedOptions().timeZone`)
  - Theme Color preset/hex
- Submits `POST /api/v1/onboarding/masjid`, refreshes session via `fetchMe()`, and routes into `/admin` (showing the `PENDING_APPROVAL` banner if applicable).

---

## 4. Masjid Logo Upload & Display

### API Client Update (`src/api/api-client.ts`)

Verify `apiFetch` handles `FormData` cleanly:
- Do **not** force `Content-Type: application/json` when `options.body instanceof FormData` (the browser must set `multipart/form-data; boundary=...` automatically).
- Keep `x-csrf-token`, `credentials: 'include'`, and `x-masjid-id` (for `PLATFORM_ADMIN`) attached on `POST` / `DELETE` logo calls.

### Platform Service (`src/services/platform-service.ts`)

1. Extend `MasjidProfile` with optional fields:
   ```ts
   logoUrl?: string | null;
   logoUpdatedAt?: string | null;
   status?: 'PENDING_APPROVAL' | 'ACTIVE' | 'SUSPENDED';
   ```
2. Add:
   - `uploadMasjidLogo(file: File): Promise<{ logoUrl: string; logoUpdatedAt: string }>` -> `POST /api/v1/partner/admin/masjid/logo` (`FormData` with `file`)
   - `deleteMasjidLogo(): Promise<void>` -> `DELETE /api/v1/partner/admin/masjid/logo`

### Logo Upload Component (`src/components/MasjidLogoUploader.tsx`)

Embedded in `src/pages/MasjidSettingsPage.tsx` (only interactive when `hasPermission(principal, 'masjid:profile:write')`):

- Displays current logo (resolved against `baseUrl` if relative) or a clean initials fallback.
- Native `<input type="file" accept="image/png,image/jpeg,image/webp" />` styled with a `min-h-[44px]` button (no drag-and-drop required).
- Client-side pre-validation before upload (defense-in-depth; backend still validates):
  - Reject files > 2 MB with clear error text.
  - Reject unsupported MIME types (no SVG).
- Shows local preview (`URL.createObjectURL`, revoked on cleanup) with explicit **Upload Logo** and **Cancel** buttons, plus a **Remove Logo** button (with confirmation) when a logo exists.
- Shows upload progress/disabled state, error alerts (`role="alert"`), and success confirmation (`role="status"`).

### Public & Admin Logo Display

- **`src/components/MasjidHeader.tsx`:**
  - Accept optional `logoUrl` and `masjidName` from active masjid metadata, falling back to `/isbc-logo.png` when unset so the default single-masjid display never regresses.
- **Admin sidebar / header (`src/components/AdminNav.tsx`):**
  - Show the active masjid's uploaded logo (or fallback monogram) in the admin header when available.

---

## 5. Phased Implementation Plan

### Phase 1 — RBAC & Status Support
- [ ] Update `src/store/session-store.ts` with expanded `AdminRole`, `Permission`, and optional `masjidStatus` / profile fields.
- [ ] Add `src/logic/permissions.ts` + unit tests (`src/logic/permissions.test.ts`).
- [ ] Update `AdminNav.tsx`, `AdminPage.tsx`, `MasjidSettingsPage.tsx`, and `PlatformPage.tsx` to respect permissions and masjid status (`PENDING_APPROVAL` / `SUSPENDED`).
- [ ] Add English & Arabic translations in `src/i18n/en.ts` and `src/i18n/ar.ts`.

### Phase 2 — Google Sign-In, Sign-Up & Onboarding
- [ ] Update `vite.config.ts` CSP builder for Google Identity Services (`VITE_GOOGLE_CLIENT_ID`) and logo origins.
- [ ] Update `.env.example` with `VITE_GOOGLE_CLIENT_ID` and `VITE_LOGO_CDN_ORIGIN`.
- [ ] Add `loginWithGoogle` and `completeMasjidOnboarding` to `src/services/auth-service.ts`.
- [ ] Build `src/components/GoogleSignInButton.tsx` and integrate into `src/components/ApiKeyEntryScreen.tsx`.
- [ ] Build `src/pages/OnboardingPage.tsx` and wire into `AdminAuthGate.tsx` when `principal.role === 'PENDING_USER'`.
- [ ] Add MSW-backed tests for Google sign-in, signup-disabled (403), and onboarding completion.

### Phase 3 — Masjid Logo Upload & Display
- [ ] Ensure `src/api/api-client.ts` supports `FormData` bodies with CSRF + `x-masjid-id` headers (add unit test in `src/api/api-client.test.ts`).
- [ ] Add `uploadMasjidLogo` and `deleteMasjidLogo` in `src/services/platform-service.ts`.
- [ ] Build `src/components/MasjidLogoUploader.tsx` and integrate into `src/pages/MasjidSettingsPage.tsx`.
- [ ] Update `MasjidHeader.tsx` (and admin header) to render `logoUrl` with `/isbc-logo.png` fallback.
- [ ] Add tests for client-side size/type validation, upload success/error, delete confirmation, and `MasjidHeader` fallback.

### Phase 4 — Verification
- [ ] Run `npm run build`, `npm run lint`, and targeted Vitest suites (`npx vitest --run ...`).
- [ ] Manual mobile (360px) and RTL (`ar`) verification of login, onboarding, and logo upload screens.
