import { useEffect, useRef, useState } from 'react';
import MIcon from '@/components/MIcon';
import HelpPanel from '@/components/HelpPanel';
import UploadSpinnerOverlay from '@/components/UploadSpinnerOverlay';
import { useDeclaration } from '@/contexts/DeclarationContext';

interface DeductionsFraisSanteFormProps {
  onNavigate: (page: string) => void;
}

const TYPE_OPTIONS: { value: string; label: string }[] = [
  { value: '-', label: 'Sélectionner...' },
  { value: 'assurance-maladie', label: 'Prime d’assurance maladie/accident / Subsides' },
  { value: 'frais-medicaux', label: 'Frais médicaux non remboursés par une assurance' },
];

const ChfInput = ({
  value,
  onChange,
  disabled = false,
  placeholder = '',
  error = false,
}: {
  value: string;
  onChange?: (v: string) => void;
  disabled?: boolean;
  placeholder?: string;
  error?: boolean;
}) => (
  <div
    className={`ge-input !p-0 flex items-center ${
      disabled ? '!bg-ge-surface-container-high !border-0' : ''
    } ${error ? '!border-ge-error' : ''}`}
  >
    <input
      type="text"
      value={value}
      placeholder={placeholder}
      disabled={disabled}
      onChange={(e) => onChange?.(e.target.value)}
      className={`flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-2 text-sm text-right disabled:cursor-not-allowed ${
        disabled ? 'ge-disabled-text' : ''
      }`}
    />
    <span
      className={`px-3 py-2 text-sm select-none pointer-events-none ${
        disabled
          ? 'ge-disabled-text'
          : 'text-ge-on-surface-variant border-l border-ge-outline-variant'
      }`}
    >
      CHF
    </span>
  </div>
);

