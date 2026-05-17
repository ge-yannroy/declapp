import { useState } from 'react';
import MIcon from '@/components/MIcon';
import GeHeader from '@/components/GeHeader';
import GeFooter from '@/components/GeFooter';
import Sidebar from '@/components/Sidebar';
import Breadcrumb from '@/components/Breadcrumb';

interface DashboardProps {
  onNavigate: (page: string) => void;
}

const Dashboard = ({ onNavigate }: DashboardProps) => {
  const [taskExpanded, setTaskExpanded] = useState(true);

  return (
    <div className="flex min-h-[calc(100vh-64px)]">
      <Sidebar activeItem="accueil" onNavigate={(item) => {
        if (item === 'edemarches') onNavigate('edemarches');
      }} />
      <main className="flex-1 p-8 max-w-[960px]">
        <Breadcrumb items={[
          { label: 'Mon espace e-démarches', onClick: () => {} },
          { label: 'Mon espace fiscal' },
        ]} />

        <h1 className="text-3xl font-bold mb-6">Bienvenue Nicolas !</h1>

        <div className="ge-info-banner mb-8">
          <p className="font-medium mb-1">Bienvenue dans votre nouvel espace "e-démarches fiscales"</p>
          <p className="text-sm text-ge-on-surface-variant">
            Découvrez toutes les nouveautés à travers les FAQ et vidéos.
          </p>
          <button className="ge-btn-outline mt-3 text-sm">
            FAQ et vidéos <MIcon name="open_in_new" size={14} />
          </button>
        </div>

        <h2 className="text-xl font-bold mb-4">Mes notifications</h2>
        <div className="ge-card mb-2 flex items-center justify-between !py-4 cursor-pointer hover:bg-ge-surface-container">
          <div className="flex items-center gap-3">
            <MIcon name="mail" size={18} className="text-ge-primary" />
            <span className="text-sm">0 courriers non lus</span>
          </div>
          <MIcon name="chevron_right" size={18} className="text-ge-primary" />
        </div>
        <div className="ge-card mb-8 flex items-center justify-between !py-4 cursor-pointer hover:bg-ge-surface-container">
          <div className="flex items-center gap-3">
            <MIcon name="chat" size={18} className="text-ge-primary" />
            <span className="text-sm">0 message non lu</span>
          </div>
          <MIcon name="chevron_right" size={18} className="text-ge-primary" />
        </div>

        <h2 className="text-xl font-bold mb-4">Mes tâches en attentes</h2>
        <div className="ge-card mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <MIcon name="description" size={18} className="text-ge-on-surface-variant" />
              <span className="font-medium">Compléter 1 déclaration</span>
            </div>
            <button
              onClick={() => setTaskExpanded(!taskExpanded)}
              className="text-sm text-ge-primary cursor-pointer flex items-center gap-1"
            >
              {taskExpanded ? 'Voir moins' : 'Voir plus'}
              <MIcon name="chevron_right" size={14} className={`transition-transform ${taskExpanded ? 'rotate-[-90deg]' : 'rotate-90'}`} />
            </button>
          </div>
          {taskExpanded && (
            <div className="border-t border-ge-outline-variant pt-4">
              <p className="text-sm mb-3">Déclaration d'impôts personnes physiques 2026</p>
              <div className="flex items-center gap-3 mb-4">
                <span className="ge-badge-deadline">
                  <MIcon name="schedule" size={14} /> Échéance au 31 mars 2027
                </span>
              </div>
              <div className="flex gap-3 justify-end">
                <button className="ge-btn-outline text-sm">Demander un délai</button>
                <button className="ge-btn-primary text-sm" onClick={() => onNavigate('declarations')}>
                  Gérer mes déclarations
                </button>
              </div>
            </div>
          )}
        </div>

        <h2 className="text-xl font-bold mb-4">Informations générales</h2>
        <div className="ge-card">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-xs text-ge-on-surface-variant mb-1">Numéro R</p>
              <p className="font-medium">R345678</p>
            </div>
            <div>
              <p className="text-xs text-ge-on-surface-variant mb-1">Adresse de correspondance fiscale</p>
              <p className="font-medium">Rue du Tir 2 1204 Genève</p>
            </div>
            <div>
              <p className="text-xs text-ge-on-surface-variant mb-1">Numéro de contribuable</p>
              <p className="font-medium">567.74.5221</p>
            </div>
            <div>
              <p className="text-xs text-ge-on-surface-variant mb-1">Adresse de domiciliation</p>
              <p className="font-medium">Rue du Tir 2 1204 Genève</p>
            </div>
            <div>
              <p className="text-xs text-ge-on-surface-variant mb-1">Etat civil</p>
              <p className="font-medium">Célibataire</p>
              <button className="ge-btn-outline text-xs mt-2">
                Mettre à jour mon état civil ? <MIcon name="open_in_new" size={12} />
              </button>
            </div>
            <div>
              <button className="ge-btn-outline text-sm mb-4">Modifier mes adresses</button>
              <div className="mt-4">
                <p className="text-xs text-ge-on-surface-variant mb-1">Mes coordonnées de remboursement</p>
                <p className="text-sm font-medium">IBAN: CH12 3456 7890 1234 5678 9</p>
                <p className="text-sm">BCGE</p>
                <p className="text-sm">Titulaire du compte: Nicolas Legenevois</p>
                <button className="ge-btn-outline text-xs mt-2">Modifier mes coordonnées bancaires</button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
