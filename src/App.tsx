import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import HomeGate from './pages/HomeGate';
import VehicleDetailPage from './pages/VehicleDetailPage';
import RentalWizardPage from './pages/RentalWizardPage';
import CheckoutPage from './pages/CheckoutPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import FranchisePage from './pages/FranchisePage';
import FaqPage from './pages/FaqPage';
import NasilCalisirPage from './pages/NasilCalisirPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PanelPage from './pages/PanelPage';
import MessagesPage from './pages/MessagesPage';
import AdminVehiclesPage from './pages/AdminVehiclesPage';
import AdminRentalsPage from './pages/AdminRentalsPage';
import AdminExtrasPage from './pages/AdminExtrasPage';
import AdminDiscountCodesPage from './pages/AdminDiscountCodesPage';
import AdminContactMessagesPage from './pages/AdminContactMessagesPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomeGate />} />
          <Route path="arac/:id" element={<VehicleDetailPage />} />
          <Route path="hakkimizda" element={<AboutPage />} />
          <Route path="iletisim" element={<ContactPage />} />
          <Route path="franchise" element={<FranchisePage />} />
          <Route path="sss" element={<FaqPage />} />
          <Route path="nasil-calisir" element={<NasilCalisirPage />} />
          <Route path="giris" element={<LoginPage />} />
          <Route path="kayit" element={<RegisterPage />} />
          <Route
            path="kiralama/:aracId"
            element={
              <ProtectedRoute>
                <RentalWizardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="onizleme"
            element={
              <ProtectedRoute>
                <CheckoutPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="panel"
            element={
              <ProtectedRoute>
                <PanelPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="mesajlar"
            element={
              <ProtectedRoute>
                <MessagesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="admin/araclar"
            element={
              <ProtectedRoute adminOnly>
                <AdminVehiclesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="admin/kiralamalar"
            element={
              <ProtectedRoute adminOnly>
                <AdminRentalsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="admin/indirim-kodlari"
            element={
              <ProtectedRoute adminOnly>
                <AdminDiscountCodesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="admin/ekstralar"
            element={
              <ProtectedRoute adminOnly>
                <AdminExtrasPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="admin/iletisim-mesajlari"
            element={
              <ProtectedRoute adminOnly>
                <AdminContactMessagesPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
