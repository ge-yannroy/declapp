import { useEffect, useState } from 'react';
import MIcon from '@/components/MIcon';
import DeclarationStepper, { Step } from '@/components/DeclarationStepper';
import HelpPanel from '@/components/HelpPanel';
import { useDeclaration } from '@/contexts/DeclarationContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface FinaliserDeclarationProps {
  onNavigate: (page: string) => void;
}

const FinaliserDeclaration = ({ onNavigate }: FinaliserDeclarationProps) => {
  const [showHelp, setShowHelp] = useState(true);
  const [showAnalyseDialog, setShowAnalyseDialog] = useState(false);
  const { state, setStepStatus, markYearTransmitted } = useDeclaration();

  // Met à jour l'état du step "deductions" en fonction des frais de santé saisis
  useEffect(() => {
    const hasWarning = state.fraisSante.some((f) => f.hasError);
    setStepStatus('deductions', hasWarning ? 'warning' : 'completed');
    const others = ['info', 'famille', 'revenus', 'fortune', 'deductions'] as const;
    const allCompleted = others.every((id) => {
      if (id === 'deductions') return !hasWarning;
      return state.stepStatus[id] === 'completed';
    });
    setStepStatus('finaliser', allCompleted ? 'completed' : 'active');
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

  const warningSteps = steps.filter((s) => s.status === 'warning');
  const hasWarnings = warningSteps.length > 0;

  const handleStepClick = (id: string) => {
    // On quitte l'étape de finalisation : la garder cliquable (completed) sans rester "active"
    setStepStatus('finaliser', 'completed');
    if (id === 'info') onNavigate('info-personnelles');
    if (id === 'famille') onNavigate('situation-familiale');
    if (id === 'revenus') onNavigate('declarer-revenus');
    if (id === 'fortune') onNavigate('declarer-fortune');
    if (id === 'deductions') onNavigate('annoncer-deductions');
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
          <h2 className="text-2xl font-bold mb-2">Vérifier la déclaration</h2>
          <p className="text-sm text-ge-on-surface-variant mb-6">Veuillez vérifier les informations ci-dessous</p>

          <div className="rounded-2xl bg-ge-surface-container-high p-8 min-h-[420px]">
            <h3 className="text-xl font-bold">A venir</h3>
          </div>

          <div className="flex justify-end gap-3 pt-6 mt-6 border-t border-ge-outline-variant">
            <button className="ge-btn-outline" onClick={() => onNavigate('deductions-frais-sante-list')}>
              <MIcon name="arrow_back" size={16} /> Retour
            </button>
            <button
              className="ge-btn-primary"
              onClick={() => setShowAnalyseDialog(true)}
            >
              Analyser la déclaration <MIcon name="arrow_forward" size={16} />
            </button>
          </div>
        </div>

        {showHelp && (
          <HelpPanel title="Aide contextuelle">
            <p>
              Cette dernière étape vous permet de vérifier l'ensemble des informations
              saisies avant l'envoi de votre déclaration.
            </p>
          </HelpPanel>
        )}
      </div>

      <Dialog open={showAnalyseDialog} onOpenChange={setShowAnalyseDialog}>
        <DialogContent className="rounded-2xl bg-ge-surface-container-high border-0 max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-ge-on-surface">
              {hasWarnings ? (
                <>
                  <MIcon name="error" size={22} className="text-ge-warning" />
                  Nous avons relevé des incohérences
                </>
              ) : (
                <>
                  <MIcon name="check_circle" size={22} className="text-ge-success" />
                  Nous n'avons relevé aucune incohérence
                </>
              )}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {hasWarnings ? (
              <>
                <p className="text-sm text-ge-on-surface-variant">
                  Veuillez repasser sur les étapes suivantes en état d'alerte :
                </p>
                <ul className="space-y-1.5">
                  {warningSteps.map((s) => (
                    <li
                      key={s.id}
                      className="flex items-center gap-2 text-sm text-ge-on-surface cursor-pointer hover:text-ge-primary"
                      onClick={() => {
                        setShowAnalyseDialog(false);
                        handleStepClick(s.id);
                      }}
                    >
                      <MIcon name="warning" size={18} className="text-ge-warning" />
                      <span className="underline underline-offset-2">{s.label}</span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="text-sm text-ge-on-surface-variant">
                Vous pouvez maintenant accéder à l'impôt estimé.
              </p>
            )}
          </div>
          <div className="flex items-center justify-between pt-4">
            <button className="ge-btn-outline" onClick={() => setShowAnalyseDialog(false)}>
              <MIcon name="arrow_back" size={16} /> Retour
            </button>
            {!hasWarnings && (
              <button
                className="ge-btn-primary"
                onClick={() => {
                  setShowAnalyseDialog(false);
                  setStepStatus('finaliser', 'completed');
                  onNavigate('voir-impot-estime');
                }}
              >
                Continuer <MIcon name="arrow_forward" size={16} />
              </button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FinaliserDeclaration;