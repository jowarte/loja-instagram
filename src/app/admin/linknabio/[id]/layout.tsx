// Layout para o editor do BioSite — sem sidebar/topbar do admin
// Isso faz o editor abrir em tela cheia
export default function BioSiteEditorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="h-screen bg-[#020203] text-zinc-100 overflow-hidden">
      {children}
    </div>
  );
}
