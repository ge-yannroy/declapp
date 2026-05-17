import { useState } from 'react';
import MIcon from '@/components/MIcon';
import DeclarationStepper, { Step } from '@/components/DeclarationStepper';
import HelpPanel from '@/components/HelpPanel';
import { useDeclaration } from '@/contexts/DeclarationContext';

interface DeclarationWelcomeProps {
  onNavigate: (page: string) => void;
}

const DeclarationWelcome = ({ onNavigate }: DeclarationWelcomeProps) => {
  const [showHelp, setShowHelp] = useState(true);
  const { state } = useDeclaration();

  const steps: Step[] = [
    { id: 'info', label: 'Informations personnelles', status: state.stepStatus.info },
    { id: 'famille', label: 'Situation familiale', status: state.stepStatus.famille },
    { id: 'revenus', label: 'Déclarer les revenus', status: state.stepStatus.revenus },
    { id: 'fortune', label: 'Déclarer la fortune et les revenus liés', status: state.stepStatus.fortune },
    { id: 'deductions', label: 'Annoncer les déductions', status: state.stepStatus.deductions },
    { id: 'finaliser', label: 'Finaliser la déclaration', status: state.stepStatus.finaliser },
  ];

  return (
    <div>
      <div className="sticky top-0 z-40 border-b border-ge-outline-variant bg-ge-surface px-8 py-6">
        <div className="max-w-[1700px] mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Déclaration d'impôts 2026 de Nicolas Legenevois</h1>
            <p className="text-sm text-ge-on-surface-variant mt-1">N° de contribuable : 567.74.5221</p>
          </div>
          <label className="flex items-center gap-2 cursor-pointer text-sm">
            <div
              className={`w-12 h-6 rounded-full transition-colors relative ${showHelp ? 'bg-ge-primary' : 'bg-ge-outline'}`}
              onClick={() => setShowHelp(!showHelp)}
            >
              <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${showHelp ? 'translate-x-6' : 'translate-x-0.5'}`} />
            </div>
            Masquer l'aide
          </label>
        </div>
      </div>

      <div className="max-w-[1700px] mx-auto p-8 flex gap-8">
        <div className="w-[220px] flex-shrink-0">
          <DeclarationStepper steps={steps} onStepClick={(id) => {
            if (id === 'info') onNavigate('info-personnelles');
            if (id === 'famille') onNavigate('situation-familiale');
            if (id === 'revenus') onNavigate('declarer-revenus');
            if (id === 'fortune') onNavigate('declarer-fortune');
          }} />
          <button className="ge-btn-outline mt-6 text-sm" onClick={() => onNavigate('declarations')}>
            Quitter
          </button>
        </div>

        <div className="flex-1 ge-card">
          <h2 className="text-2xl font-bold mb-4">
            Bienvenue dans votre déclaration d'impôt pour la période fiscale 2026
          </h2>
          <div className="ge-warning-banner flex items-start gap-3 mb-6">
            <MIcon name="warning" size={20} className="text-ge-warning flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">Déclaration pré-remplie</p>
              <p className="text-sm text-ge-on-surface-variant mt-1">
                Votre déclaration d'impôt a été préremplie sur la base des données de l'année précédente. Veuillez vérifier et compléter les différentes sections.
              </p>
            </div>
          </div>
          <p className="text-ge-on-surface-variant mb-6">
            Cliquez sur "Commencer" quand vous êtes prêt.
          </p>

          <div className="flex justify-end">
            <button className="ge-btn-primary" onClick={() => onNavigate('info-personnelles')}>
              Commencer <MIcon name="arrow_forward" size={16} />
            </button>
          </div>
        </div>

        {showHelp && (
          <HelpPanel title="Provenance des données pré-remplies.">
            <p className="mb-3">Nous avons importé les données que vous avez saisies dans votre déclaration de l'année précédente.</p>
            <p className="mb-3">Ces informations ont été complétées, dans certaines sections, par les données issues du traitement de votre taxation.</p>
            <p>Ceci dans le but de vous aider à vous assurer que les données que vous allez saisir sont les plus correctes et complètes possible.</p>
          </HelpPanel>
        )}
      </div>
    </div>
  );
};

export default DeclarationWelcome;
