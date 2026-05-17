import { useState } from 'react';
import MIcon from '@/components/MIcon';
import DeclarationStepper, { Step } from '@/components/DeclarationStepper';
import HelpPanel from '@/components/HelpPanel';
import { useDeclaration } from '@/contexts/DeclarationContext';
import childIcon from '@/assets/child.svg';
import peopleIcon from '@/assets/people.svg';
import noneIcon from '@/assets/none.svg';

interface SituationFamilialeProps {
  onNavigate: (page: string) => void;
}

const SituationFamiliale = ({ onNavigate }: SituationFamilialeProps) => {
  const [showHelp, setShowHelp] = useState(true);
  const { state, updateSituationFamiliale, setStepStatus } = useDeclaration();
  const selected = state.situationFamiliale.selections;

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
    updateSituationFamiliale({ selections: next });
  };

  const cards = [
    { id: 'enfants', label: "J'ai un ou plusieurs enfants à charge", icon: '👶', svg: childIcon },
    { id: 'autres', label: "J'ai une ou plusieurs autres personnes à charge", icon: '👨‍👩‍👦', svg: peopleIcon },
    { id: 'personne', label: "Je n'ai personne à charge", icon: '🚫', badge: true, svg: noneIcon },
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
          <DeclarationStepper currentStepId="famille" steps={steps} onStepClick={(id) => {
            if (id === 'info') onNavigate('info-personnelles');
            if (id === 'revenus') onNavigate('declarer-revenus');
            if (id === 'fortune') onNavigate('declarer-fortune');
            if (id === 'deductions') onNavigate('annoncer-deductions');
            if (id === 'finaliser') onNavigate('finaliser-declaration');
          }} />
          <button className="ge-btn-outline mt-6 text-sm" onClick={() => onNavigate('declarations')}>
            Quitter
          </button>
        </div>

        <div className="flex-1 ge-card">
          <h2 className="text-2xl font-bold mb-2">Situation familiale</h2>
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
                {card.badge && (
                  <div className="absolute top-3 right-3">
                    <span className="ge-badge-warning text-xs"><MIcon name="warning" size={12} /> À vérifier</span>
                  </div>
                )}
                {(card as { svg?: string }).svg ? (
                  <img
                    src={(card as { svg?: string }).svg}
                    alt=""
                    style={{ maxWidth: '80px', height: 'auto', width: '100%' }}
                  />
                ) : (
                  <div className="text-4xl mb-2">{card.icon}</div>
                )}
                <div className="flex items-center gap-2">
                  <div className={`ge-checkbox ${selected.includes(card.id) ? 'checked' : ''}`}>
                    {selected.includes(card.id) && <MIcon name="check" size={14} />}
                  </div>
                  <span className="text-sm">{card.label}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-ge-outline-variant">
            <button className="ge-btn-outline" onClick={() => onNavigate('info-personnelles')}>
              <MIcon name="arrow_back" size={16} /> Retour
            </button>
            <button className="ge-btn-primary" onClick={() => { setStepStatus('famille', 'completed'); onNavigate('declarer-revenus'); }}>
              Continuer <MIcon name="arrow_forward" size={16} />
            </button>
          </div>
        </div>

        {showHelp && (
          <HelpPanel title="Situation familiale.">
            <p className="mb-3">Afin de pouvoir déterminer le barème et les charges de famille desquels vous pouvez bénéficier, nous devons en savoir plus sur votre situation familiale :</p>
            <ul className="list-disc pl-4 space-y-2">
              <li>est-ce que vous avez un ou plusieurs enfants pour lesquels vous contribuez à l'entretien?</li>
              <li>est-ce que vous aidez financièrement un membre de votre famille ou une tierce personne?</li>
            </ul>
          </HelpPanel>
        )}
      </div>
    </div>
  );
};

export default SituationFamiliale;
