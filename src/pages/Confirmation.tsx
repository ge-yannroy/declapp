import { useState } from 'react';
import MIcon from '@/components/MIcon';
import DeclarationStepper, { Step } from '@/components/DeclarationStepper';
import HelpPanel from '@/components/HelpPanel';
import { useDeclaration } from '@/contexts/DeclarationContext';
import repartitionImg from '@/assets/repartition-impots.png';

interface ConfirmationProps {
  onNavigate: (page: string) => void;
}

const Confirmation = ({ onNavigate }: ConfirmationProps) => {
  const [showHelp, setShowHelp] = useState(true);
  const { state, setStepStatus } = useDeclaration();

  const steps: Step[] = [
    { id: 'info', label: 'Informations personnelles', status: state.stepStatus.info },
    { id: 'famille', label: 'Situation familiale', status: state.stepStatus.famille },
    { id: 'revenus', label: 'Déclarer les revenus', status: state.stepStatus.revenus },
    { id: 'fortune', label: 'Déclarer la fortune et les revenus liés', status: state.stepStatus.fortune },
    { id: 'deductions', label: 'Annoncer les déductions', status: state.stepStatus.deductions },
    { id: 'finaliser', label: 'Finaliser la déclaration', status: state.stepStatus.finaliser },
  ];

  const handleStepClick = (id: string) => {
    setStepStatus('finaliser', 'completed');
    if (id === 'info') onNavigate('info-personnelles');
    if (id === 'famille') onNavigate('situation-familiale');
    if (id === 'revenus') onNavigate('declarer-revenus');
    if (id === 'fortune') onNavigate('declarer-fortune');
    if (id === 'deductions') onNavigate('annoncer-deductions');
    if (id === 'finaliser') onNavigate('finaliser-declaration');
  };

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
          <DeclarationStepper currentStepId="finaliser" steps={steps} onStepClick={handleStepClick} />
          <button className="ge-btn-outline mt-6 text-sm" onClick={() => onNavigate('declarations')}>
            Quitter
          </button>
        </div>

        <div className="flex-1 ge-card">
          <p className="text-sm text-ge-on-surface-variant mb-1">Finaliser la déclaration</p>
          <h2 className="text-2xl font-bold mb-2">Confirmation</h2>
          <p className="text-sm text-ge-on-surface-variant">
            Merci Nicolas, votre déclaration a bien été transmise à l'Administration Fiscale Cantonale !
          </p>
          <p className="text-sm text-ge-on-surface-variant mt-4">Rendez-vous l'année prochaine !</p>

          <div className="border-t border-ge-outline-variant mt-6 pt-6">
            <h3 className="text-lg font-bold mb-4">A quoi sert la part de vos impôts cantonaux :</h3>
            <img
              src={repartitionImg}
              alt="Répartition des impôts cantonaux pour 100 CHF"
              className="w-full h-auto rounded-lg"
            />
            <p className="text-xs text-ge-on-surface-variant mt-3">
              Répartition sur la base des comptes 2023.
            </p>
          </div>

          <div className="flex justify-end pt-6 mt-6 border-t border-ge-outline-variant">
            <button className="ge-btn-primary" onClick={() => onNavigate('declarations')}>
              Voir l'historique de mes déclarations <MIcon name="arrow_forward" size={16} />
            </button>
          </div>
        </div>

        {showHelp && (
          <HelpPanel title="Aide contextuelle">
            <p>
              Votre déclaration a bien été transmise. Vous pouvez consulter l'historique de vos
              déclarations à tout moment depuis votre espace fiscal.
            </p>
          </HelpPanel>
        )}
      </div>
    </div>
  );
};

export default Confirmation;