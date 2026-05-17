import { useState } from 'react';
import MIcon from '@/components/MIcon';
import HelpPanel from '@/components/HelpPanel';
import { useDeclaration } from '@/contexts/DeclarationContext';

interface DeductionsFraisSanteListProps {
  onNavigate: (page: string) => void;
}

const DeductionsFraisSanteList = ({ onNavigate }: DeductionsFraisSanteListProps) => {
  const [showHelp, setShowHelp] = useState(true);
  const { state, removeFraisSante, setEditingFraisSanteId } = useDeclaration();
  const frais = state.fraisSante;
  const hasWarning = frais.some((f) => f.hasError);

  const handleAdd = () => {
    setEditingFraisSanteId(null);
    onNavigate('deductions-frais-sante-form');
  };

  const handleEdit = (id: number) => {
    setEditingFraisSanteId(id);
    onNavigate('deductions-frais-sante-form');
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
            onClick={() => onNavigate('annoncer-deductions')}
          >
            <MIcon name="arrow_back" size={16} /> Voir les étapes principales
          </button>
          <h3 className="text-lg font-bold mb-4">Annoncer les déductions</h3>
          <div className="flex flex-col">
            <button className={`ge-stepper-item active w-full text-left ${hasWarning ? '' : 'completed'}`}>
              {hasWarning ? (
                <div className="ge-stepper-icon warning"><MIcon name="warning" size={14} /></div>
              ) : (
                <div className="ge-stepper-icon success"><MIcon name="check" size={14} /></div>
              )}
              <span>Frais de santé</span>
            </button>
          </div>
          <button className="ge-btn-outline mt-6 text-sm" onClick={() => onNavigate('declarations')}>
            Quitter
          </button>
        </div>

        <div className="flex-1 ge-card">
          <p className="text-sm text-ge-on-surface-variant mb-1">Annoncer les déductions</p>
          <h2 className="text-2xl font-bold mb-4">Liste des frais de santé</h2>
          <hr className="mb-4 border-ge-outline-variant" />

          <div className="flex justify-end mb-4">
            <button className="ge-btn-outline text-sm" onClick={handleAdd}>
              <MIcon name="add" size={16} /> Ajouter des frais de santé
            </button>
          </div>

          <div className="overflow-x-auto mb-4">
            <table className="ge-table">
              <thead>
                <tr>
                  <th>Etat</th>
                  <th>
                    <span className="inline-flex items-center gap-1">
                      Type de frais de santé <MIcon name="arrow_drop_down" size={16} />
                    </span>
                  </th>
                  <th>
                    <span className="inline-flex items-center gap-1">
                      Concerne <MIcon name="arrow_drop_down" size={16} />
                    </span>
                  </th>
                  <th>Montant saisi</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {frais.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-ge-on-surface-variant">
                      Aucun frais de santé saisi
                    </td>
                  </tr>
                ) : frais.map((f) => (
                  <tr key={f.id} className={f.hasError ? '!bg-ge-warning-container' : ''}>
                    <td>
                      {f.hasError ? (
                        <MIcon name="warning" size={18} className="text-ge-warning" />
                      ) : (
                        <MIcon name="check_circle" size={18} className="text-ge-success" />
                      )}
                    </td>
                    <td>{f.type}</td>
                    <td>{f.concerne}</td>
                    <td>{f.montant || '-'}</td>
                    <td>
                      <div className="flex items-center gap-3">
                        <button onClick={() => removeFraisSante(f.id)} className="text-ge-on-surface-variant hover:text-destructive">
                          <MIcon name="delete" size={18} />
                        </button>
                        <button onClick={() => handleEdit(f.id)} className="text-ge-on-surface-variant hover:text-ge-primary">
                          <MIcon name="edit" size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {frais.length > 0 && (
                  <tr>
                    <td>
                      <MIcon name="check_circle" size={18} className="text-ge-success" />
                    </td>
                    <td>Perte de gain maladie / IJM</td>
                    <td>Nicolas</td>
                    <td>125</td>
                    <td></td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <p className="text-sm font-medium mb-6">
            Les montants admis selon votre situation seront visibles dans le récapitulatif final.
          </p>

          <div className="flex justify-end gap-3 pt-4 border-t border-ge-outline-variant">
            <button className="ge-btn-outline" onClick={() => onNavigate('annoncer-deductions')}>
              <MIcon name="arrow_back" size={16} /> Retour
            </button>
            <button className="ge-btn-primary" onClick={() => onNavigate('finaliser-declaration')}>
              Continuer <MIcon name="arrow_forward" size={16} />
            </button>
          </div>
        </div>

        {showHelp && (
          <HelpPanel title="Aide contextuelle">
            <p>
              Ajoutez ici l'ensemble de vos frais de santé déductibles. Pour chaque entrée,
              précisez le type de frais, la personne concernée et le montant.
            </p>
          </HelpPanel>
        )}
      </div>
    </div>
  );
};

export default DeductionsFraisSanteList;
