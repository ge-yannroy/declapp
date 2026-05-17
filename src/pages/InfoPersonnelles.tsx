import { useState } from 'react';
import { toast } from 'sonner';
import MIcon from '@/components/MIcon';
import DeclarationStepper, { Step } from '@/components/DeclarationStepper';
import HelpPanel from '@/components/HelpPanel';
import { useDeclaration } from '@/contexts/DeclarationContext';

interface InfoPersonnellesProps {
  onNavigate: (page: string) => void;
}

const InfoPersonnelles = ({ onNavigate }: InfoPersonnellesProps) => {
  const [showHelp, setShowHelp] = useState(true);
  const { state, updateInfoPersonnelles, setStepStatus } = useDeclaration();
  const phone = state.infoPersonnelles.phone;
  const religion = state.infoPersonnelles.religion;
  const setPhone = (v: string) => updateInfoPersonnelles({ phone: v });
  const setReligion = (v: string) => updateInfoPersonnelles({ religion: v });
  const [invalidAttempts, setInvalidAttempts] = useState(0);
  const [religionError, setReligionError] = useState(false);

  const handleContinue = () => {
    const missing = !religion;
    setReligionError(missing);
    if (missing && invalidAttempts === 0) {
      setInvalidAttempts(1);
      toast.error('Certains champs obligatoires ne sont pas remplis', {
        description: 'Contribution religieuse volontaire',
        duration: 4000,
        closeButton: true,
      });
      return;
    }
    setInvalidAttempts(0);
    setStepStatus('info', missing ? 'warning' : 'completed');
    onNavigate('situation-familiale');
  };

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
          <DeclarationStepper currentStepId="info" steps={steps} onStepClick={(id) => {
            if (id === 'famille') onNavigate('situation-familiale');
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
          <h2 className="text-2xl font-bold mb-2">Informations personnelles</h2>
          <p className="text-sm text-ge-on-surface-variant mb-6">
            Nous allons commencer par vos informations personnelles.
          </p>

          <h3 className="text-lg font-bold mb-2">Vérifier mes informations personnelles</h3>
          <p className="text-sm text-ge-on-surface-variant mb-6">
            Vous devez vérifier que vos informations sont justes au 31 décembre 2026, sinon demander leur modification.
          </p>

          <div className="rounded-lg p-6 mb-4">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-xs text-ge-on-surface-variant">Etat civil</p>
                <p className="font-medium">Célibataire</p>
              </div>
              <div>
                <p className="text-xs text-ge-on-surface-variant">Adresse</p>
                <p className="font-medium">Rue du Tir 2</p>
                <p className="font-medium">1204 Genève</p>
              </div>
            </div>
          </div>

          <div className="bg-ge-surface-container-high rounded-lg p-6 mb-6">
            <div className="grid grid-cols-4 gap-6">
              <div>
                <p className="text-xs text-ge-on-surface-variant">Nom</p>
                <p className="font-medium">Legenevois</p>
              </div>
              <div>
                <p className="text-xs text-ge-on-surface-variant">Prénom</p>
                <p className="font-medium">Nicolas</p>
              </div>
              <div>
                <p className="text-xs text-ge-on-surface-variant">Date de naissance</p>
                <p className="font-medium">01.01.1974</p>
              </div>
              <div>
                <p className="text-xs text-ge-on-surface-variant">Dans la déclaration vous serez appelé :</p>
                <p className="font-medium flex items-center gap-2">Nicolas <MIcon name="edit" size={14} className="text-ge-primary cursor-pointer" /></p>
              </div>
            </div>
          </div>

          <div className="ge-warning-banner mb-8">
            <p className="text-sm mb-3">
              Si les informations ne sont pas correctes, vous devez le signaler à l'Office cantonal de la population et des migrations (OCPM), qui nous communiquera les modifications.
            </p>
            <button className="ge-btn-outline text-sm">
              Signaler les erreurs <MIcon name="open_in_new" size={14} />
            </button>
          </div>

          <div className="border-t border-ge-outline-variant pt-6">
            <h3 className="text-lg font-bold mb-2">Compléter les informations suivantes</h3>
            <p className="text-sm text-ge-on-surface-variant mb-6">
              Le numéro de téléphone que vous indiquerez (votre numéro ou celui d'une personne de contact) permettra à l'administration fiscale de vous contacter en cas de question.
            </p>

            <div className="mb-6 max-w-md">
              <label className="text-sm font-medium mb-2 block">Numéro de téléphone Nicolas</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="ge-input"
              />
            </div>

            <div className={`mb-8 ${religionError ? 'border border-ge-error rounded-lg p-4' : ''}`}>
              <p className="text-sm font-medium mb-4">Nicolas, souhaitez-vous verser une contribution religieuse volontaire?</p>
              {[
                { value: 'catholique-chretienne', label: "Oui, à l'Eglise Catholique Chrétienne" },
                { value: 'catholique-romaine', label: "Oui, à l'Eglise Catholique Romaine" },
                { value: 'protestante', label: "Oui, à l'Eglise Protestante" },
                { value: 'none', label: "Non, je ne souhaite pas verser de contribution religieuse volontaire" },
              ].map((option) => (
                <label
                  key={option.value}
                  className="flex items-center gap-3 mb-3 cursor-pointer"
                  onClick={() => { setReligion(option.value); setReligionError(false); }}
                >
                  <div className={`ge-radio ${religion === option.value ? 'selected' : ''}`} />
                  <span className="text-sm">{option.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-ge-outline-variant">
            <button className="ge-btn-outline" onClick={() => onNavigate('declaration-welcome')}>
              <MIcon name="arrow_back" size={16} /> Retour
            </button>
            <button className="ge-btn-primary" onClick={handleContinue}>
              Continuer <MIcon name="arrow_forward" size={16} />
            </button>
          </div>
        </div>

        {showHelp && (
          <HelpPanel title="Vérification des données personnelles.">
            <p className="mb-3">Dans la première partie de cet écran, vous retrouvez plusieurs informations personnelles que nous vous invitons à vérifier.</p>
            <p className="mb-3">Ces données proviennent de l'Office cantonal de la population et des migration (OCPM). C'est donc cet office qu'il faut avertir en cas d'erreur.</p>
            <p>Dans la deuxième partie de l'écran, vous êtes invité à compléter vos coordonnées de contact et à nous dire si vous souhaitez verser une contribution religieuse volontaire.</p>
          </HelpPanel>
        )}
      </div>
    </div>
  );
};

export default InfoPersonnelles;
