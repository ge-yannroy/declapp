import { useState } from 'react';
import MIcon from '@/components/MIcon';
import HelpPanel from '@/components/HelpPanel';
import { useDeclaration } from '@/contexts/DeclarationContext';

interface FortuneBiensImmobiliersListProps {
  onNavigate: (page: string) => void;
}

const FortuneBiensImmobiliersList = ({ onNavigate }: FortuneBiensImmobiliersListProps) => {
  const [showHelp, setShowHelp] = useState(true);
  const { state, removeBienImmobilier, setEditingBienImmobilierId } = useDeclaration();
  const biens = state.biensImmobiliers;
  const hasBiens = biens.length > 0;
  const comptesHasWarning = state.comptes.some((c) => c.hasError);
  const biensHasWarning = biens.some((b) => b.hasError);

  const handleAdd = () => {
    setEditingBienImmobilierId(null);
    onNavigate('fortune-bien-immobilier-form');
  };

  const handleEdit = (id: number) => {
    setEditingBienImmobilierId(id);
    onNavigate('fortune-bien-immobilier-form');
  };

  const handleContinuer = () => {
    onNavigate('annoncer-deductions');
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
          <div className="flex flex-col">
            <button
              className={`ge-stepper-item w-full text-left ${comptesHasWarning ? '' : 'completed'}`}
              onClick={() => onNavigate('fortune-comptes-list')}
            >
              {comptesHasWarning ? (
                <div className="ge-stepper-icon warning"><MIcon name="warning" size={14} /></div>
              ) : (
                <div className="ge-stepper-icon success"><MIcon name="check" size={14} /></div>
              )}
              <span>Avoirs financiers</span>
            </button>
            <button className="ge-stepper-item active w-full text-left">
              {biensHasWarning ? (
                <div className="ge-stepper-icon warning"><MIcon name="warning" size={14} /></div>
              ) : (
                <div className="ge-stepper-icon success"><MIcon name="check" size={14} /></div>
              )}
              <span>Biens immobiliers</span>
            </button>
          </div>
          <button className="ge-btn-outline mt-6 text-sm" onClick={() => onNavigate('declarations')}>
            Quitter
          </button>
        </div>

        <div className="flex-1 ge-card">
          <p className="text-sm text-ge-on-surface-variant mb-1">Déclarer la fortune et les revenus liés</p>
          <h2 className="text-2xl font-bold mb-4">Liste des biens immobiliers</h2>
          <hr className="mb-4 border-ge-outline-variant" />

          <div className="flex justify-end mb-4">
            <button className="ge-btn-outline text-sm" onClick={handleAdd}>
              <MIcon name="add" size={16} /> Ajouter un bien immobilier
            </button>
          </div>

          <div className="overflow-x-auto mb-6">
            <table className="ge-table">
              <thead>
                <tr>
                  <th>Etat</th>
                  <th>
                    <span className="inline-flex items-center gap-1">
                      Désignation <MIcon name="arrow_drop_down" size={16} />
                    </span>
                  </th>
                  <th>Adresse</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {!hasBiens ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-ge-on-surface-variant">
                      Aucun bien immobilier saisi
                    </td>
                  </tr>
                ) : (
                  biens.map((b, idx) => {
                    const borderCls = idx > 0 ? 'border-t border-ge-outline-variant' : '';
                    return (
                      <tr key={b.id} className={b.hasError ? '!bg-ge-warning-container' : ''}>
                        <td className={borderCls}>
                          {b.hasError ? (
                            <MIcon name="warning" size={18} className="text-ge-warning" />
                          ) : (
                            <MIcon name="check_circle" size={18} className="text-ge-success" />
                          )}
                        </td>
                        <td className={borderCls}>{b.designation || '—'}</td>
                        <td className={borderCls}>{b.adresse || '—'}</td>
                        <td className={borderCls}>
                          <div className="flex items-center gap-3">
                            { /*<button onClick={() => removeBienImmobilier(b.id)} className="text-ge-on-surface-variant hover:text-destructive">
                              <MIcon name="delete" size={18} />
                            </button> */}
                            <button onClick={() => handleEdit(b.id)} className="text-ge-on-surface-variant hover:text-ge-primary">
                              <MIcon name="edit" size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-ge-outline-variant">
            <button className="ge-btn-outline" onClick={() => onNavigate('fortune-comptes-list')}>
              <MIcon name="arrow_back" size={16} /> Retour
            </button>
            <button className="ge-btn-primary" onClick={handleContinuer}>
              Continuer <MIcon name="arrow_forward" size={16} />
            </button>
          </div>
        </div>

        {showHelp && (
          <HelpPanel title="Aide contextuelle">
            <p>
              Déclarez ici vos biens immobiliers (résidence principale, biens locatifs, terrains, etc.) situés en Suisse ou à l'étranger. Ajoutez-les un par un et renseignez leur adresse complète pour l'évaluation de votre fortune immobilière.
            </p>
          </HelpPanel>
        )}
      </div>
    </div>
  );
};

export default FortuneBiensImmobiliersList;