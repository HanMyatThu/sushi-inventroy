import { HashRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { AuthProvider, useAuth } from './lib/auth.jsx';
import { LanguageProvider } from './lib/i18n.jsx';
import ActivityPage from './pages/ActivityPage.jsx';
import ComingSoonPage from './pages/ComingSoonPage.jsx';
import CountSheetPage from './pages/CountSheetPage.jsx';
import CountPage from './pages/CountPage.jsx';
import DeliveriesPage from './pages/DeliveriesPage.jsx';
import DishPage from './pages/DishPage.jsx';
import ExpiringPage from './pages/ExpiringPage.jsx';
import IngredientsPage from './pages/IngredientsPage.jsx';
import MenuPage from './pages/MenuPage.jsx';
import MorePage from './pages/MorePage.jsx';
import NewDeliveryPage from './pages/NewDeliveryPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import SalesPage from './pages/SalesPage.jsx';
import SignInPage from './pages/SignInPage.jsx';
import ShoppingPage from './pages/ShoppingPage.jsx';
import StaffPage from './pages/StaffPage.jsx';
import SuppliersPage from './pages/SuppliersPage.jsx';
import VariancePage from './pages/VariancePage.jsx';
import WastePage from './pages/WastePage.jsx';

// HashRouter, because the desktop app loads index.html from a file where
// normal paths would not resolve.
export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <Gate />
      </AuthProvider>
    </LanguageProvider>
  );
}

// Nothing but the sign-in screen until someone is signed in.
function Gate() {
  const { status } = useAuth();
  if (status === 'loading') return null;
  if (status !== 'ready') return <SignInPage />;
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<IngredientsPage />} />
          <Route path="count" element={<CountPage />} />
          <Route path="count/sheet" element={<CountSheetPage />} />
          <Route path="deliveries" element={<DeliveriesPage />} />
          <Route path="deliveries/new" element={<NewDeliveryPage />} />
          <Route path="waste" element={<WastePage />} />
          <Route path="more" element={<MorePage />} />
          <Route path="suppliers" element={<SuppliersPage />} />
          <Route path="expiring" element={<ExpiringPage />} />
          <Route path="shopping" element={<ShoppingPage />} />
          <Route path="menu" element={<MenuPage />} />
          <Route path="menu/:id" element={<DishPage />} />
          <Route path="sales" element={<SalesPage />} />
          <Route path="variance" element={<VariancePage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="staff" element={<StaffPage />} />
          <Route path="activity" element={<ActivityPage />} />
          <Route path="*" element={<ComingSoonPage title="Not found" message="This page does not exist." />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
