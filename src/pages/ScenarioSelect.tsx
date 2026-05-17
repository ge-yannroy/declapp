import MIcon from '@/components/MIcon';
import { useDeclaration } from '@/contexts/DeclarationContext';
import { SCENARIOS, ScenarioId } from '@/scenarios';

interface ScenarioSelectProps {
  onNavigate: (page: string) => void;
}

const ScenarioSelect = ({ onNavigate }: ScenarioSelectProps) => {
  const { setScenario } = useDeclaration();

  const start = (id: ScenarioId) => {
    setScenario(id);
    onNavigate('dashboard');
  };

  const ids = Object.keys(SCENARIOS) as ScenarioId[];

  return (
    <div className="max-w-[1100px] mx-auto p-8">
      <div className="mb-8">
        <p className="text-sm text-ge-on-surface-variant uppercase tracking-wide">Prototype — Tests utilisateurs</p>
        <h1 className="text-3xl font-bold mt-2">Choisir un scénario</h1>
        <p className="text-sm text-ge-on-surface-variant mt-2 max-w-2xl">
          Sélectionnez le parcours à présenter au participant. Le choix conditionne les éléments
          pré-cochés sur l'écran « Déclarer la fortune et les revenus liés ».
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {ids.map((id) => {
          const scenario = SCENARIOS[id];
          return (
            <div
              key={id}
              className="ge-card flex flex-col gap-4 cursor-pointer hover:brightness-95 transition"
              onClick={() => start(id)}
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-ge-primary-container flex items-center justify-center">
                  <MIcon name={id === 'avoirs' ? 'account_balance' : 'home_work'} size={24} className="text-ge-primary" />
                </div>
                <h2 className="text-xl font-bold">{scenario.label}</h2>
              </div>
              <p className="text-sm text-ge-on-surface-variant flex-1">{scenario.description}</p>
              <div>
                <button
                  className="ge-btn-outline"
                  onClick={(e) => {
                    e.stopPropagation();
                    start(id);
                  }}
                >
                  Démarrer ce scénario <MIcon name="arrow_forward" size={16} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ScenarioSelect;