import { useState } from 'react';
import MIcon from '@/components/MIcon';
import HelpPanel from '@/components/HelpPanel';
import { useDeclaration } from '@/contexts/DeclarationContext';

interface FortuneAvoirsFinanciersProps {
  onNavigate: (page: string) => void;
}

const FortuneAvoirsFinanciers = ({ onNavigate }: FortuneAvoirsFinanciersProps) => {
  const [showHelp, setShowHelp] = useState(true);
  const { state, updateFortune, scenarioId } = useDeclaration();
  const selected = state.fortune.avoirsFinanciers;
  const hasBiensImmobiliers = scenarioId === 'avoirs-immobilier';
  const biensHasWarning = state.biensImmobiliers.some((b) => b.hasError);

  const options = [
    { id: 'comptes-non-inclus', label: "Je détiens des comptes bancaires non inclus dans les relevés", warning: true },
    { id: 'releves-fiscaux', label: "Je détiens des relevés fiscaux ou relevés de portefeuille" },
    { id: 'titres-non-inclus', label: "Je détiens des titres non inclus dans les relevés" },
    { id: 'creances', label: "Je détiens une ou des créances" },
    { id: 'crypto', label: "Je détiens des crypto-actifs non inclus dans les relevés/relevés de portefeuille" },
    { id: 'plan-collaborateur', label: "Je détiens un plan de participation de collaborateur" },
    { id: 'gain-jeu', label: "J'ai eu un gain de jeu d'argent" },
  ];

  const toggle = (id: string) => {
    const next = selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id];
    updateFortune({ avoirsFinanciers: next });
  };

  const handleContinuer = () => {
    onNavigate('fortune-comptes-list');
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
          <button
            className="flex items-center gap-2 text-ge-primary text-sm mb-6 hover:underline"
            onClick={() => onNavigate('declarer-fortune')}
          >
            <MIcon name="arrow_back" size={16} /> Voir les étapes principales
          </button>
          <h3 className="text-lg font-bold mb-4">Déclarer la fortune et les revenus liés</h3>
          <div className="flex flex-col gap-1">
            <button className="ge-stepper-item active w-full text-left">
              <div className="ge-stepper-icon warning"><MIcon name="warning" size={14} /></div>
              <span>Avoirs financiers</span>
            </button>
            {hasBiensImmobiliers && (
              <button
                className="ge-stepper-item w-full text-left"
                onClick={() => onNavigate('fortune-biens-immobiliers-list')}
              >
                {biensHasWarning ? (
                  <div className="ge-stepper-icon warning"><MIcon name="warning" size={14} /></div>
                ) : (
                  <div className="ge-stepper-icon success"><MIcon name="check" size={14} /></div>
                )}
                <span>Biens immobiliers</span>
              </button>
            )}
          </div>
          <button className="ge-btn-outline mt-6 text-sm" onClick={() => onNavigate('declarations')}>
            Quitter
          </button>
        </div>

        <div className="flex-1 ge-card">
          <p className="text-sm text-ge-on-surface-variant mb-1">Déclarer la fortune et les revenus liés</p>
          <h2 className="text-2xl font-bold mb-2">Avoirs financiers</h2>
          <p className="text-sm text-ge-on-surface-variant mb-6">
            Parmi les situations suivantes, sélectionnez celles qui vous concernent :
          </p>

          <hr className="mb-6 border-ge-outline-variant" />

          <div className="space-y-3 mb-8">
            {options.map((opt) => {
              const isChecked = selected.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => toggle(opt.id)}
                  className={`w-full flex items-center justify-between gap-3 px-4 py-4 rounded-lg border text-left transition-colors bg-ge-surface-container-high ${
                    isChecked
                      ? 'border-ge-primary'
                      : 'border-ge-outline-variant hover:brightness-95'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {opt.warning && (
                      <MIcon name="warning" size={18} className="text-ge-warning flex-shrink-0" />
                    )}
                    <span className="text-sm">{opt.label}</span>
                  </div>
                  <div className={`ge-checkbox ${isChecked ? 'checked' : ''}`}>
                    {isChecked && <MIcon name="check" size={14} />}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-ge-outline-variant">
            <button className="ge-btn-outline" onClick={() => onNavigate('declarer-fortune')}>
              <MIcon name="arrow_back" size={16} /> Retour
            </button>
            <button className="ge-btn-primary" onClick={handleContinuer}>
              Continuer <MIcon name="arrow_forward" size={16} />
            </button>
          </div>
        </div>

        {showHelp && (
          <HelpPanel title="Aide contextuelle">
            <p>Veuillez sélectionner le ou les types d'avoir financier que vous possédez dans la liste.</p>
          </HelpPanel>
        )}
      </div>
    </div>
  );
};

export default FortuneAvoirsFinanciers;