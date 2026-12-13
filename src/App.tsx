import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ConfigGate } from './components/ConfigGate';
import { PrayerViewerPage } from './pages/PrayerViewerPage';
import { useFavicon } from './hooks/useFavicon';
import { PermissionGate } from './components/PermissionGate';

const AdminAuthGate = lazy(() =>
  import('./components/AdminAuthGate').then((m) => ({ default: m.AdminAuthGate })),
);
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));
const AdminHomePage = lazy(() =>
  import('./pages/AdminHomePage').then((m) => ({ default: m.AdminHomePage })),
);
const OverridesPage = lazy(() =>
  import('./pages/OverridesPage').then((m) => ({ default: m.OverridesPage })),
);
const ScheduleRangePage = lazy(() =>
  import('./pages/ScheduleRangePage').then((m) => ({ default: m.ScheduleRangePage })),
);
const RamadanEidPage = lazy(() =>
  import('./pages/RamadanEidPage').then((m) => ({ default: m.RamadanEidPage })),
);
const IqamaTabLayout = lazy(() =>
  import('./pages/IqamaTabLayout').then((m) => ({ default: m.IqamaTabLayout })),
);
const IqamaRulesPage = lazy(() =>
  import('./pages/IqamaRulesPage').then((m) => ({ default: m.IqamaRulesPage })),
);
const AdhanConfigPage = lazy(() =>
  import('./pages/AdhanConfigPage').then((m) => ({ default: m.AdhanConfigPage })),
);
const WidgetPage = lazy(() =>
  import('./pages/WidgetPage').then((m) => ({ default: m.WidgetPage })),
);
const MasjidSettingsPage = lazy(() =>
  import('./pages/MasjidSettingsPage').then((m) => ({ default: m.MasjidSettingsPage })),
);
const PlatformPage = lazy(() =>
  import('./pages/PlatformPage').then((m) => ({ default: m.PlatformPage })),
);
const PlatformMcpPage = lazy(() =>
  import('./pages/PlatformMcpPage').then((m) => ({ default: m.PlatformMcpPage })),
);
const PartnerMcpPage = lazy(() =>
  import('./pages/PartnerMcpPage').then((m) => ({ default: m.PartnerMcpPage })),
);
const McpAuthorizePage = lazy(() =>
  import('./pages/McpAuthorizePage').then((m) => ({ default: m.McpAuthorizePage })),
);
const StaffPage = lazy(() => import('./pages/StaffPage').then((m) => ({ default: m.StaffPage })));
const ApiDocsPage = lazy(() =>
  import('./pages/ApiDocsPage').then((m) => ({ default: m.ApiDocsPage })),
);
const AdminHelpPage = lazy(() =>
  import('./pages/AdminHelpPage').then((m) => ({ default: m.AdminHelpPage })),
);
const HowToPage = lazy(() => import('./pages/HowToPage').then((m) => ({ default: m.HowToPage })));
const SignupPage = lazy(() =>
  import('./pages/SignupPage').then((m) => ({ default: m.SignupPage })),
);
const SetupWizardPage = lazy(() =>
  import('./pages/SetupWizardPage').then((m) => ({ default: m.SetupWizardPage })),
);

function RouteFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-500 text-sm">
      Loading…
    </div>
  );
}

function AppRoutes() {
  useFavicon();
  return (
    <ConfigGate>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<PrayerViewerPage />} />
          <Route path="/widget" element={<WidgetPage />} />
          <Route path="/widget/:masjidSlug" element={<WidgetPage />} />
          <Route
            path="/admin/mcp-authorize"
            element={
              <AdminAuthGate>
                <McpAuthorizePage />
              </AdminAuthGate>
            }
          />
          <Route
            path="/admin"
            element={
              <AdminAuthGate>
                <AdminPage />
              </AdminAuthGate>
            }
          >
            <Route index element={<AdminHomePage />} />
            <Route path="iqama" element={<IqamaTabLayout />}>
              <Route
                index
                element={
                  <PermissionGate permission="masjid:iqama:write">
                    <IqamaRulesPage />
                  </PermissionGate>
                }
              />
              <Route
                path="overrides"
                element={
                  <PermissionGate permission="masjid:overrides:write">
                    <OverridesPage />
                  </PermissionGate>
                }
              />
            </Route>
            <Route path="schedule" element={<ScheduleRangePage />} />
            <Route
              path="eid"
              element={
                <PermissionGate permission="masjid:overrides:write">
                  <RamadanEidPage />
                </PermissionGate>
              }
            />
            <Route
              path="adhan"
              element={
                <PermissionGate permission="platform:governance:read">
                  <AdhanConfigPage />
                </PermissionGate>
              }
            />
            <Route
              path="masjid"
              element={
                <PermissionGate permission="masjid:profile:write">
                  <MasjidSettingsPage />
                </PermissionGate>
              }
            />
            <Route
              path="staff"
              element={
                <PermissionGate permission="masjid:staff:manage">
                  <StaffPage />
                </PermissionGate>
              }
            />
            <Route
              path="platform"
              element={
                <PermissionGate permission="platform:masjids:manage">
                  <PlatformPage />
                </PermissionGate>
              }
            />
            <Route path="help" element={<AdminHelpPage />} />
            <Route path="api-docs" element={<ApiDocsPage />} />
            <Route
              path="mcp"
              element={
                <PermissionGate permission="platform:masjids:manage">
                  <PlatformMcpPage />
                </PermissionGate>
              }
            />
            <Route
              path="partner-mcp"
              element={
                <PermissionGate permission="masjid:overrides:write">
                  <PartnerMcpPage />
                </PermissionGate>
              }
            />
            <Route
              path="setup"
              element={
                <PermissionGate permission="masjid:iqama:write">
                  <SetupWizardPage />
                </PermissionGate>
              }
            />
          </Route>
          <Route path="/how-to" element={<HowToPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/:masjidSlug" element={<PrayerViewerPage />} />
        </Routes>
      </Suspense>
    </ConfigGate>
  );
}
export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
