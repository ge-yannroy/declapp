import { useState, useRef, useEffect } from 'react';
import { toast } from 'sonner';
import HelpPanel from '@/components/HelpPanel';
import MIcon from '@/components/MIcon';
import UploadSpinnerOverlay from '@/components/UploadSpinnerOverlay';
import { useDeclaration } from '@/contexts/DeclarationContext';

interface CertificatSalaireFormProps {
  onNavigate: (page: string) => void;
}

// CHF input: number aligned right, "CHF" suffix inside the input on the right (non-editable)
const ChfInput = ({
  value,
  onChange,
  className = '',
  error = false,
}: {
  value?: string;
  onChange?: (v: string) => void;
  className?: string;
  error?: boolean;
}) => (
  <div className={`ge-input !p-0 flex items-center ${error ? '!border-destructive !border-2' : ''} ${className}`}>
    <input
      type="text"
      value={value ?? ''}
      onChange={(e) => onChange?.(e.target.value)}
      className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-2 text-right text-sm"
    />
    <span className="px-3 py-2 text-sm text-ge-on-surface-variant select-none pointer-events-none border-l border-ge-outline-variant">
      CHF
    </span>
  </div>
);

// Parse a CHF amount string like "125'000" or "9 490.50" → number
const parseChf = (v?: string): number => {
  if (!v) return 0;
  const cleaned = v.replace(/[^\d.,-]/g, '').replace(/,/g, '.');
  const n = parseFloat(cleaned);
  return isNaN(n) ? 0 : n;
};

// Format a number back to "125'000" Swiss style
const formatChf = (n: number): string => {
  if (!n) return '';
  return Math.round(n).toLocaleString('fr-CH').replace(/\u202f|\s/g, "'");
};

