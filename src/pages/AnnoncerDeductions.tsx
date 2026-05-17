import { useEffect, useState } from 'react';
import MIcon from '@/components/MIcon';
import DeclarationStepper, { Step } from '@/components/DeclarationStepper';
import HelpPanel from '@/components/HelpPanel';
import { useDeclaration } from '@/contexts/DeclarationContext';
import prevoyanceIcon from '@/assets/prevoyance.svg';
import careIcon from '@/assets/care.svg';
import trainingIcon from '@/assets/training.svg';
import moneyGainIcon from '@/assets/money_gain.svg';
import debtIcon from '@/assets/debt.svg';
import donationIcon from '@/assets/donation.svg';
import politicalIcon from '@/assets/political.svg';
import deductionIcon from '@/assets/deduction.svg';
import noneIcon from '@/assets/none.svg';

interface AnnoncerDeductionsProps {
  onNavigate: (page: string) => void;
}

const AnnoncerDeductions = ({ onNavigate }: AnnoncerDeductionsProps) => {
  const [showHelp, setShowHelp] = useState(true);
  const { state, setStepStatus } = useDeclaration();
  const [selected, setSelected] = useState<string[]>(['frais-sante']);

  // Met à jour l'état du step "fortune" en fonction des comptes lorsqu'on arrive ici
  useEffect(() => {
    const hasWarning = state.comptes.some((c) => c.hasError);
    setStepStatus('fortune', hasWarning ? 'warning' : 'completed');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const steps: Step[] = [
    { id: 'info', label: 'Informations personnelles', status: state.stepStatus.info },
    { id: 'famille', label: 'Situation familiale', status: state.stepStatus.famille },
    { id: 'revenus', label: 'Déclarer les revenus', status: state.stepStatus.revenus },
    { id: 'fortune', label: 'Déclarer la fortune et les revenus liés', status: state.stepStatus.fortune },
    { id: 'deductions', label: 'Annoncer les déductions', status: state.stepStatus.deductions },
    { id: 'finaliser', label: 'Finaliser la déclaration', status: state.stepStatus.finaliser },
  ];

  const cards = [
    { id: 'prevoyance', label: "J'ai versé des cotisations de prévoyance", icon: 'umbrella', svg: prevoyanceIcon },
    { id: 'frais-sante', label: "J'ai eu des frais de santé", icon: 'health_and_safety', badge: true, svg: careIcon },
    { id: 'formation', label: "J'ai engagé des frais de formation", icon: 'co_present', svg: trainingIcon },
    { id: 'entretien', label: "J'ai versé des contributions d'entretien", icon: 'payments', svg: moneyGainIcon },
    { id: 'interets', label: "J'ai payé des intérêts de dettes", icon: 'request_quote', svg: debtIcon },
    { id: 'dons', label: "J'ai fait des dons", icon: 'volunteer_activism', svg: donationIcon },
    { id: 'parti', label: "J'ai soutenu un parti politique", icon: 'flag', svg: politicalIcon },
    { id: 'autres', label: "J'ai d'autres déductions à annoncer", icon: 'savings', svg: deductionIcon },
    { id: 'aucune', label: "Je n'ai aucune déduction à déclarer", icon: 'block', svg: noneIcon },
  ];

  const toggle = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]));
  };

  const handleStepClick = (id: string) => {
    if (id === 'info') onNavigate('info-personnelles');
    if (id === 'famille') onNavigate('situation-familiale');
    if (id === 'revenus') onNavigate('declarer-revenus');
    if (id === 'fortune') onNavigate('declarer-fortune');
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
          <DeclarationStepper currentStepId="deductions" steps={steps} onStepClick={handleStepClick} />
          <button className="ge-btn-outline mt-6 text-sm" onClick={() => onNavigate('declarations')}>
            Quitter
          </button>
        </div>

        <div className="flex-1 ge-card">
          <h2 className="text-2xl font-bold mb-2">Annoncer les déductions</h2>
          <p className="text-sm text-ge-on-surface-variant mb-6">
            Êtes-vous concerné par les situations suivantes ? Si oui, veuillez cocher la ou les bonnes réponses.
          </p>

          <hr className="mb-6 border-ge-outline-variant" />

          <div className="grid grid-cols-3 gap-4 mb-8" style={{ pointerEvents: 'none' }}>
            {cards.map((card) => (
              <div
                key={card.id}
                className={`ge-selection-card ${selected.includes(card.id) ? 'selected' : ''}`}
                onClick={() => toggle(card.id)}
              >
                {card.badge && (
                  <div className="absolute top-3 right-3">
                    <span className="ge-badge-warning text-xs"><MIcon name="warning" size={12} /> À vérifier</span>
                  </div>
                )}
                {card.svg ? (
                  <img
                    src={card.svg}
                    alt=""
                    style={{ maxWidth: '80px', height: 'auto', width: '100%' }}
                  />
                ) : (
                  <MIcon name={card.icon} size={36} className="text-ge-primary" />
                )}
                <div className="flex items-center gap-2">
                  <div className={`ge-checkbox ${selected.includes(card.id) ? 'checked' : ''}`}>
                    {selected.includes(card.id) && <MIcon name="check" size={14} />}
                  </div>
                  <span className="text-sm text-left">{card.label}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-ge-outline-variant">
            <button className="ge-btn-outline" onClick={() => onNavigate('fortune-comptes-list')}>
              <MIcon name="arrow_back" size={16} /> Retour
            </button>
            <button className="ge-btn-primary" onClick={() => onNavigate('deductions-frais-sante-list')}>
              Continuer <MIcon name="arrow_forward" size={16} />
            </button>
          </div>
        </div>

        {showHelp && (
          <HelpPanel title="Aide contextuelle">
            <p>
              Sélectionnez l'ensemble des situations qui vous concernent afin de déclarer vos déductions.
              Chaque situation cochée ouvrira un formulaire dédié à l'étape suivante.
            </p>
          </HelpPanel>
        )}
      </div>
    </div>
  );
};

export default AnnoncerDeductions;
