import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ConfigGate } from './components/ConfigGate';
import { AdminAuthGate } from './components/AdminAuthGate';
import { PrayerViewerPage } from './pages/PrayerViewerPage';
import { AdminPage } from './pages/AdminPage';
import { OverridesPage } from './pages/OverridesPage';
import { ScheduleRangePage } from './pages/ScheduleRangePage';
import { RamadanEidPage } from './pages/RamadanEidPage';
import { IqamaTabLayout } from './pages/IqamaTabLayout';
import { IqamaRulesPage } from './pages/IqamaRulesPage';
import { AdhanConfigPage } from './pages/AdhanConfigPage';
import { WidgetPage } from './pages/WidgetPage';
import { MasjidSettingsPage } from './pages/MasjidSettingsPage';
import { PlatformPage } from './pages/PlatformPage';
import { StaffPage } from './pages/StaffPage';
import { useFavicon } from './hooks/useFavicon';
import { PermissionGate } from './components/PermissionGate';

function AppRoutes() {
  useFavicon();
  return (
    <ConfigGate>
      <Routes>
        <Route path="/" element={<PrayerViewerPage />} />
        <Route path="/widget" element={<WidgetPage />} />
        <Route
          path="/admin"
          element={
            <AdminAuthGate>
              <AdminPage />
            </AdminAuthGate>
          }
        >
          <Route element={<IqamaTabLayout />}>
            <Route
              index
              element={
                <PermissionGate permission="masjid:overrides:write">
                  <OverridesPage />
                </PermissionGate>
              }
            />
            <Route
              path="iqama"
              element={
                <PermissionGate permission="masjid:iqama:write">
                  <IqamaRulesPage />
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
        </Route>
      </Routes>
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
