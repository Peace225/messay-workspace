import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Activity, Users, 
  ShieldCheck, TrendingUp, 
  Wallet, Map, BarChart3, Truck, 
  Archive, FileText, CheckSquare, MessageSquare,
  Wrench, ClipboardCheck,
  UserPlus, BookOpen, Smile, Cpu
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface MenuItem {
  name: string;
  path: string;
  icon: LucideIcon;
  show: boolean;
}

export default function Sidebar() {
  const location = useLocation();
  const { userProfile } = useAuth();

  // --- LOGIQUE D'ACCÈS ---
  const isCEO = userProfile?.direction === 'direction_generale';
  const hasAccessTo = (dept: string) => isCEO || userProfile?.direction === dept;
  
  // 🔒 RESTRICTION STRICTE : Uniquement Chef de Flotte et Directeur Ops
  const isFleetManager = 
    userProfile?.direction === 'operations_flotte' && 
    (userProfile?.role === 'CHEF DE FLOTTE' || userProfile?.role === 'DIRECTEUR OPS');

  // 1. COMMANDEMENT
  const managementItems: MenuItem[] = [
    { name: 'Central Hub', path: '/dashboard', icon: LayoutDashboard, show: true },
    { name: 'Rapports (BI)', path: '/reports', icon: BarChart3, show: isCEO },
    { name: 'Gestion Équipes', path: '/teams', icon: Users, show: isCEO || userProfile?.direction === 'ressources_humaines' },
  ].filter(item => item.show);

  // 2. OPÉRATIONS TERRAIN
  const fieldItems: MenuItem[] = [
    { name: 'Radar Flotte', path: '/map', icon: Map, show: hasAccessTo('operations_flotte') },
  ].filter(item => item.show);

  // 3. DÉPARTEMENT RÉSEAU CHAUFFEURS (L'Humain)
  const driverNetworkItems: MenuItem[] = [
    { name: 'Recrutement & KYC', path: '/drivers', icon: UserPlus, show: hasAccessTo('operations_flotte') },
    { name: 'Code de la Route', path: '/formation-route', icon: BookOpen, show: hasAccessTo('operations_flotte') },
    { name: 'Accueil Client', path: '/formation-client', icon: Smile, show: hasAccessTo('operations_flotte') },
  ].filter(item => item.show);

  // 4. GESTION DE FLOTTE (Le Matériel)
  const fleetItems: MenuItem[] = [
    { name: 'Suivi Technique', path: '/suivi-technique', icon: ClipboardCheck, show: isFleetManager },
  ].filter(item => item.show);

  // 5. DIRECTIONS / DÉPARTEMENTS
  const directionItems: MenuItem[] = [
    { name: 'Opérations', path: '/operations', icon: Activity, show: hasAccessTo('operations_flotte') },
    { name: 'Direction Tech', path: '/technical', icon: Cpu, show: hasAccessTo('technique') },
    { name: 'Marketing & SAV', path: '/marketing', icon: TrendingUp, show: hasAccessTo('marketing_client') },
    { name: 'Finance (DAF)', path: '/finance', icon: Wallet, show: hasAccessTo('daf') },
    { name: 'Sécurité (QHSE)', path: '/safety', icon: ShieldCheck, show: hasAccessTo('securite_qhse') },
  ].filter(item => item.show);

  // 6. ESPACE GESTION PERSONNELLE
  const managementSpace: MenuItem[] = [
    { name: 'Rédiger Rapport', path: '/my-reports', icon: FileText, show: true },
    { name: 'Tâches & Partage', path: '/my-tasks', icon: CheckSquare, show: true },
    { name: 'Discussions', path: '/my-chat', icon: MessageSquare, show: true },
    { name: 'Bilans & Historique', path: '/my-analytics', icon: BarChart3, show: true },
    { name: 'Archivage', path: '/my-archives', icon: Archive, show: true },
  ];

  const NavLink = ({ item }: { item: MenuItem }) => {
    const isActive = location.pathname === item.path;
    const Icon = item.icon;
    
    // Détection spéciale pour la couleur par département
    let activeColor = 'bg-orange-600';
    let hoverColor = 'group-hover:text-orange-400';

    if (item.path === '/technical') {
      activeColor = 'bg-cyan-600';
      hoverColor = 'group-hover:text-cyan-400';
    } else if (item.path === '/marketing') {
      activeColor = 'bg-indigo-600';
      hoverColor = 'group-hover:text-indigo-400';
    }

    return (
      <Link 
        to={item.path} 
        className={`group flex items-center justify-between px-4 py-2.5 rounded-xl transition-all duration-300 ${
          isActive 
            ? `${activeColor} text-white shadow-lg` 
            : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
        }`}
      >
        <div className="flex items-center space-x-3">
          <Icon size={16} className={`${isActive ? 'text-white' : `text-slate-500 ${hoverColor}`}`} />
          <span className="text-[11px] font-bold tracking-tight uppercase">{item.name}</span>
        </div>
      </Link>
    );
  };

  return (
    <aside className="w-72 bg-[#0f172a] text-white flex flex-col shadow-2xl z-30 h-screen sticky top-0 border-r border-white/5">
      
      {/* LOGO */}
      <div className="p-8 flex items-center space-x-4">
        <div className="w-10 h-10 bg-orange-600 rounded-xl flex items-center justify-center font-black text-xl shadow-lg">M</div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight uppercase" style={{ fontFamily: 'Impact, sans-serif' }}>MESSAY</h1>
          <p className="text-[8px] text-orange-500 font-black tracking-[0.2em] uppercase">Workspace</p>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-7 overflow-y-auto custom-scrollbar pb-10">
        
        {/* COMMANDEMENT */}
        <div>
          <p className="px-4 mb-3 text-[9px] font-bold text-slate-500 uppercase tracking-widest">Commandement</p>
          <div className="space-y-0.5">
            {managementItems.map(item => <NavLink key={item.path} item={item} />)}
          </div>
        </div>

        {/* ESPACE DE GESTION DE L'UTILISATEUR */}
        <div>
          <p className="px-4 mb-3 text-[9px] font-bold text-orange-500 uppercase tracking-widest">Ma Gestion • {userProfile?.direction?.replace('_', ' ')}</p>
          <div className="space-y-0.5">
            {managementSpace.map(item => <NavLink key={item.path} item={item} />)}
          </div>
        </div>

        {/* OPÉRATIONS TERRAIN */}
        {fieldItems.length > 0 && (
          <div>
            <p className="px-4 mb-3 text-[9px] font-bold text-slate-500 uppercase tracking-widest">Opérations Terrain</p>
            <div className="space-y-0.5">
              {fieldItems.map(item => <NavLink key={item.path} item={item} />)}
            </div>
          </div>
        )}

        {/* RÉSEAU CHAUFFEURS */}
        {driverNetworkItems.length > 0 && (
          <div>
            <p className="px-4 mb-3 text-[9px] font-bold text-emerald-400 uppercase tracking-widest">Réseau Chauffeurs</p>
            <div className="space-y-0.5">
              {driverNetworkItems.map(item => <NavLink key={item.path} item={item} />)}
            </div>
          </div>
        )}

        {/* GESTION DE FLOTTE */}
        {fleetItems.length > 0 && (
          <div>
            <p className="px-4 mb-3 text-[9px] font-bold text-blue-400 uppercase tracking-widest">Gestion de Flotte</p>
            <div className="space-y-0.5">
              {fleetItems.map(item => <NavLink key={item.path} item={item} />)}
            </div>
          </div>
        )}

        {/* DIRECTIONS */}
        <div>
          <p className="px-4 mb-3 text-[9px] font-bold text-slate-500 uppercase tracking-widest">Directions</p>
          <div className="space-y-0.5">
            {directionItems.map(item => <NavLink key={item.path} item={item} />)}
          </div>
        </div>

      </nav>

      {/* STATUS */}
      <div className="p-6 border-t border-white/5 text-center">
        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Système Opérationnel • v1.0</span>
      </div>
    </aside>
  );
}