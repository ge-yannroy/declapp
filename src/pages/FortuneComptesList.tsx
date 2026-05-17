import { useState } from 'react';
import MIcon from '@/components/MIcon';
import HelpPanel from '@/components/HelpPanel';
import { useDeclaration } from '@/contexts/DeclarationContext';

interface FortuneComptesListProps {
  onNavigate: (page: string) => void;
}

const FortuneComptesList = ({ onNavigate }: FortuneComptesListProps) => {
  const [showHelp, setShowHelp] = useState(true);
  const { state, removeCompte, setEditingCompteId, scenarioId } = useDeclaration();
  const comptes = state.comptes;
  const hasComptes = comptes.length > 0;
  const comptesHasWarning = comptes.some((c) => c.hasError);
  const hasBiensImmobiliers = scenarioId === 'avoirs-immobilier';
  const biensHasWarning = state.biensImmobiliers.some((b) => b.hasError);

  const parseNumber = (v?: string) => {
    if (!v) return 0;
    const n = parseFloat(String(v).replace(/['\s]/g, '').replace(',', '.'));
    return isNaN(n) ? 0 : n;
  };
  const totalFortune = comptes.reduce((acc, c) => acc + parseNumber(c.fortune), 0);
  const fmt = (n: number) =>
    n.toLocaleString('fr-CH', { minimumFractionDigits: 0, maximumFractionDigits: 2 }).replace(/\u202f/g, "'");

  const handleAdd = () => {
    setEditingCompteId(null);
    onNavigate('fortune-compte-form');
  };

  const handleEdit = (id: number) => {
    setEditingCompteId(id);
    onNavigate('fortune-compte-form');
  };

  const handleContinuer = () => {
    onNavigate(hasBiensImmobiliers ? 'fortune-biens-immobiliers-list' : 'annoncer-deductions');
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
          <h3 className="text-lg font-bold mb-4">
            {hasBiensImmobiliers ? 'Déclarer la fortune et les revenus liés' : 'Avoirs financiers'}
          </h3>
          <div className="flex flex-col">
            <button className={`ge-stepper-item active w-full text-left ${comptesHasWarning ? '' : 'completed'}`}>
              {comptesHasWarning ? (
                <div className="ge-stepper-icon warning"><MIcon name="warning" size={14} /></div>
              ) : (
                <div className="ge-stepper-icon success"><MIcon name="check" size={14} /></div>
              )}
              <span>{hasBiensImmobiliers ? 'Avoirs financiers' : 'Comptes'}</span>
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
          <p className="text-sm text-ge-on-surface-variant mb-1">Avoirs financiers</p>
          <h2 className="text-2xl font-bold mb-4">Liste des comptes</h2>
          <hr className="mb-4 border-ge-outline-variant" />

          <div className="flex justify-end mb-4">
            <button className="ge-btn-outline text-sm" onClick={handleAdd}>
              <MIcon name="add" size={16} /> Ajouter un compte
            </button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto mb-6">
            <table className="ge-table">
              <thead>
                <tr>
                  <th>Etat</th>
                  <th>
                    <span className="inline-flex items-center gap-1">
                      Type de compte <MIcon name="arrow_drop_down" size={16} />
                    </span>
                  </th>
                  <th>N° de compte</th>
                  <th>Appartient à</th>
                  <th>Désignation</th>
                  <th>Fortune</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {!hasComptes ? (
                  <tr>
                    <td colSpan={7} className="py-6 text-center text-ge-on-surface-variant">
                      Aucun compte saisi
                    </td>
                  </tr>
                ) : (
                  comptes.map((c, idx) => {
                    const borderCls = idx > 0 ? 'border-t border-ge-outline-variant' : '';
                    return (
                    <tr
                      key={c.id}
                      className={c.hasError ? '!bg-ge-warning-container' : ''}
                    >
                      <td className={borderCls}>
                        {c.hasError ? (
                          <MIcon name="warning" size={18} className="text-ge-warning" />
                        ) : (
                          <MIcon name="check_circle" size={18} className="text-ge-success" />
                        )}
                      </td>
                      <td className={borderCls}>{c.typeCompte || '—'}</td>
                      <td className={borderCls}>{(c.data as { iban?: string } | undefined)?.iban || '—'}</td>
                      <td className={borderCls}>{c.appartientA || '—'}</td>
                      <td className={borderCls}>{c.designation || '—'}</td>
                      <td className={borderCls}>{c.fortune ? c.fortune : '-'}</td>
                      <td className={borderCls}>
                        <div className="flex items-center gap-3">
                          {!(c.data as { fromPreviousYear?: boolean } | undefined)?.fromPreviousYear && (
                            <button onClick={() => removeCompte(c.id)} className="text-ge-on-surface-variant hover:text-destructive">
                              <MIcon name="delete" size={18} />
                            </button>
                          )}
                          <button onClick={() => handleEdit(c.id)} className="text-ge-on-surface-variant hover:text-ge-primary">
                            <MIcon name="edit" size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                    );
                  })
                )}
                <tr className="!bg-ge-surface-container">
                  <td className="border-t border-ge-outline-variant"></td>
                  <td className="font-medium border-t border-ge-outline-variant">Total</td>
                  <td className="border-t border-ge-outline-variant"></td>
                  <td className="border-t border-ge-outline-variant"></td>
                  <td className="border-t border-ge-outline-variant"></td>
                  <td className="font-medium border-t border-ge-outline-variant">{fmt(totalFortune)}</td>
                  <td className="border-t border-ge-outline-variant"></td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-ge-outline-variant">
            <button className="ge-btn-outline" onClick={() => onNavigate('fortune-avoirs-financiers')}>
              <MIcon name="arrow_back" size={16} /> Retour
            </button>
            <button className="ge-btn-primary" onClick={handleContinuer}>
              Continuer <MIcon name="arrow_forward" size={16} />
            </button>
          </div>
        </div>

        {showHelp && (
          <HelpPanel title="Aide contextuelle">
            <p className="mb-3">Pour mettre à jour un compte, cliquer sur l'icône représentant un crayon.</p>
            <p>Pour ajouter un compte, cliquer sur le bouton "Ajouter un compte".</p>
          </HelpPanel>
        )}
      </div>
    </div>
  );
};

export default FortuneComptesList;