"use client";

import { useState, useEffect } from "react";
import { getMediasAction } from "@/app/media/actions";
import { Search, Loader2, Image as ImageIcon, Music, Video, FileText, X } from "lucide-react";

interface MediaPickerProps {
  onSelect: (media: any) => void;
  onClose: () => void;
  filterType?: string;
}

export function MediaPicker({ onSelect, onClose, filterType }: MediaPickerProps) {
  const [medias, setMedias] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function load() {
      const data = await getMediasAction();
      setMedias(data);
      setLoading(false);
    }
    load();
  }, []);

  const filtered = medias.filter(m => 
    (!filterType || m.type === filterType) && 
    (m.name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-[#18181b] border border-zinc-800 rounded-3xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
           <div>
              <h3 className="text-xl font-bold text-white">Selecionar Mídia</h3>
              <p className="text-xs text-zinc-500">Escolha um arquivo da sua biblioteca</p>
           </div>
           <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-xl transition-colors">
              <X className="w-5 h-5 text-zinc-400" />
           </button>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-zinc-800">
           <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input 
                type="text" 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por nome..."
                className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              />
           </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar grid grid-cols-2 sm:grid-cols-3 gap-4">
           {loading ? (
             <div className="col-span-full py-20 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-blue-500" /></div>
           ) : filtered.map((media) => (
             <div 
               key={media.id} 
               onClick={() => onSelect(media)}
               className="group bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden cursor-pointer hover:border-blue-500/50 transition-all"
             >
                <div className="aspect-video bg-zinc-950 flex items-center justify-center overflow-hidden">
                   {media.type === 'image' ? (
                     <img src={media.url} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                   ) : (
                     <div className="p-4 bg-zinc-800 rounded-xl">
                        {media.type === 'audio' && <Music className="w-6 h-6 text-pink-400" />}
                        {media.type === 'video' && <Video className="w-6 h-6 text-purple-400" />}
                        {media.type === 'document' && <FileText className="w-6 h-6 text-zinc-400" />}
                     </div>
                   )}
                </div>
                <div className="p-3">
                   <p className="text-[10px] font-bold text-zinc-100 truncate">{media.name}</p>
                   <p className="text-[8px] text-zinc-600 uppercase font-mono">{(media.size / 1024).toFixed(1)} KB</p>
                </div>
             </div>
           ))}
           
           {!loading && filtered.length === 0 && (
             <p className="col-span-full text-center py-10 text-zinc-500 text-sm italic">Nenhum arquivo encontrado.</p>
           )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-zinc-900/50 border-t border-zinc-800 flex justify-end">
           <button onClick={onClose} className="px-4 py-2 text-sm font-bold text-zinc-400 hover:text-white transition-colors">Cancelar</button>
        </div>
      </div>
    </div>
  );
}
