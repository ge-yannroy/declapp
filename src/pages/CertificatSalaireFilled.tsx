import { useState } from 'react';
import MIcon from '@/components/MIcon';
import HelpPanel from '@/components/HelpPanel';
import { useDeclaration } from '@/contexts/DeclarationContext';

interface CertificatSalaireFilledProps {
  onNavigate: (page: string) => void;
}

const CertificatSalaireFilled = ({ onNavigate }: CertificatSalaireFilledProps) => {
  const [showHelp, setShowHelp] = useState(true);
  const { state, removeCertificat, setEditingCertificatId, setStepStatus } = useDeclaration();
  const certificats = state.certificats;

  const handleEdit = (id: number) => {
    setEditingCertificatId(id);
    onNavigate('certificat-salaire-form');
  };

  const handleAdd = () => {
    setEditingCertificatId(null);
    onNavigate('certificat-salaire-form');
  };

  const certificatsStatus: 'completed' | 'warning' =
    certificats.length > 0 && certificats.every((c) => !c.hasError)
      ? 'completed'
      : 'warning';

  const handleContinuer = () => {
    setStepStatus('revenus', certificatsStatus);
    onNavigate('declarer-fortune');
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
            onClick={() => onNavigate('declarer-revenus')}
          >
            <MIcon name="arrow_back" size={16} /> Voir les étapes principales
          </button>
          <h3 className="text-lg font-bold mb-4">Déclarer les revenus</h3>
          <div className="flex flex-col gap-1">
            <button className="ge-stepper-item active w-full text-left">
              {certificatsStatus === 'completed' ? (
                <div className="ge-stepper-icon success"><MIcon name="check" size={14} /></div>
              ) : (
                <div className="ge-stepper-icon warning"><MIcon name="warning" size={14} /></div>
              )}
              <span>Certificat de salaire</span>
            </button>
          </div>
          <button className="ge-btn-outline mt-6 text-sm" onClick={() => onNavigate('declarations')}>
            Quitter
          </button>
        </div>

        <div className="flex-1 ge-card">
          <p className="text-sm text-ge-on-surface-variant mb-1">Déclarer les revenus</p>
          <h2 className="text-2xl font-bold mb-4">Liste des certificats de salaire</h2>
          <hr className="mb-4 border-ge-outline-variant" />

          <div className="flex justify-end mb-4">
            <button className="ge-btn-outline text-sm" onClick={handleAdd}>
              <MIcon name="add" size={16} /> Ajouter un certificat de salaire
            </button>
          </div>

          {certificats.length === 0 ? (
            <p className="text-sm text-ge-on-surface-variant mb-8">Aucun certificat de salaire saisi</p>
          ) : (
          <div className="space-y-4 mb-8">
            {certificats.map((cert) => (
              <div key={cert.id} className="rounded-lg p-5 bg-ge-surface-container-high">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <h4 className="font-bold text-lg">Certificat de salaire #{cert.id}</h4>
                    {cert.hasError ? (
                      <span className="inline-flex items-center gap-1 bg-ge-warning-container text-ge-on-surface-variant rounded-full px-3 py-1 text-[13px] font-medium">
                        <MIcon name="warning" size={14} /> À vérifier
                      </span>
                    ) : (
                      <span className="ge-badge-success"><MIcon name="check" size={14} /> Terminé</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <button className="ge-btn-outline text-xs" onClick={() => removeCertificat(cert.id)}>
                      <MIcon name="delete" size={14} /> Supprimer
                    </button>
                    <button className="ge-btn-outline text-xs" onClick={() => handleEdit(cert.id)}>
                      <MIcon name="edit" size={14} /> Editer
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-5 gap-4 text-sm">
                  <div>
                    <span className="text-xs text-ge-on-surface-variant">Employeur</span>
                    <p className="font-medium">{cert.employeur}</p>
                  </div>
                  <div>
                    <span className="text-xs text-ge-on-surface-variant">Année</span>
                    <p className="font-medium">{cert.annee}</p>
                  </div>
                  <div>
                    <span className="text-xs text-ge-on-surface-variant">Du</span>
                    <p className="font-medium">{cert.du}</p>
                  </div>
                  <div>
                    <span className="text-xs text-ge-on-surface-variant">Au</span>
                    <p className="font-medium">{cert.au}</p>
                  </div>
                  <div>
                    <span className="text-xs text-ge-on-surface-variant">Salaire net</span>
                    <p className="font-medium">{cert.salaireNet}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          )}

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
          <HelpPanel title="Certificat de salaire.">
            <p className="mb-3">Vous allez pouvoir saisir les informations qui figurent sur le document "Certificat de salaire" que votre employeur vous a transmis et qui contient toutes les prestations qui vous ont été versées durant l'année fiscale.</p>
            <p>Chaque document que vous avez reçu doit être saisi une fois.</p>
          </HelpPanel>
        )}
      </div>
    </div>
  );
};

export default CertificatSalaireFilled;
