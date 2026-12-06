export type AgentDocFormat = 'skill' | 'steering';

export interface AgentDocSpec {
  filename: string;
  content: string;
}

const DEFAULT_BASE_URL = 'https://your-engine.example.com';

function normalizeBaseUrl(baseUrl?: string): string {
  const trimmed = baseUrl?.trim() ?? '';
  return (trimmed || DEFAULT_BASE_URL).replace(/\/+$/, '');
}

function buildCoreGuide(baseUrl: string): string {
  return `# Iqama Engine API Guide

Use this reference when building integrations or administration tooling against the Iqama Engine.

## Base URL

\`${baseUrl}\`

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
  --url "${baseUrl}/api/v1/schedule/partner" \\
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
`;
}

export function buildAgentApiDoc(format: AgentDocFormat, baseUrl?: string): AgentDocSpec {
  const normalizedBase = normalizeBaseUrl(baseUrl);
  const body = buildCoreGuide(normalizedBase);

  if (format === 'skill') {
    const frontmatter = [
      '---',
      'name: iqama-engine-api',
      'description: Integrate with the Iqama Engine partner read API, admin session auth, partner masjid admin routes, and platform superadmin endpoints.',
      '---',
      '',
    ].join('\n');

    return {
      filename: 'SKILL.md',
      content: `${frontmatter}${body}`,
    };
  }

  return {
    filename: 'iqama-api-steering.md',
    content: body,
  };
}