const DeductionsFraisSanteForm = ({ onNavigate }: DeductionsFraisSanteFormProps) => {
  const [showHelp, setShowHelp] = useState(true);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedFileMed, setUploadedFileMed] = useState<string | null>(null);
  const [uploadingMed, setUploadingMed] = useState(false);
  const fileInputRefMed = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const {
    state,
    addFraisSante,
    updateFraisSante,
    removeFraisSante,
    editingFraisSanteId,
    setEditingFraisSanteId,
  } = useDeclaration();
  const isEditing = editingFraisSanteId !== null;

  const [formData, setFormData] = useState({
    type: '-',
    concerne: 'Nicolas',
    montantPrimes: '',
    montantMaxICC: '',
    justificatif: '',
    subsidesPercus: 'non',
    montantSubsides: '',
    decompteAssurance: '',
    fraisDentaires: '',
    fraisPharmacie: '',
    autresFraisMedicaux: '',
    regimes: [] as { id: number; libelle: string; montant: string }[],
    justificatifMedical: '',
  });

  useEffect(() => {
    if (editingFraisSanteId === null) return;
    const f = state.fraisSante.find((x) => x.id === editingFraisSanteId);
    if (!f) return;
    if (f.data && typeof f.data === 'object') {
      setFormData((prev) => ({ ...prev, ...(f.data as typeof prev) }));
    }
    if (f.data && typeof f.data === 'object' && (f.data as { justificatif?: string }).justificatif) {
      setUploadedFile((f.data as { justificatif?: string }).justificatif ?? null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingFraisSanteId]);

  const triggerUpload = () => fileInputRef.current?.click();

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    setUploading(true);
    window.setTimeout(() => {
      setUploadedFile(file.name);
      setFormData((prev) => ({ ...prev, justificatif: file.name }));
      setUploading(false);
    }, 1500);
  };

  const triggerUploadMed = () => fileInputRefMed.current?.click();

  const handleFileMed = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    setUploadingMed(true);
    window.setTimeout(() => {
      setUploadedFileMed(file.name);
      setFormData((prev) => ({ ...prev, justificatifMedical: file.name }));
      setUploadingMed(false);
    }, 1500);
  };

  const parseAmount = (v: string) => {
    if (!v) return 0;
    const n = parseFloat(v.replace(/[^\d.,-]/g, '').replace(/'/g, '').replace(',', '.'));
    return isNaN(n) ? 0 : n;
  };

  const formatAmount = (n: number) =>
    n === 0 ? '' : n.toLocaleString('fr-CH').replace(/\u202f|\u00a0/g, "'");

  const totalFraisMedicaux =
    parseAmount(formData.decompteAssurance) +
    parseAmount(formData.fraisDentaires) +
    parseAmount(formData.fraisPharmacie) +
    parseAmount(formData.autresFraisMedicaux) +
    formData.regimes.reduce((sum, r) => sum + parseAmount(r.montant), 0);

  const addRegime = () =>
    setFormData((prev) => ({
      ...prev,
      regimes: [...prev.regimes, { id: Date.now(), libelle: '', montant: '' }],
    }));

  const updateRegime = (id: number, field: 'libelle' | 'montant', value: string) =>
    setFormData((prev) => ({
      ...prev,
      regimes: prev.regimes.map((r) => (r.id === id ? { ...r, [field]: value } : r)),
    }));

  const removeRegime = (id: number) =>
    setFormData((prev) => ({ ...prev, regimes: prev.regimes.filter((r) => r.id !== id) }));

  const update = (key: string, value: string | boolean) => {
    setFormData((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'montantPrimes' && typeof value === 'string') {
        next.montantMaxICC = value;
      }
      return next;
    });
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const { [key]: _, ...rest } = prev;
      return rest;
    });
  };

  const typeLabel = TYPE_OPTIONS.find((t) => t.value === formData.type)?.label ?? formData.type;

  const handleSave = () => {
    const newErrors: Record<string, string> = {};
    if (isAssuranceMaladie) {
      if (!formData.montantPrimes.trim()) newErrors.montantPrimes = 'Ce champ est obligatoire';
      if (!formData.subsidesPercus) newErrors.subsidesPercus = 'Veuillez sélectionner une option';
    }
    if (isFraisMedicaux) {
      if (!formData.decompteAssurance.trim()) newErrors.decompteAssurance = 'Ce champ est obligatoire';
      if (!formData.fraisDentaires.trim()) newErrors.fraisDentaires = 'Ce champ est obligatoire';
      if (!formData.fraisPharmacie.trim()) newErrors.fraisPharmacie = 'Ce champ est obligatoire';
      if (!formData.autresFraisMedicaux.trim()) newErrors.autresFraisMedicaux = 'Ce champ est obligatoire';
    }
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    const payload = {
      type: typeLabel,
      concerne: formData.concerne,
      montant: isFraisMedicaux ? formatAmount(totalFraisMedicaux) : formData.montantPrimes,
      hasError: false,
      data: { ...formData },
    };
    if (isEditing && editingFraisSanteId !== null) {
      updateFraisSante(editingFraisSanteId, payload);
    } else {
      const newId = state.fraisSante.length + 1;
      addFraisSante({ id: newId, ...payload });
    }
    setEditingFraisSanteId(null);
    onNavigate('deductions-frais-sante-list');
  };

  const handleDelete = () => {
    if (isEditing && editingFraisSanteId !== null) {
      removeFraisSante(editingFraisSanteId);
    }
    setEditingFraisSanteId(null);
    onNavigate('deductions-frais-sante-list');
  };

  const isAssuranceMaladie = formData.type === 'assurance-maladie';
  const isFraisMedicaux = formData.type === 'frais-medicaux';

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
            <button
              className="ge-stepper-item active w-full text-left"
              onClick={() => onNavigate('deductions-frais-sante-list')}
            >
              <div className="ge-stepper-icon warning"><MIcon name="warning" size={14} /></div>
              <span>Frais de santé</span>
            </button>
          </div>
          <button className="ge-btn-outline mt-6 text-sm" onClick={() => onNavigate('declarations')}>
            Quitter
          </button>
        </div>

        <div className="flex-1 ge-card">
          <p className="text-sm text-ge-on-surface-variant mb-1">Annoncer les déductions</p>
          <h2 className="text-2xl font-bold mb-6">
            {isEditing ? 'Modifier des frais de santé' : 'Ajouter des frais de santé'}
          </h2>

          {/* Type de frais de santé */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Type de frais de santé</label>
            <div className="ge-input !p-0 flex items-center">
              <select
                value={formData.type}
                onChange={(e) => update('type', e.target.value)}
                className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-2.5 text-sm"
              >
                {TYPE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Concerne */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">Concerne</label>
            <div className="ge-input !p-0 flex items-center">
              <select
                value={formData.concerne}
                onChange={(e) => update('concerne', e.target.value)}
                className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-2.5 text-sm"
              >
                <option value="Nicolas">Nicolas</option>
                <option value="Conjoint">Conjoint</option>
                <option value="Enfant">Enfant</option>
              </select>
            </div>
          </div>

          <hr className="mb-6 border-ge-outline-variant" />

          {isAssuranceMaladie && (
            <>
              <h3 className="text-lg font-bold mb-4">
                Primes d'assurance maladie (LAMAL), complémentaire (LCA) et accidents selon la police d'assurance
              </h3>

              <div className="space-y-5 mb-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Montant de toutes les primes</label>
                  <ChfInput
                    value={formData.montantPrimes}
                    onChange={(v) => update('montantPrimes', v)}
                    error={!!errors.montantPrimes}
                  />
                  {errors.montantPrimes && (
                    <p className="text-sm text-ge-error mt-1">{errors.montantPrimes}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Montant maximum ICC selon votre situation</label>
                  <ChfInput
                    value={formData.montantMaxICC}
                    onChange={(v) => update('montantMaxICC', v)}
                    disabled={isEditing}
                  />
                </div>

                <div>
                  <p className="text-sm font-medium mb-2">Veuillez ajouter le document justificatif :</p>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFile}
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="hidden"
                  />
                  <button type="button" className="ge-btn-outline text-sm" onClick={triggerUpload}>
                    <MIcon name="upload" size={16} /> Ajouter un document
                  </button>
                  {uploadedFile && (
                    <div className="mt-3 flex items-center gap-3 bg-ge-surface-container p-3 rounded-lg">
                      <MIcon name="description" size={16} className="text-ge-on-surface-variant" />
                      <span className="text-sm flex-1">{uploadedFile}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setUploadedFile(null);
                          setFormData((prev) => ({ ...prev, justificatif: '' }));
                        }}
                      >
                        <MIcon name="delete" size={16} />
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <p className="text-sm font-medium mb-2">Avez-vous perçu des subsides pour ces primes ?</p>
                  <div className={`flex flex-col gap-2 ${errors.subsidesPercus ? 'border border-ge-error rounded-lg p-3' : ''}`}>
                    <label className="flex items-center gap-2 cursor-pointer text-sm">
                      <input
                        type="radio"
                        name="subsides"
                        value="oui"
                        checked={formData.subsidesPercus === 'oui'}
                        onChange={(e) => update('subsidesPercus', e.target.value)}
                        className="accent-ge-primary"
                      />
                      Oui
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-sm">
                      <input
                        type="radio"
                        name="subsides"
                        value="non"
                        checked={formData.subsidesPercus === 'non'}
                        onChange={(e) => update('subsidesPercus', e.target.value)}
                        className="accent-ge-primary"
                      />
                      Non
                    </label>
                  </div>
                  {errors.subsidesPercus && (
                    <p className="text-sm text-ge-error mt-1">{errors.subsidesPercus}</p>
                  )}
                </div>
              </div>
            </>
          )}

          {isFraisMedicaux && (
            <>
              <h3 className="text-lg font-bold mb-4">Montants par type de frais médicaux</h3>
              <div className="space-y-5 mb-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Décompte annuel d'assurance maladie</label>
                  <ChfInput value={formData.decompteAssurance} onChange={(v) => update('decompteAssurance', v)} error={!!errors.decompteAssurance} />
                  {errors.decompteAssurance && (
                    <p className="text-sm text-ge-error mt-1">{errors.decompteAssurance}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Total des frais dentaires</label>
                  <ChfInput value={formData.fraisDentaires} onChange={(v) => update('fraisDentaires', v)} error={!!errors.fraisDentaires} />
                  {errors.fraisDentaires && (
                    <p className="text-sm text-ge-error mt-1">{errors.fraisDentaires}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Total des frais de pharmacie (médicaments sans ordonnance)
                  </label>
                  <ChfInput value={formData.fraisPharmacie} onChange={(v) => update('fraisPharmacie', v)} error={!!errors.fraisPharmacie} />
                  {errors.fraisPharmacie && (
                    <p className="text-sm text-ge-error mt-1">{errors.fraisPharmacie}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Autres frais médicaux à charge</label>
                  <ChfInput value={formData.autresFraisMedicaux} onChange={(v) => update('autresFraisMedicaux', v)} error={!!errors.autresFraisMedicaux} />
                  {errors.autresFraisMedicaux && (
                    <p className="text-sm text-ge-error mt-1">{errors.autresFraisMedicaux}</p>
                  )}
                </div>

              </div>

              <hr className="mb-6 border-ge-outline-variant" />

              <h3 className="text-lg font-bold mb-4">Régimes alimentaires de nécessité vitale</h3>
              <p className="text-sm font-medium mb-3">
                Veuillez indiquer les régimes alimentaires de nécessité vitale
              </p>
              <div className="space-y-3 mb-4">
                {formData.regimes.map((r) => (
                  <div key={r.id} className="flex items-center gap-3">
                    <input
                      type="text"
                      placeholder="Libellé du régime"
                      value={r.libelle}
                      onChange={(e) => updateRegime(r.id, 'libelle', e.target.value)}
                      className="ge-input flex-1 text-sm"
                    />
                    <div className="w-48">
                      <ChfInput
                        value={r.montant}
                        onChange={(v) => updateRegime(r.id, 'montant', v)}
                      />
                    </div>
                    <button type="button" onClick={() => removeRegime(r.id)} aria-label="Supprimer">
                      <MIcon name="delete" size={18} className="text-ge-on-surface-variant" />
                    </button>
                  </div>
                ))}
              </div>
              <button type="button" className="ge-btn-outline text-sm mb-6" onClick={addRegime}>
                <MIcon name="add" size={16} /> Ajouter un régime
              </button>

              <hr className="mb-6 border-ge-outline-variant" />

              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Total des montants déclarés</label>
                <ChfInput value={formatAmount(totalFraisMedicaux)} disabled />
              </div>
              <p className="text-sm font-medium mb-6">
                Les montants admis en déduction seront mis à jour sur le récapitulatif final.
              </p>
            </>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-ge-outline-variant">
            <button className="ge-btn-outline" onClick={handleDelete}>
              <MIcon name="delete" size={16} /> Supprimer
            </button>
            <button className="ge-btn-primary" onClick={handleSave}>
              Retour à la liste <MIcon name="arrow_forward" size={16} />
            </button>
          </div>
        </div>

        {showHelp && (
          <HelpPanel title="Aide contextuelle">
            <p>
              Saisissez le montant total annuel de vos primes d'assurance maladie. Le montant maximum ICC
              correspond au plafond admis selon votre situation. Si vous avez perçu des subsides,
              indiquez leur montant afin qu'ils soient déduits.
            </p>
          </HelpPanel>
        )}
      </div>
      <UploadSpinnerOverlay visible={uploading || uploadingMed} />
    </div>
  );
};

export default DeductionsFraisSanteForm;