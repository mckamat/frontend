import { useAuth } from '../context/AuthContext';
import AdminDashboardPage from './AdminDashboardPage';
import HomePage from './HomePage';

/** Müşteri: araç listesi. Admin (giriş yapmış): kiralama istatistikleri. */
export default function HomeGate() {
  const { auth } = useAuth();
  if (auth.kullanici?.rol === 'Admin') return <AdminDashboardPage />;
  return <HomePage />;
}
