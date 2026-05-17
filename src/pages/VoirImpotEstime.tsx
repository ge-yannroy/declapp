import { useState } from 'react';
import MIcon from '@/components/MIcon';
import DeclarationStepper, { Step } from '@/components/DeclarationStepper';
import HelpPanel from '@/components/HelpPanel';
import { useDeclaration } from '@/contexts/DeclarationContext';

interface VoirImpotEstimeProps {
  onNavigate: (page: string) => void;
}

const VoirImpotEstime = ({ onNavigate }: VoirImpotEstimeProps) => {
  const [showHelp, setShowHelp] = useState(true);
  const { state, setStepStatus, markYearTransmitted } = useDeclaration();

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
          <h2 className="text-2xl font-bold mb-2">Voir l'impôt estimé</h2>
          <p className="text-sm text-ge-on-surface-variant mb-8">
            Nicolas, compte tenu des éléments déclarés, le montant estimé de votre impôt est de :
          </p>

          <div className="max-w-md mx-auto py-6">
            <div className="grid grid-cols-[auto_auto_1fr] items-baseline gap-x-6 gap-y-3 text-2xl font-bold text-ge-on-surface">
              <span></span>
              <span className="justify-self-end">ICC</span>
              <span className="justify-self-end">31'354.50 CHF</span>

              <span className="justify-self-start">+</span>
              <span className="justify-self-end">IFD</span>
              <span className="justify-self-end">8'214.40 CHF</span>
            </div>
            <div className="border-t border-ge-outline-variant mt-4 pt-4">
              <div className="grid grid-cols-[auto_1fr] items-baseline gap-x-6 text-2xl font-bold text-ge-on-surface">
                <span className="justify-self-end">Total</span>
                <span className="justify-self-end">39'568.90 CHF</span>
              </div>
            </div>
          </div>

          <div className="border-t border-ge-outline-variant mt-8 pt-6">
            <h3 className="text-lg font-bold mb-3">Vous avez presque fini !</h3>
            <p className="text-sm text-ge-on-surface-variant">
              Une fois que vous aurez transmis la déclaration, elle sera considérée comme
              définitive et ne sera plus modifiable. Elle s'affichera dans votre espace fiscal en
              mode lecture.
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-6 mt-6 border-t border-ge-outline-variant">
            <button className="ge-btn-outline" onClick={() => onNavigate('finaliser-declaration')}>
              <MIcon name="arrow_back" size={16} /> Retour
            </button>
            <button
              className="ge-btn-primary"
              onClick={() => {
                setStepStatus('finaliser', 'completed');
                markYearTransmitted(2026);
                onNavigate('confirmation');
              }}
            >
              Transmettre <MIcon name="arrow_forward" size={16} />
            </button>
          </div>
        </div>

        {showHelp && (
          <HelpPanel title="Aide contextuelle">
            <p>
              Voici l'estimation de votre impôt sur la base des informations déclarées.
              Vérifiez le montant avant de transmettre votre déclaration.
            </p>
          </HelpPanel>
        )}
      </div>
    </div>
  );
};

export default VoirImpotEstime;
