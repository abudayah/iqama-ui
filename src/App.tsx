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
import { useFavicon } from './hooks/useFavicon';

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
            <Route index element={<OverridesPage />} />
            <Route path="iqama" element={<IqamaRulesPage />} />
          </Route>
          <Route path="schedule" element={<ScheduleRangePage />} />
          <Route path="eid" element={<RamadanEidPage />} />
          <Route path="adhan" element={<AdhanConfigPage />} />
          <Route path="masjid" element={<MasjidSettingsPage />} />
          <Route path="platform" element={<PlatformPage />} />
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
