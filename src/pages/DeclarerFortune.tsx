import { useState } from 'react';
import MIcon from '@/components/MIcon';
import DeclarationStepper, { Step } from '@/components/DeclarationStepper';
import HelpPanel from '@/components/HelpPanel';
import { useDeclaration } from '@/contexts/DeclarationContext';
import { SCENARIOS, DEFAULT_SCENARIO } from '@/scenarios';
import bankIcon from '@/assets/bank.svg';
import realEstateIcon from '@/assets/real_estate.svg';
import successionIcon from '@/assets/succession.svg';
import heritageIcon from '@/assets/heritage_v2.svg';
import jewelIcon from '@/assets/jewel.svg';
import noneIcon from '@/assets/none.svg';

interface DeclarerFortuneProps {
  onNavigate: (page: string) => void;
}

const DeclarerFortune = ({ onNavigate }: DeclarerFortuneProps) => {
  const [showHelp, setShowHelp] = useState(true);
  const { state, updateFortune, scenarioId } = useDeclaration();
  const selected = state.fortune.selections;
  const toVerify = SCENARIOS[scenarioId ?? DEFAULT_SCENARIO].fortuneToVerify;

  const steps: Step[] = [
    { id: 'info', label: 'Informations personnelles', status: state.stepStatus.info },
    { id: 'famille', label: 'Situation familiale', status: state.stepStatus.famille },
    { id: 'revenus', label: 'Déclarer les revenus', status: state.stepStatus.revenus },
    { id: 'fortune', label: 'Déclarer la fortune et les revenus liés', status: state.stepStatus.fortune },
    { id: 'deductions', label: 'Annoncer les déductions', status: state.stepStatus.deductions },
    { id: 'finaliser', label: 'Finaliser la déclaration', status: state.stepStatus.finaliser },
  ];

  const toggleSelection = (id: string) => {
    const next = selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id];
    updateFortune({ selections: next });
  };

  const cards: Array<{ id: string; label: string; icon: string; svg?: string }> = [
    { id: 'avoirs', label: "Je détiens des avoirs financiers", icon: 'account_balance', svg: bankIcon },
    { id: 'immobiliers', label: "Je suis propriétaire d'un ou plusieurs biens immobiliers", icon: 'home_work', svg: realEstateIcon },
    { id: 'succession', label: "Je suis bénéficiaire d'une succession ou d'une succession non partagée", icon: 'diversity_3', svg: successionIcon },
    { id: 'donation', label: "Je suis bénéficiaire d'une donation", icon: 'volunteer_activism', svg: heritageIcon },
    { id: 'autres-biens', label: "Je détiens d'autres biens (bijoux, or, etc.)", icon: 'diamond', svg: jewelIcon },
    { id: 'aucune', label: "Je n'ai pas de fortune (aucun des cas précédents)", icon: 'block', svg: noneIcon },
  ];

  const handleContinuer = () => {
    if (selected.includes('avoirs')) {
      onNavigate('fortune-avoirs-financiers');
    } else {
      onNavigate('declaration-welcome');
    }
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
          <DeclarationStepper currentStepId="fortune" steps={steps} onStepClick={(id) => {
            if (id === 'info') onNavigate('info-personnelles');
            if (id === 'famille') onNavigate('situation-familiale');
            if (id === 'revenus') onNavigate('declarer-revenus');
            if (id === 'deductions') onNavigate('annoncer-deductions');
            if (id === 'finaliser') onNavigate('finaliser-declaration');
          }} />
          <button className="ge-btn-outline mt-6 text-sm" onClick={() => onNavigate('declarations')}>
            Quitter
          </button>
        </div>

        <div className="flex-1 ge-card">
          <h2 className="text-2xl font-bold mb-2">Déclarer la fortune et les revenus liés</h2>
          <p className="text-sm text-ge-on-surface-variant mb-6">
            Parmi les situations suivantes, sélectionnez celles qui vous concernent :
          </p>

          <hr className="mb-6 border-ge-outline-variant" />

          <div className="grid grid-cols-3 gap-4 mb-8" style={{ pointerEvents: 'none' }}>
            {cards.map((card) => (
              <div
                key={card.id}
                className={`ge-selection-card ${selected.includes(card.id) ? 'selected' : ''}`}
                onClick={() => toggleSelection(card.id)}
              >
                {toVerify.includes(card.id) && (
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
            <button className="ge-btn-outline" onClick={() => onNavigate('declarer-revenus')}>
              <MIcon name="arrow_back" size={16} /> Retour
            </button>
            <button className="ge-btn-primary" onClick={handleContinuer}>
              Continuer <MIcon name="arrow_forward" size={16} />
            </button>
          </div>
        </div>

        {showHelp && (
          <HelpPanel title="Quels biens devez-vous déclarer.">
            <p className="mb-3">En fiscalité suisse, <strong>la fortune</strong> désigne l'ensemble des biens et avoirs qu'une personne possède.</p>
            <p className="mb-3">Les différentes catégories de cet écran reprennent tous les types de fortune connus.</p>
            <p>Tout élément de fortune doit être déclaré, même si un impôt n'est calculé que sur la part qui dépasse 87'872 CHF dans votre situation.</p>
          </HelpPanel>
        )}
      </div>
    </div>
  );
};

export default DeclarerFortune;