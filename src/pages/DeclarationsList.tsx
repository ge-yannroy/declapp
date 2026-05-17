import Sidebar from '@/components/Sidebar';
import MIcon from '@/components/MIcon';
import Breadcrumb from '@/components/Breadcrumb';
import { useDeclaration } from '@/contexts/DeclarationContext';

interface DeclarationsListProps {
  onNavigate: (page: string) => void;
}

const DeclarationsList = ({ onNavigate }: DeclarationsListProps) => {
  const { transmittedYears } = useDeclaration();
  const is2026Transmitted = transmittedYears.includes(2026);
  const pastYears = [2026, 2025, 2024, 2023].filter(
    (y) => y !== 2026 || is2026Transmitted,
  );
  return (
  <div className="flex min-h-[calc(100vh-64px)]">
    <Sidebar activeItem="edemarches" onNavigate={(item) => {
      if (item === 'accueil') onNavigate('dashboard');
      if (item === 'edemarches') onNavigate('edemarches');
    }} />
    <main className="flex-1 p-8 max-w-[960px]">
      <Breadcrumb items={[
        { label: 'Mon espace e-démarches', onClick: () => {} },
        { label: 'Mon espace fiscal', onClick: () => onNavigate('dashboard') },
        { label: 'e-démarches fiscales', onClick: () => onNavigate('edemarches') },
        { label: 'Gérer mes déclarations' },
      ]} />

      <h1 className="text-3xl font-bold mb-6">Gérer mes déclarations</h1>

      <div className="ge-info-banner mb-8 text-sm leading-relaxed">
        <p>La déclaration en ligne a été mise à jour le 27 février 2027 à 11h. Pour toute question concernant la Déclaration en ligne (les nouveautés de la dernière version, les bugs signalés, le pré remplissage, la sauvegarde, les pièces justificatives, les statuts de déclaration etc...). <a href="#" className="text-ge-primary underline">Consulter la FAQ de la déclaration en ligne</a></p>
      </div>

      {/* Période 2026 - active */}
      {!is2026Transmitted && (
      <div className="ge-card mb-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold">Période fiscale 2026</h3>
            <p className="text-sm text-ge-on-surface-variant mt-1">N° de contribuable 567.74.5221</p>
            <span className="ge-badge-deadline mt-2 inline-flex">
              <MIcon name="schedule" size={14} /> Échéance au 30 juin 2027
            </span>
          </div>
          <button className="ge-btn-primary" onClick={() => onNavigate('declaration-welcome')}>
            Démarrer la déclaration
          </button>
        </div>
      </div>
      )}

      {/* Past periods */}
      {pastYears.map((year) => (
        <div key={year} className="ge-card mb-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-xl font-bold inline">Période fiscale {year}</h3>
              {year === 2025 && (
                <span className="text-sm text-ge-on-surface-variant ml-3">
                  du 01.06.2025 au 31.12.2025
                </span>
              )}
              <p className="text-sm text-ge-on-surface-variant mt-1">N° de contribuable 567.74.5221</p>
            </div>
          </div>
          <div className="bg-ge-surface-container-high border border-ge-outline-variant rounded p-4 flex items-center justify-between">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-4">
                <span className="text-sm">Déclaration électronique : AFL-AA1HZ5KY</span>
                <span className="text-sm text-ge-on-surface-variant">
                  {year === 2026 ? `Déposée le ${new Date().toLocaleDateString()}` : 'Déposée le jj.mm.aaaa'}
                </span>
              </div>
              <span className="ge-badge-success self-start !rounded-lg !px-3 !py-1"><MIcon name="check" size={14} /> Transmise</span>
            </div>
            <button className="text-ge-primary"><MIcon name="chevron_right" size={20} /></button>
          </div>
        </div>
      ))}

      <div className="text-center mt-4">
        <button className="text-ge-primary text-sm font-medium flex items-center gap-1 mx-auto">
          Voir plus <MIcon name="chevron_right" size={14} className="rotate-90" />
        </button>
      </div>
    </main>
  </div>
  );
};

export default DeclarationsList;
