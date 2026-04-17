import { Outlet } from 'react-router-dom';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar'; // Notre nouvel import

export default function DashboardLayout() {
  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
      
      {/* 1. Sidebar à part */}
      <Sidebar />

      {/* 2. Zone de contenu principal */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* Header professionnel */}
        <Header />
        
        {/* Pages dynamiques (Outlet) */}
        <main className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-slate-50/50">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>

      </div>
    </div>
  );
}