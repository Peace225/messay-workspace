import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// --- LAYOUT ---
import AdminLayout from './layouts/AdminLayout';

// --- PAGES PUBLIQUES ---
import LoginPage from './pages/LoginPage';

// --- DASHBOARDS DIRECTIONNELS (CEO) ---
import CollaborativeHub from './pages/dashboards/ceo/CollaborativeHub';
import DAFDashboard from './pages/dashboards/ceo/DAFDashboard';
import CeoOperationsDashboard from './pages/dashboards/ceo/CeoOperationsDashboard';
import QHSEDashboard from './pages/dashboards/ceo/QHSEDashboard';

// --- DASHBOARDS AUTRES DIRECTIONS ---
import TechnicalDashboard from './pages/dashboards/directions/TechnicalDashboard';
import MarketingDashboard from './pages/dashboards/marketing/MarketingDashboard';
import OperationsDashboard from './pages/dashboards/operations/OperationsDashboard';

// --- ESPACE DE GESTION PERSONNELLE ---
import MyReports from './pages/management/MyReports';
import MyTasks from './pages/management/MyTasks';
import MyChat from './pages/management/MyChat';
import MyAnalytics from './pages/management/MyAnalytics';
import MyArchives from './pages/management/MyArchives';
import GestionEquipes from './pages/management/GestionEquipes'; // <- Composant RH

// --- MODULES OPÉRATIONNELS (Flotte & Chauffeurs) ---
import DriversPage from './pages/dashboards/operations/DriversPage';
import LiveMapPage from './pages/dashboards/operations/LiveMapPage';
import FormationRoute from './pages/dashboards/operations/FormationRoute';
import SuiviTechnique from './pages/dashboards/operations/SuiviTechnique';
import FormationClient from './pages/dashboards/operations/FormationClient';

// --- PAGES COMMUNES & SUPPORT ---
import ReportsPage from './pages/ReportsPage';
import SimulationsPage from './pages/SimulationsPage';
import ProfilePage from './pages/ProfilePage';
import SupportPage from './pages/SupportPage';
import KnowledgeBasePage from './pages/KnowledgeBasePage';

// 🛡️ LE GARDIEN DES ROUTES
const ProtectedRoute = ({ allowedDirections }: { allowedDirections?: string[] }) => {
  const { session, userProfile, loading } = useAuth();

  if (loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-[#020617] text-white">
        <div className="w-12 h-12 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin mb-4"></div>
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Accès au Workspace...</p>
      </div>
    );
  }

  if (!session || !userProfile) {
    return <Navigate to="/" replace />;
  }

  const isCEO = userProfile.direction === 'direction_generale';
  const isAllowed = !allowedDirections || allowedDirections.includes(userProfile.direction);

  // Sécurité : si pas autorisé, on renvoie vers le Hub Central (dashboard)
  if (!isCEO && !isAllowed) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default function App() {
  return (
    <Router>
      <Routes>
        {/* --- ZONE PUBLIQUE --- */}
        <Route path="/" element={<LoginPage />} />

        {/* --- ZONE PRIVÉE (AdminLayout) --- */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            
            {/* 1. Hub Central & Pages Communes (Accessibles par tous) */}
            <Route path="/dashboard" element={<CollaborativeHub />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/teams" element={<GestionEquipes />} />
            <Route path="/support" element={<SupportPage />} />
            <Route path="/wiki" element={<KnowledgeBasePage />} />

            {/* 2. ESPACE DE GESTION PERSONNALISÉ */}
            <Route path="/my-reports" element={<MyReports />} />
            <Route path="/my-tasks" element={<MyTasks />} />
            <Route path="/my-chat" element={<MyChat />} />
            <Route path="/my-analytics" element={<MyAnalytics />} />
            <Route path="/my-archives" element={<MyArchives />} />
            
            {/* 3. Routes Spécifiques Opérations & Terrain */}
            <Route element={<ProtectedRoute allowedDirections={['operations_flotte']} />}>
              <Route path="/operations" element={<OperationsDashboard />} />
              <Route path="/drivers" element={<DriversPage />} />
              <Route path="/formation-route" element={<FormationRoute />} />
              <Route path="/formation-client" element={<FormationClient />} />
              <Route path="/suivi-technique" element={<SuiviTechnique />} />
              <Route path="/map" element={<LiveMapPage />} />
              <Route path="/ceo-operations" element={<CeoOperationsDashboard />} />
            </Route>

            {/* 4. Autres Directions (CEO a accès à tout) */}
            <Route element={<ProtectedRoute allowedDirections={['daf']} />}>
              <Route path="/finance" element={<DAFDashboard />} />
            </Route>

            <Route element={<ProtectedRoute allowedDirections={['technique']} />}>
              <Route path="/technical" element={<TechnicalDashboard />} />
            </Route>

            <Route element={<ProtectedRoute allowedDirections={['marketing_client']} />}>
              <Route path="/marketing" element={<MarketingDashboard />} />
            </Route>

            <Route element={<ProtectedRoute allowedDirections={['securite_qhse']} />}>
              <Route path="/safety" element={<QHSEDashboard />} />
            </Route>

            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/simulations" element={<SimulationsPage />} />

          </Route>
        </Route>

        {/* 404 - Redirection de sécurité */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}