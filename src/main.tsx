import { createRoot } from 'react-dom/client';
import { addLocale } from 'primereact/api';
import './index.css';
import App from './App.tsx';

addLocale('tr', {
  firstDayOfWeek: 1,
  dayNames: ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'],
  dayNamesShort: ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'],
  dayNamesMin: ['Pa', 'Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct'],
  monthNames: [
    'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim',
    'Kasım', 'Aralık',
  ],
  monthNamesShort: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'],
  today: 'Bugün',
  clear: 'Temizle',
});
import { AuthProvider } from './context/AuthContext.tsx';
import { RentalDraftProvider } from './context/RentalDraftContext.tsx';

createRoot(document.getElementById('root')!).render(
  
    <AuthProvider>
      <RentalDraftProvider>
        <App />
      </RentalDraftProvider>
    </AuthProvider>
);