const CertificatSalaireForm = ({ onNavigate }: CertificatSalaireFormProps) => {
  const [showHelp, setShowHelp] = useState(true);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [invalidAttempts, setInvalidAttempts] = useState(0);
  const [helpField, setHelpField] = useState<string | null>(null);
  const {
    state,
    addCertificat,
    updateCertificat,
    setStepStatus,
    editingCertificatId,
    setEditingCertificatId,
  } = useDeclaration();
  const isEditing = editingCertificatId !== null;

  const triggerUpload = () => {
    window.open(
      'https://televerse.apps.soca.lbdev.etat-ge.ch/?callbackId=c795edb0-30d8-40c6-8fb0-8491ccb910bf&sizeProfile=M',
      '_blank',
    );
    setUploadedFile('certificat-salaire-2026.pdf');
    setFormData((prev) => ({
        ...prev,
        annee: '2026',
        du: '01.01.2026',
        au: '31.12.2026',
        transportGratuit: true,
        repas: true,
        salaire: "125'000",
        prestSal22: "4'800",
        prestNonPeriodiquesGenre: 'Bonus + 13ème',
        prestNonPeriodiques: "30'000",
        autresPrestGenre: 'Participation assurance maladie',
        autresPrest: "6'000",
        cotisationsAVS: "13'264",
        prevoyance101: "9'844",
        observations:
          "Bonus = Frs 20,000 ; Cotisation assurance perte de gain = Frs 125 ; emploi à 100% ; Règlement de remboursement des frais approuvé par l'administration fiscale du canton de GE",
        tauxActivite: '',
        participationPerte: '',
        frais1322: "7'200",
        frais1311Voyage: true,
        entreprise: 'AB consulting',
        ide: 'CHE-115.838.412',
        communeTravail: 'Carouge',
        pourcentageTravail: '100%',
    }));
    setCommunes((prev) =>
      prev.length === 0 ? [{ id: 1, commune: 'Carouge', pourcentage: '100' }] : prev,
    );
    const toastId = toast.success('Les données du certificat de salaire ont bien été importées', {
      duration: Infinity,
      closeButton: true,
    });
    const dismissOnOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && !target.closest('[data-sonner-toast]')) {
        toast.dismiss(toastId);
        document.removeEventListener('mousedown', dismissOnOutsideClick);
      }
    };
    setTimeout(() => document.addEventListener('mousedown', dismissOnOutsideClick), 0);
  };

  const handleFile = (_e: React.ChangeEvent<HTMLInputElement>) => {};

  const handleSave = () => {
    const newErrors: Record<string, boolean> = {
      du: !formData.du.trim(),
      au: !formData.au.trim(),
      salaire: !formData.salaire.trim(),
      prestSal22: !formData.prestSal22.trim(),
      prestNonPeriodiques: !formData.prestNonPeriodiques.trim(),
      autresPrest: !formData.autresPrest.trim(),
      cotisationsAVS: !formData.cotisationsAVS.trim(),
      prevoyance101: !formData.prevoyance101.trim(),
      entreprise: !formData.entreprise.trim(),
      tauxActivite: !formData.tauxActivite.trim(),
      participationPerte: !formData.participationPerte.trim(),
    };
    setErrors(newErrors);
    const missingLabels = [
      newErrors.du && 'Du',
      newErrors.au && 'Au',
      newErrors.salaire && '1. Salaire',
      newErrors.prestSal22 && '2.2 Part privée voiture de service',
      newErrors.prestNonPeriodiques && '3. Prestations non périodiques',
      newErrors.autresPrest && '7. Autres prestations',
      newErrors.cotisationsAVS && '9. Cotisations AVS/AI/APG/AC/AANP',
      newErrors.prevoyance101 && '10.1 Cotisations ordinaires',
      newErrors.entreprise && 'Entreprise (employeur)',
      newErrors.tauxActivite && "Taux d'activité",
      newErrors.participationPerte && 'Participation perte de gain / indemnité journalière maladie (IJM)',
    ].filter(Boolean);

    if (missingLabels.length > 0) {
      // First invalid attempt: show snackbar, block navigation.
      // Second invalid attempt: leave anyway, but mark certificat + step as error.
      if (invalidAttempts === 0) {
        setInvalidAttempts(1);
        toast.error('Certains champs obligatoires ne sont pas remplis', {
          description: missingLabels.join(', '),
          duration: 4000,
          closeButton: true,
        });
        return;
      }
      // Second click → save with error flag and exit
      const annee = formData.annee || '2026';
      const errorPayload = {
        employeur: formData.entreprise || '—',
        annee,
        du: formData.du || '—',
        au: formData.au || '—',
        salaireNet: `${formatChf(salaireNet)} CHF`,
        uploadedFileName: uploadedFile ?? undefined,
        hasError: true,
        data: {
          ...formData,
          annee,
          salaireBrutTotal: formatChf(salaireBrutTotal),
          salaireNet: formatChf(salaireNet),
          communes,
        },
      };
      if (isEditing && editingCertificatId !== null) {
        updateCertificat(editingCertificatId, errorPayload);
      } else {
        const newId = state.certificats.length + 1;
        addCertificat({ id: newId, ...errorPayload });
      }
      setEditingCertificatId(null);
      setStepStatus('revenus', 'warning');
      onNavigate('certificat-salaire-filled');
      return;
    }

    setInvalidAttempts(0);
    const annee = formData.annee || '2026';
    const du = formData.du;
    const au = formData.au;
    const payload = {
      employeur: formData.entreprise,
      annee,
      du,
      au,
      salaireNet: `${formatChf(salaireNet)} CHF`,
      uploadedFileName: uploadedFile ?? undefined,
      hasError: false,
      data: {
        ...formData,
        annee,
        du,
        au,
        salaireBrutTotal: formatChf(salaireBrutTotal),
        salaireNet: formatChf(salaireNet),
        communes,
      },
    };
    if (isEditing && editingCertificatId !== null) {
      updateCertificat(editingCertificatId, payload);
    } else {
      const newId = state.certificats.length + 1;
      addCertificat({ id: newId, ...payload });
    }
    setEditingCertificatId(null);
    setStepStatus('revenus', 'completed');
    onNavigate('certificat-salaire-filled');
  };
  const [formData, setFormData] = useState({
    annee: '',
    du: '',
    au: '',
    transportGratuit: false,
    repas: false,
    frais1311Voyage: false,
    salaire: '',
    prestSal21: '',
    prestSal22: '',
    prestSal23Label: '',
    prestSal23: '',
    prestNonPeriodiquesGenre: '',
    prestNonPeriodiques: '',
    prestCapital: '',
    droitsParticipation: '',
    indemniteAdmin: '',
    autresPrestGenre: '',
    autresPrest: '',
    cotisationsAVS: '',
    prevoyance101: '',
    prevoyance102: '',
    retenuSource: '',
    frais1311: '',
    frais1312Label: '',
    frais1312: '',
    frais1321: '',
    frais1322: '',
    frais1323Label: '',
    frais1323: '',
    contributions133: '',
    autresPrestSal: '',
    autresPrestSalGenre: '',
    observations: '',
    tauxActivite: '',
    participationPerte: '',
    entreprise: '',
    ide: '',
    communeTravail: '',
    pourcentageTravail: '',
  });

  // Communes de travail CRUD
  type Commune = { id: number; commune: string; pourcentage: string };
  const [communes, setCommunes] = useState<Commune[]>([]);
  const [editingCommuneId, setEditingCommuneId] = useState<number | null>(null);
  const [communeDraft, setCommuneDraft] = useState<{ commune: string; pourcentage: string }>({
    commune: 'Carouge',
    pourcentage: '100',
  });

  const startAddCommune = () => {
    setEditingCommuneId(0); // 0 means "new"
    setCommuneDraft({ commune: 'Carouge', pourcentage: '' });
  };
  const startEditCommune = (c: Commune) => {
    setEditingCommuneId(c.id);
    setCommuneDraft({ commune: c.commune, pourcentage: c.pourcentage });
  };
  const cancelCommune = () => {
    setEditingCommuneId(null);
  };
  const saveCommune = () => {
    if (!communeDraft.commune.trim() || !communeDraft.pourcentage.toString().trim()) return;
    if (editingCommuneId === 0) {
      const newId = communes.length ? Math.max(...communes.map((c) => c.id)) + 1 : 1;
      setCommunes([...communes, { id: newId, ...communeDraft }]);
    } else if (editingCommuneId !== null) {
      setCommunes(communes.map((c) => (c.id === editingCommuneId ? { ...c, ...communeDraft } : c)));
    }
    setEditingCommuneId(null);
  };
  const deleteCommune = (id: number) => {
    setCommunes(communes.filter((c) => c.id !== id));
    if (editingCommuneId === id) setEditingCommuneId(null);
  };

  // Preload data when editing an existing certificat
  useEffect(() => {
    if (editingCertificatId === null) return;
    const cert = state.certificats.find((c) => c.id === editingCertificatId);
    if (!cert) return;
    if (cert.uploadedFileName) setUploadedFile(cert.uploadedFileName);
    if (cert.data && typeof cert.data === 'object') {
      setFormData((prev) => ({ ...prev, ...(cert.data as typeof prev) }));
      const savedCommunes = (cert.data as { communes?: Commune[] }).communes;
      if (Array.isArray(savedCommunes)) setCommunes(savedCommunes);
    } else {
      setFormData((prev) => ({
        ...prev,
        entreprise: cert.employeur,
        annee: cert.annee,
        du: cert.du,
        au: cert.au,
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingCertificatId]);

  const update = (key: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (typeof value === 'string' && value.trim()) {
      setErrors((prev) => (prev[key] ? { ...prev, [key]: false } : prev));
    }
  };

  // Clear error flags whenever the underlying field becomes non-empty,
  // regardless of how it was filled (manual edit, upload auto-fill, etc.)
  useEffect(() => {
    setErrors((prev) => {
      if (!Object.values(prev).some(Boolean)) return prev;
      const next = { ...prev };
      let changed = false;
      (Object.keys(next) as Array<keyof typeof next>).forEach((k) => {
        const v = (formData as Record<string, unknown>)[k as string];
        if (next[k] && typeof v === 'string' && v.trim()) {
          next[k] = false;
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  }, [formData]);

  // 8. Salaire brut total = 1 + 2.1 + 2.2 + 2.3 + 3 + 4 + 5 + 6 + 7
  const salaireBrutTotal =
    parseChf(formData.salaire) +
    parseChf(formData.prestSal21) +
    parseChf(formData.prestSal22) +
    parseChf(formData.prestSal23) +
    parseChf(formData.prestNonPeriodiques) +
    parseChf(formData.prestCapital) +
    parseChf(formData.droitsParticipation) +
    parseChf(formData.indemniteAdmin) +
    parseChf(formData.autresPrest);

  // 11. Salaire net = 8 - 9 - 10.1 - 10.2
  const salaireNet =
    salaireBrutTotal -
    parseChf(formData.cotisationsAVS) -
    parseChf(formData.prevoyance101) -
    parseChf(formData.prevoyance102);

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
        <div className="w-[200px] flex-shrink-0">
          <button
            className="flex items-center gap-2 text-ge-primary text-sm mb-6 hover:underline"
            onClick={() => onNavigate('declarer-revenus')}
          >
            <MIcon name="arrow_back" size={16} /> Voir les étapes principales
          </button>
          <h3 className="text-lg font-bold mb-4">Déclarer les revenus</h3>
          <button className="ge-stepper-item active w-full text-left">
            {state.stepStatus.revenus === 'error' ? (
              <div className="ge-stepper-icon error"><MIcon name="cancel" size={14} filled /></div>
            ) : (
              <div className="ge-stepper-icon warning"><MIcon name="warning" size={14} /></div>
            )}
            <span>Certificat de salaire</span>
          </button>
          <button className="ge-btn-outline mt-6 text-sm" onClick={() => onNavigate('declarations')}>
            Quitter
          </button>
        </div>

        <div className="flex-1 ge-card overflow-auto">
          <p className="text-sm text-ge-on-surface-variant mb-1">Déclarer les revenus</p>
          <h2 className="text-2xl font-bold mb-6">
            {isEditing ? 'Modifier le certificat de salaire' : 'Ajouter un certificat de salaire'}
          </h2>

          {/* Upload banner */}
          <div className="ge-info-banner mb-6">
            <p className="font-medium mb-1">Importer votre certificat de salaire (Pdf) pour bénéficier de la saisie automatique</p>
            <p className="text-xs text-ge-on-surface-variant mb-3">
              Les certificats de salaire sur lesquels figure un code barre peuvent être lus par le système afin de remplir automatiquement tous les champs. Si votre certificat de salaire répond à ces conditions, vous pouvez l'importer en cliquant sur le bouton :
            </p>
            <input type="file" ref={fileInputRef} onChange={handleFile} accept=".pdf,.jpg,.jpeg,.png" className="hidden" />
            <button className="ge-btn-primary text-sm" onClick={triggerUpload}>
              <MIcon name="upload" size={14} /> Charger un fichier
            </button>
            {uploadedFile && (
              <div className="mt-3 flex items-center gap-3 bg-ge-surface p-3 rounded-lg">
                <span className="text-sm">{uploadedFile}</span>
                <button onClick={() => setUploadedFile(null)}><MIcon name="delete" size={14} /></button>
              </div>
            )}
          </div>

          {/* Period & checkboxes */}
          <div className="flex items-end gap-4 mb-4">
            <div>
              <label className="text-xs text-ge-on-surface-variant">0 - Année</label>
              <p className="font-medium">{formData.annee}</p>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-ge-on-surface-variant">Du</label>
              <div className={`ge-input !w-[140px] !p-0 flex items-center gap-2 ${errors.du ? '!border-destructive !border-2' : ''}`}>
                <input
                  type="text"
                  value={formData.du ?? ''}
                  onChange={(e) => update('du', e.target.value)}
                  placeholder="JJ.MM.AAAA"
                  className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-2 text-sm"
                />
                <MIcon name="calendar_today" size={14} className="text-ge-on-surface-variant pr-2" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-ge-on-surface-variant">Au</label>
              <div className={`ge-input !w-[140px] !p-0 flex items-center gap-2 ${errors.au ? '!border-destructive !border-2' : ''}`}>
                <input
                  type="text"
                  value={formData.au ?? ''}
                  onChange={(e) => update('au', e.target.value)}
                  placeholder="JJ.MM.AAAA"
                  className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-2 text-sm"
                />
                <MIcon name="calendar_today" size={14} className="text-ge-on-surface-variant pr-2" />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <label
                className="flex items-center gap-2 text-xs cursor-pointer"
                onClick={() => update('transportGratuit', !formData.transportGratuit)}
              >
                <div className={`ge-checkbox ${formData.transportGratuit ? 'checked' : ''}`}>
                  {formData.transportGratuit && <span>✓</span>}
                </div>
                F - Transport gratuit entre le domicile et le lieu de travail
              </label>
              <label
                className="flex items-center gap-2 text-xs cursor-pointer"
                onClick={() => update('repas', !formData.repas)}
              >
                <div className={`ge-checkbox ${formData.repas ? 'checked' : ''}`}>
                  {formData.repas && <span>✓</span>}
                </div>
                G - Repas à la cantine / Chèque repas
              </label>
            </div>
          </div>

          {/* Employer address */}
          <div className="flex justify-end mb-6">
            <div className="bg-ge-surface-container-high p-4 rounded-lg text-sm min-w-[200px]">
              <p className="font-medium">Nicolas Legenevois</p>
              <p>Rue du Tir 2</p>
              <p>1204 Genève</p>
              <p>Suisse</p>
            </div>
          </div>

          <p className="text-sm text-ge-on-surface-variant mb-6">Veuillez renseigner les informations fournies sur votre certificat de salaire 2026.</p>

          {/* Salary fields */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium flex-1">1. Salaire <span className="text-xs font-normal text-ge-on-surface-variant">qui ne concerne pas les chiffres 2 à 7 ci-dessous</span></span>
              <ChfInput value={formData.salaire} onChange={(v) => update('salaire', v)} className="basis-1/3" error={errors.salaire} />
            </div>
            {errors.salaire && <p className="text-sm text-ge-error -mt-2 text-right">Champ obligatoire</p>}

            <div>
              <p className="text-sm font-medium mb-2">2. Prestations salariales accessoires</p>
              <div className="space-y-2 ml-8">
                <div className="flex items-center gap-2">
                  <span className="text-xs flex-1">2.1 Pension, logement</span>
                  <span>+</span>
                  <ChfInput value={formData.prestSal21} onChange={(v) => update('prestSal21', v)} className="basis-1/3" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs flex-1">2.2 Part privée voiture de service</span>
                  <span>+</span>
                  <ChfInput value={formData.prestSal22} onChange={(v) => update('prestSal22', v)} className="basis-1/3" error={errors.prestSal22} />
                </div>
                {errors.prestSal22 && <p className="text-sm text-ge-error -mt-1 text-right">Champ obligatoire</p>}
                <div className="flex items-center gap-2">
                  <span className="text-xs flex-1">2.3 Autre</span>
                  <input value={formData.prestSal23Label} onChange={(e) => update('prestSal23Label', e.target.value)} className="ge-input basis-1/6 !w-auto" />
                  <span>+</span>
                  <ChfInput value={formData.prestSal23} onChange={(v) => update('prestSal23', v)} className="basis-1/3" />
                </div>
              </div>
            </div>

            <div
              className="flex items-center gap-2"
              onFocus={() => setHelpField('prestNonPeriodiques')}
              onBlur={() => setHelpField(null)}
            >
              <span className="text-sm font-medium flex-1">3. Prestations non périodiques</span>
              <span className="text-xs text-ge-on-surface-variant">Genre</span>
              <input value={formData.prestNonPeriodiquesGenre} onChange={(e) => update('prestNonPeriodiquesGenre', e.target.value)} className="ge-input basis-1/3 !w-auto" />
              <span>+</span>
              <ChfInput value={formData.prestNonPeriodiques} onChange={(v) => update('prestNonPeriodiques', v)} className="basis-1/3" error={errors.prestNonPeriodiques} />
            </div>
            {errors.prestNonPeriodiques && <p className="text-sm text-ge-error -mt-2 text-right">Champ obligatoire</p>}

            <div className="flex items-center gap-2">
              <span className="text-sm font-medium flex-1">4. Prestations en capital</span>
              <ChfInput value={formData.prestCapital} onChange={(v) => update('prestCapital', v)} className="basis-1/3" />
              <span>+</span>
              <ChfInput className="basis-1/3" />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm font-medium flex-1">5. Droits de participation selon annexe</span>
              <span>+</span>
              <ChfInput value={formData.droitsParticipation} onChange={(v) => update('droitsParticipation', v)} className="basis-1/3" />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm font-medium flex-1">6. Indemnité des membres de l'administration</span>
              <span>+</span>
              <ChfInput value={formData.indemniteAdmin} onChange={(v) => update('indemniteAdmin', v)} className="basis-1/3" />
            </div>

            <div
              className="flex items-center gap-2"
              onFocus={() => setHelpField('autresPrest')}
              onBlur={() => setHelpField(null)}
            >
              <span className="text-sm font-medium flex-1">7. Autres prestations</span>
              <span className="text-xs text-ge-on-surface-variant">Genre</span>
              <input value={formData.autresPrestGenre} onChange={(e) => update('autresPrestGenre', e.target.value)} className="ge-input basis-1/3 !w-auto" />
              <span>+</span>
              <ChfInput value={formData.autresPrest} onChange={(v) => update('autresPrest', v)} className="basis-1/3" error={errors.autresPrest} />
            </div>
            {errors.autresPrest && <p className="text-sm text-ge-error -mt-2 text-right">Champ obligatoire</p>}

            {/* Total brut */}
            <div className="flex items-center gap-2 bg-ge-surface-container-high text-ge-on-surface p-3 rounded-lg">
              <span className="text-sm font-bold flex-1">8. Salaire brut total</span>
              <span className="ml-auto text-sm">= Total</span>
              <div className="ge-input !p-0 flex items-center basis-1/3 bg-ge-surface">
                <span className="flex-1 min-w-0 px-3 py-2 text-right text-sm font-bold">
                  {formatChf(salaireBrutTotal)}
                </span>
                <span className="px-3 py-2 text-sm text-ge-on-surface-variant select-none border-l border-ge-outline-variant">CHF</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm font-medium flex-1">9. Cotisations AVS/AI/APG/AC/AANP</span>
              <span>-</span>
              <ChfInput value={formData.cotisationsAVS} onChange={(v) => update('cotisationsAVS', v)} className="basis-1/3" error={errors.cotisationsAVS} />
            </div>
            {errors.cotisationsAVS && <p className="text-sm text-ge-error -mt-2 text-right">Champ obligatoire</p>}

            <div>
              <p className="text-sm font-medium mb-2">10. Prévoyance professionnelle 2e pilier</p>
              <div className="space-y-2 ml-8">
                <div className="flex items-center gap-2">
                  <span className="text-xs flex-1">10.1 Cotisations ordinaires</span>
                  <span>-</span>
                  <ChfInput value={formData.prevoyance101} onChange={(v) => update('prevoyance101', v)} className="basis-1/3" error={errors.prevoyance101} />
                </div>
                {errors.prevoyance101 && <p className="text-sm text-ge-error -mt-1 text-right">Champ obligatoire</p>}
                <div className="flex items-center gap-2">
                  <span className="text-xs flex-1">10.2 Cotisations pour le rachat</span>
                  <span>-</span>
                  <ChfInput value={formData.prevoyance102} onChange={(v) => update('prevoyance102', v)} className="basis-1/3" />
                </div>
              </div>
            </div>

            {/* Net total */}
            <div className="flex items-center gap-2 bg-ge-surface-container-high text-ge-on-surface p-3 rounded-lg">
              <span className="text-sm font-bold flex-1">11. Salaire net</span>
              <span className="ml-auto text-sm">= Total</span>
              <div className="ge-input !p-0 flex items-center basis-1/3 bg-ge-surface">
                <span className="flex-1 min-w-0 px-3 py-2 text-right text-sm font-bold">
                  {formatChf(salaireNet)}
                </span>
                <span className="px-3 py-2 text-sm text-ge-on-surface-variant select-none border-l border-ge-outline-variant">CHF</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm font-medium flex-1">12. Retenue de l'impôt à la source</span>
              <ChfInput value={formData.retenuSource} onChange={(v) => update('retenuSource', v)} className="basis-1/3" />
            </div>

            <p className="text-sm font-medium mt-4">13. Allocations pour frais <span className="font-normal text-xs text-ge-on-surface-variant">Non comprises dans le salaire brut (au chiffre 8)</span></p>

            <div className="ml-4 space-y-2">
              <p className="text-xs font-medium">13.1 Frais effectifs</p>
              <div className="flex items-center gap-2 ml-4">
                <label
                  className="flex items-center gap-2 text-xs flex-1 cursor-pointer"
                  onClick={() => update('frais1311Voyage', !formData.frais1311Voyage)}
                >
                  <div className={`ge-checkbox ${formData.frais1311Voyage ? 'checked' : ''}`}>
                    {formData.frais1311Voyage && <span>✓</span>}
                  </div>
                  13.1.1 Voyage, repas, nuitées
                </label>
                <ChfInput className="basis-1/3" />
              </div>
              <div className="flex items-center gap-2 ml-4">
                <span className="text-xs flex-1">13.1.2 Autres</span>
                <span className="text-xs">Genre</span>
                <input className="ge-input basis-1/6 !w-auto" />
                <ChfInput className="basis-1/3" />
              </div>

              <p className="text-xs font-medium">13.2 Frais forfaitaires</p>
              <div className="flex items-center gap-2 ml-4">
                <span className="text-xs flex-1">13.2.1 Représentation</span>
                <ChfInput value={formData.frais1322} onChange={(v) => update('frais1322', v)} className="basis-1/3" />
              </div>
              <div className="flex items-center gap-2 ml-4">
                <span className="text-xs flex-1">13.2.2 Voiture</span>
                <ChfInput className="basis-1/3" />
              </div>
              <div className="flex items-center gap-2 ml-4">
                <span className="text-xs flex-1">13.2.3 Autres</span>
                <span className="text-xs">Genre</span>
                <input className="ge-input basis-1/6 !w-auto" />
                <ChfInput className="basis-1/3" />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs flex-1">13.3 Contributions au perfectionnement</span>
                <ChfInput className="basis-1/3" />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm font-medium min-w-[250px]">14. Autres prestations salariales accessoires</span>
              <span className="text-xs ml-auto">Genre</span>
              <input className="ge-input !w-[200px]" />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm font-medium min-w-[250px]">15. Observations</span>
              <textarea
                value={formData.observations}
                onChange={(e) => update('observations', e.target.value)}
                rows={3}
                className="ge-input flex-1 min-h-[72px] py-2"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className={`text-sm font-medium min-w-[250px] ${errors.tauxActivite ? 'text-destructive' : uploadedFile ? 'text-ge-tertiary' : ''}`}>Taux d'activité</span>
              <input
                value={formData.tauxActivite}
                onChange={(e) => update('tauxActivite', e.target.value)}
                className={`ge-input !w-[200px] ml-auto text-right ${errors.tauxActivite ? '!border-destructive !border-2' : uploadedFile ? '!border-ge-tertiary' : ''}`}
              />
              <span className="text-sm">%</span>
              {uploadedFile && <MIcon name="warning" size={20} className="text-ge-tertiary" />}
            </div>
            {errors.tauxActivite && <p className="text-sm text-ge-error -mt-2 text-right">Champ obligatoire</p>}

            <div className="flex items-center gap-2">
              <span className={`text-sm font-medium min-w-[250px] ${errors.participationPerte ? 'text-destructive' : uploadedFile ? 'text-ge-tertiary' : ''}`}>Participation perte de gain / indemnité journalière maladie (IJM)</span>
              <ChfInput
                value={formData.participationPerte}
                onChange={(v) => update('participationPerte', v)}
                className={`!w-[200px] ml-auto ${errors.participationPerte ? '!border-destructive !border-2' : uploadedFile ? '!border-ge-tertiary' : ''}`}
              />
              {uploadedFile && <MIcon name="warning" size={20} className="text-ge-tertiary" />}
            </div>
            {errors.participationPerte && <p className="text-sm text-ge-error -mt-2 text-right">Champ obligatoire</p>}

            <div className="flex items-center gap-2">
              <span className="text-sm font-medium min-w-[250px]">Entreprise (employeur)</span>
              <input value={formData.entreprise} onChange={(e) => update('entreprise', e.target.value)} className={`ge-input flex-1 ${errors.entreprise ? '!border-destructive !border-2' : ''}`} />
            </div>
            {errors.entreprise && <p className="text-sm text-ge-error -mt-2 ml-[250px] pl-2">Champ obligatoire</p>}

            <div className="flex items-center gap-2">
              <span className="text-sm font-medium min-w-[250px]">IDE (UID)</span>
              <input value={formData.ide} onChange={(e) => update('ide', e.target.value)} className="ge-input flex-1" />
            </div>
          </div>

          {/* Commune de travail */}
          <div className="mt-8">
            <h3 className="text-lg font-bold mb-4">Commune(s) de travail</h3>
            {communes.length === 0 && editingCommuneId === null && (
              <p className="text-sm text-ge-on-surface-variant mb-4">Aucune commune ajoutée.</p>
            )}

            <div className="space-y-3 mb-4">
              {communes.map((c) =>
                editingCommuneId === c.id ? (
                  <div key={c.id} className="bg-ge-surface-container rounded-lg p-4">
                    <h4 className="font-medium mb-3">Modifier la commune</h4>
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm mb-1 block">Commune de travail</label>
                        <select
                          className="ge-input"
                          value={communeDraft.commune}
                          onChange={(e) => setCommuneDraft({ ...communeDraft, commune: e.target.value })}
                        >
                          <option>Genève</option>
                          <option>Carouge</option>
                          <option>Lancy</option>
                          <option>Vernier</option>
                          <option>Meyrin</option>
                          <option>Onex</option>
                          <option>Versoix</option>
                          <option>Thônex</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-sm mb-1 block">Taux d'activité sur cette commune</label>
                        <input
                          value={communeDraft.pourcentage}
                          onChange={(e) => setCommuneDraft({ ...communeDraft, pourcentage: e.target.value })}
                          className="ge-input !w-[200px]"
                          placeholder="100"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2 mt-4">
                      <button className="ge-btn-outline text-sm" onClick={cancelCommune}>Annuler</button>
                      <button className="ge-btn-primary text-sm" onClick={saveCommune}>Enregistrer</button>
                    </div>
                  </div>
                ) : (
                  <div key={c.id} className="bg-ge-surface-container rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium">Commune de travail</h4>
                      <div className="flex items-center gap-3">
                        <button
                          className="text-ge-primary text-sm flex items-center gap-1"
                          onClick={() => startEditCommune(c)}
                        >
                          <MIcon name="edit" size={14} /> Modifier
                        </button>
                        <button
                          className="text-ge-primary text-sm flex items-center gap-1"
                          onClick={() => deleteCommune(c.id)}
                        >
                          <MIcon name="delete" size={14} /> Supprimer
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-xs text-ge-on-surface-variant">Commune</span>
                        <p>{c.commune}</p>
                      </div>
                      <div>
                        <span className="text-xs text-ge-on-surface-variant">Taux d'activité sur cette commune</span>
                        <p>{c.pourcentage}%</p>
                      </div>
                    </div>
                  </div>
                )
              )}

              {editingCommuneId === 0 && (
                <div className="bg-ge-surface-container rounded-lg p-4">
                  <h4 className="font-medium mb-3">Nouvelle commune</h4>
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm mb-1 block">Commune de travail</label>
                      <select
                        className="ge-input"
                        value={communeDraft.commune}
                        onChange={(e) => setCommuneDraft({ ...communeDraft, commune: e.target.value })}
                      >
                        <option>Genève</option>
                        <option>Carouge</option>
                        <option>Lancy</option>
                        <option>Vernier</option>
                        <option>Meyrin</option>
                        <option>Onex</option>
                        <option>Versoix</option>
                        <option>Thônex</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-sm mb-1 block">Taux d'activité sur cette commune</label>
                      <input
                        value={communeDraft.pourcentage}
                        onChange={(e) => setCommuneDraft({ ...communeDraft, pourcentage: e.target.value })}
                        className="ge-input !w-[200px]"
                        placeholder="100"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 mt-4">
                    <button className="ge-btn-outline text-sm" onClick={cancelCommune}>Annuler</button>
                    <button className="ge-btn-primary text-sm" onClick={saveCommune}>Ajouter</button>
                  </div>
                </div>
              )}
            </div>

            {editingCommuneId === null && (
              <button className="ge-btn-outline text-sm" onClick={startAddCommune}>
                <MIcon name="add" size={14} /> Ajouter une commune de travail
              </button>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-6 mt-6 border-t border-ge-outline-variant">
            <button
              className="ge-btn-outline"
              onClick={() => {
                setEditingCertificatId(null);
                onNavigate('certificat-salaire-filled');
              }}
            >
              Annuler
            </button>
            <button className="ge-btn-primary" onClick={handleSave}>
              Enregistrer <MIcon name="arrow_forward" size={16} />
            </button>
          </div>
        </div>

        {showHelp && (
          helpField === 'prestNonPeriodiques' ? (
            <HelpPanel title="Prestations non périodiques">
              <p>
                Reportez ici les gratifications, bonus ou participations aux bénéfices versés
                de manière ponctuelle par votre employeur. Ces montants figurent généralement
                sous <strong>le chiffre 3</strong> de votre certificat de salaire.
              </p>
            </HelpPanel>
          ) : helpField === 'autresPrest' ? (
            <HelpPanel title="Autres prestations">
              <p className="mb-3">
                Utilisez cette rubrique pour déclarer tout autre avantage ou revenu lié à
                votre activité qui n'entre pas dans les catégories précédentes.
              </p>
              <p>
                Si vous avez reçu des pourboires ou des remboursements forfaitaires de frais,
                indiquez-les ici en précisant leur nature.
              </p>
            </HelpPanel>
          ) : (
            <HelpPanel title="Comment remplir votre certificat.">
              <p className="mb-3">Si vous avez un certificat de salaire au format pdf compatible, vous pouvez le charger pour profiter d'une saisie automatique des données.</p>
              <p>Sinon, vous pouvez également saisir manuellement chaque donnée figurant sur votre document, directement dans le champ qui correspond dans cet écran.</p>
            </HelpPanel>
          )
        )}
      </div>
      <UploadSpinnerOverlay visible={uploading} />
    </div>
  );
};

export default CertificatSalaireForm;
