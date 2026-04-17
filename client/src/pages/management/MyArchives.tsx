// src/pages/management/MyArchives.tsx
import React, { useState, useEffect } from 'react';
import { Archive, Folder, FileText, Search, Plus, Download, Eye, Loader2, HardDrive, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../utils/supabaseClient';

export default function MyArchives() {
  const { userProfile } = useAuth();
  const [files, setFiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  // 1. CHARGER LES FICHIERS DEPUIS LE STORAGE
  const fetchFiles = async () => {
    setLoading(true);
    // On cherche dans le dossier spécifique au département
    const { data, error } = await supabase.storage
      .from('archives')
      .list(userProfile?.direction || 'general');

    if (!error) setFiles(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchFiles(); }, [userProfile]);

  // 2. ACTION : APERÇU (EYE)
  const handleView = (fileName: string) => {
    const { data } = supabase.storage
      .from('archives')
      .getPublicUrl(`${userProfile?.direction}/${fileName}`);
    window.open(data.publicUrl, '_blank');
  };

  // 3. ACTION : TÉLÉCHARGER (DOWNLOAD)
  const handleDownload = async (fileName: string) => {
    const { data, error } = await supabase.storage
      .from('archives')
      .download(`${userProfile?.direction}/${fileName}`);
    if (data) {
      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
    }
  };

  // 4. ACTION : SUPPRIMER (TRASH)
  const handleDelete = async (fileName: string) => {
    if (!confirm("Supprimer définitivement ce document ?")) return;
    const { error } = await supabase.storage
      .from('archives')
      .remove([`${userProfile?.direction}/${fileName}`]);
    if (!error) fetchFiles();
  };

  // 5. ACTION : IMPORTER (UPLOAD)
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const filePath = `${userProfile?.direction}/${Date.now()}_${file.name}`;

    const { error } = await supabase.storage
      .from('archives')
      .upload(filePath, file);

    if (!error) fetchFiles();
    setUploading(false);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10 p-4">
      <div className="flex justify-between items-center border-b pb-8">
        <h1 className="text-4xl font-extrabold uppercase">Coffre-fort <span className="text-orange-600">Archives</span></h1>
        <label className="cursor-pointer flex items-center gap-2 px-6 py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase hover:bg-orange-600 transition-all shadow-xl">
          {uploading ? <Loader2 className="animate-spin" /> : <HardDrive size={16} />}
          {uploading ? 'Chargement...' : 'Importer Fichier'}
          <input type="file" className="hidden" onChange={handleUpload} disabled={uploading} />
        </label>
      </div>

      {loading ? (
        <div className="flex justify-center p-20"><Loader2 className="animate-spin text-orange-600" size={48} /></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {files.map((file) => (
            <div key={file.id} className="group bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-2xl transition-all text-center">
              <div className="w-20 h-20 mx-auto rounded-3xl bg-slate-50 text-slate-400 flex items-center justify-center mb-6 group-hover:bg-slate-900 group-hover:text-white transition-all">
                <FileText size={36} />
              </div>
              <h3 className="text-sm font-black uppercase truncate mb-6">{file.name}</h3>
              
              <div className="flex justify-center gap-2">
                <button onClick={() => handleView(file.name)} className="p-3 bg-slate-100 hover:bg-orange-100 rounded-xl"><Eye size={16} /></button>
                <button onClick={() => handleDownload(file.name)} className="p-3 bg-slate-100 hover:bg-orange-100 rounded-xl"><Download size={16} /></button>
                <button onClick={() => handleDelete(file.name)} className="p-3 bg-slate-100 hover:bg-red-50 text-red-600 rounded-xl"><Trash2 size={16} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}