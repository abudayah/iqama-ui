# Multi-masjid administration

The admin UI uses the session-authentication contract provided by `iqama-engine`.

## Admin session

- `POST /api/v1/auth/login` accepts a username and password and establishes the `iqama_session` and `iqama_csrf` cookies.
- `GET /api/v1/auth/me` restores the current principal on page load.
- `POST /api/v1/auth/logout` ends the session.
- All API requests include browser credentials. Mutating requests forward the readable `iqama_csrf` cookie as `x-csrf-token`.
- Platform-admin requests under `/api/v1/partner/admin/*` include `x-masjid-id` for the selected masjid.

Configure the engine's CORS origin to the exact UI origin and enable credentialed requests. Do not use a wildcard origin with cookies.

## Admin routes

- `/admin`: overrides
- `/admin/iqama`: Iqama rules
- `/admin/schedule`: selected masjid's weekly schedule
- `/admin/eid`: Eid prayers and Qiyam settings; moon-sighting overrides remain centrally governed for masjid administrators
- `/admin/adhan`: centrally governed, read-only Adhan calculation settings
- `/admin/masjid`: masjid profile, coordinates and timezone
- `/admin/platform`: platform-admin-only provisioning, administrators and API credentials

## Public display compatibility

Without `VITE_PARTNER_API_KEY`, the public viewer and widget continue to use the legacy single-tenant schedule and Hijri endpoints. If a partner display key is configured at build time, public schedule and Hijri reads use the partner display endpoints.

A `VITE_*` value is embedded in the public client bundle. Only use a partner read-only display key with the minimum required scopes; never put an administrator credential or secret in a Vite environment variable.

## Engine compatibility requirements

The UI expects these partner-admin routes to be available:

- `GET /api/v1/partner/admin/schedule` (date or date-range query)
- `GET /api/v1/partner/admin/iqama-rules/catalog`
- The partner-admin Eid prayer and Qiyam routes described in the multi-masjid API contract

The Iqama catalog route is not currently exposed by every engine version. When the UI receives 401/404 it reports that the engine needs the partner catalog route; it does not fall back to an API-key-protected admin endpoint.

## Verification

After deploying a compatible engine, verify both roles:

1. Sign in as a platform admin, provision a masjid, save the one-time display key, switch to that masjid and update its settings.
2. Sign in as the provisioned masjid admin and verify tenant data loads, the Platform tab is absent, and Moon Sighting and Adhan configuration are read-only.
3. Verify the public viewer and widget still show the legacy tenant when no partner display key is configured.
