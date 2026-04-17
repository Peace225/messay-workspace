import React, { useState } from 'react';
import { BookOpen, Search, Truck, Wallet, ShieldCheck, Zap, ChevronRight, FileText } from 'lucide-react';

export default function KnowledgeBasePage() {
  const [searchTerm, setSearchTerm] = useState('');

  // Faux articles pour l'exemple
  const articles = [
    { id: 1, title: "Comment assigner un tricycle à un chauffeur ?", category: "Opérations", icon: Truck },
    { id: 2, title: "Générer le rapport mensuel des recettes", category: "Finance", icon: Wallet },
    { id: 3, title: "Procédure d'urgence en cas d'accident (SOS)", category: "Sécurité", icon: ShieldCheck },
    { id: 4, title: "Ajouter un nouveau collaborateur sur l'ERP", category: "Système", icon: Zap },
    { id: 5, title: "Gestion des alertes de maintenance flotte", category: "Opérations", icon: Truck },
  ];

  const filteredArticles = articles.filter(article => 
    article.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    article.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 space-y-10 animate-in fade-in duration-700 pb-20 bg-slate-50 min-h-screen">
      
      {/* HEADER WIKI */}
      <div className="bg-slate-900 rounded-[3rem] p-12 text-white shadow-2xl border-t-[8px] border-orange-600 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-orange-600 rounded-xl text-white">
                <BookOpen size={20} />
              </div>
              <span className="text-xs font-bold uppercase tracking-widest text-slate-300">Messay Docs</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight uppercase">
              Base de <span className="text-orange-500">Connaissances</span>
            </h1>
            <p className="text-sm font-medium text-slate-400 mt-4 max-w-xl leading-relaxed">
              Retrouvez ici tous les manuels d'utilisation, procédures métiers et guides pour maîtriser votre outil de travail Messay Workspace.
            </p>
          </div>

          <div className="w-full md:w-96 relative">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input 
              type="text" 
              placeholder="Rechercher un guide ou mot-clé..." 
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-14 pr-6 py-5 bg-white/10 border border-white/20 rounded-2xl text-sm font-bold text-white focus:ring-4 focus:ring-orange-500/20 focus:border-orange-500 transition-all outline-none placeholder:text-slate-400"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* CATÉGORIES (GAUCHE) */}
        <div className="lg:col-span-4 space-y-6">
          <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-widest mb-6 px-2">Catégories</h3>
          <div className="space-y-4">
            <CategoryCard icon={Truck} name="Opérations & Flotte" count="12 articles" color="orange" />
            <CategoryCard icon={Wallet} name="Finance & Recettes" count="8 articles" color="emerald" />
            <CategoryCard icon={ShieldCheck} name="Sécurité & QHSE" count="5 articles" color="red" />
            <CategoryCard icon={Zap} name="Système & Tech" count="15 articles" color="blue" />
          </div>
        </div>

        {/* LISTE DES ARTICLES (DROITE) */}
        <div className="lg:col-span-8 space-y-6">
          <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-widest mb-6 px-2">Articles Recommandés</h3>
          
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
            <div className="space-y-4">
              {filteredArticles.map(article => (
                <div key={article.id} className="group flex items-center justify-between p-5 bg-slate-50 hover:bg-orange-50 border border-slate-100 hover:border-orange-200 rounded-2xl transition-all cursor-pointer">
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-slate-400 group-hover:text-orange-600 shadow-sm border border-slate-100 transition-colors">
                      <article.icon size={20} />
                    </div>
                    <div>
                      <h4 className="text-base font-extrabold text-slate-900 group-hover:text-orange-700 transition-colors mb-1">{article.title}</h4>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest bg-slate-200/50 px-2 py-1 rounded-md">
                        {article.category}
                      </span>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-slate-300 group-hover:text-orange-500 group-hover:translate-x-1 transition-all" />
                </div>
              ))}

              {filteredArticles.length === 0 && (
                <div className="text-center py-10">
                  <FileText size={48} className="mx-auto text-slate-300 mb-4" />
                  <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Aucun article trouvé</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CategoryCard({ icon: Icon, name, count, color }: any) {
  const colors: Record<string, string> = {
    orange: 'text-orange-600 bg-orange-50 group-hover:bg-orange-500 group-hover:text-white',
    emerald: 'text-emerald-600 bg-emerald-50 group-hover:bg-emerald-500 group-hover:text-white',
    red: 'text-red-600 bg-red-50 group-hover:bg-red-500 group-hover:text-white',
    blue: 'text-blue-600 bg-blue-50 group-hover:bg-blue-500 group-hover:text-white',
  };

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg transition-all cursor-pointer group flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors duration-300 ${colors[color]}`}>
        <Icon size={20} />
      </div>
      <div>
        <h4 className="text-sm font-extrabold text-slate-900">{name}</h4>
        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mt-1">{count}</p>
      </div>
    </div>
  );
}