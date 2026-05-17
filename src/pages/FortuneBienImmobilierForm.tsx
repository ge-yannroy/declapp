import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import MIcon from '@/components/MIcon';
import HelpPanel from '@/components/HelpPanel';
import { useDeclaration } from '@/contexts/DeclarationContext';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';

interface FortuneBienImmobilierFormProps {
  onNavigate: (page: string) => void;
}

const INTERNAL_STEPS = [
  { id: 1, label: 'Identification du bien' },
  { id: 2, label: 'Fortune et revenus' },
  { id: 3, label: "Frais d'entretien" },
  { id: 4, label: 'Dettes et intérêts hypothécaires' },
];

const FortuneBienImmobilierForm = ({ onNavigate }: FortuneBienImmobilierFormProps) => {
  const [showHelp, setShowHelp] = useState(true);
  const [currentStep, setCurrentStep] = useState(1);
  const {
    state,
    updateBienImmobilier,
    addBienImmobilier,
    editingBienImmobilierId,
  } = useDeclaration();
  const isEditing = editingBienImmobilierId !== null;
  const existing = isEditing
    ? state.biensImmobiliers.find((b) => b.id === editingBienImmobilierId)
    : null;

  type FormData = {
    typePossession: string;
    pays: string;
    canton: string;
    commune: string;
    communeCadastrale: string;
    parcelle: string;
    adresse: string;
    anneeConstruction: string;
    occupeDesLe: string;
    domicilePrincipal: string;
    repartitionNicolas: string;
    repartitionAutres: string;
    exoneration: string;
    capitalJanvier: string;
    sortiFortune: string;
    capitalDecembre: string;
    abattement: string;
    valeurLocativeBrute: string;
    reductionValeurLocative: string;
    deduireReels: boolean;
    iicImpotsFonciers: string;
    assuranceBatiment: string;
    chargesPPE: string;
    versementFondsRenovation: string;
    taxesEpurationEaux: string;
    fraisEntretienJardin: string;
    modeDeductionICC: string;
    modeDeductionIFD: string;
  };

  const initial: FormData = {
    typePossession: "que j'occupais",
    pays: 'Suisse',
    canton: 'Genève',
    commune: 'Genève',
    communeCadastrale: 'Genève-Cité',
    parcelle: '4586',
    adresse: existing?.adresse?.replace(' SUISSE', '') ?? 'Rue du Tir 2 - 1204 Genève',
    anneeConstruction: '2024',
    occupeDesLe: '31.12.2024',
    domicilePrincipal: 'oui',
    repartitionNicolas: '',
    repartitionAutres: '',
    exoneration: 'non',
    capitalJanvier: "805'000",
    sortiFortune: 'non',
    capitalDecembre: '',
    abattement: '12',
    valeurLocativeBrute: '',
    reductionValeurLocative: '',
    deduireReels: false,
    iicImpotsFonciers: '161',
    assuranceBatiment: '',
    chargesPPE: '',
    versementFondsRenovation: '',
    taxesEpurationEaux: '',
    fraisEntretienJardin: '',
    modeDeductionICC: '',
    modeDeductionIFD: '',
    ...(existing?.data as Partial<FormData> | undefined),
  };

  const [formData, setFormData] = useState<FormData>(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData | 'repartitionTotal', boolean>>>({});
  const [validatedSteps, setValidatedSteps] = useState<Set<number>>(
    new Set((existing?.data as Record<string, unknown> | undefined)?.validatedSteps as number[] | undefined ?? [])
  );

  type FraisEntretien = {
    id: number;
    dateFacture: string;
    entreprise: string;
    nature: string;
    typeTravaux: string;
    type: 'ENT' | 'ECO' | 'FAPA' | 'AUT';
    montant: number;
  };
  const [fraisEntretiens, setFraisEntretiens] = useState<FraisEntretien[]>([]);
  const [editingFrais, setEditingFrais] = useState<FraisEntretien | null>(null);
  const [fraisDialogOpen, setFraisDialogOpen] = useState(false);
  const [natureSearchOpen, setNatureSearchOpen] = useState(false);
  const [natureSearchQuery, setNatureSearchQuery] = useState('');
  const [fraisErrors, setFraisErrors] = useState<Partial<Record<'dateFacture' | 'entreprise' | 'nature' | 'type' | 'montant', boolean>>>({});

  const NATURES_TRAVAUX: { designation: string; type: FraisEntretien['type']; keywords: string[] }[] = [
    // ENT — Entretien
    { designation: 'Peinture intérieure des murs et plafonds', type: 'ENT', keywords: ['peinture', 'murs', 'plafond', 'intérieur'] },
    { designation: 'Réparation de plomberie / fuite d\'eau', type: 'ENT', keywords: ['plomberie', 'fuite', 'eau', 'tuyau', 'réparation'] },
    { designation: 'Remplacement de stores existants', type: 'ENT', keywords: ['stores', 'volets', 'remplacement'] },
    { designation: 'Entretien annuel de la chaudière', type: 'ENT', keywords: ['chaudière', 'chauffage', 'entretien', 'révision'] },
    { designation: 'Ramonage de cheminée', type: 'ENT', keywords: ['ramonage', 'cheminée', 'feu'] },
    { designation: 'Réparation de toiture / tuiles', type: 'ENT', keywords: ['toiture', 'toit', 'tuiles', 'réparation'] },
    { designation: 'Entretien du jardin et taille de haies', type: 'ENT', keywords: ['jardin', 'haie', 'taille', 'extérieur', 'jardinage'] },
    { designation: 'Remplacement de robinetterie', type: 'ENT', keywords: ['robinet', 'robinetterie', 'salle de bain', 'cuisine'] },
    // ECO — Économie d'énergie
    { designation: 'Installation de panneaux solaires photovoltaïques', type: 'ECO', keywords: ['solaire', 'photovoltaïque', 'panneaux', 'énergie'] },
    { designation: 'Pose de pompe à chaleur', type: 'ECO', keywords: ['pompe', 'chaleur', 'pac', 'énergie', 'chauffage'] },
    { designation: 'Isolation thermique de la façade', type: 'ECO', keywords: ['isolation', 'thermique', 'façade', 'énergie'] },
    { designation: 'Remplacement des fenêtres par triple vitrage', type: 'ECO', keywords: ['fenêtres', 'vitrage', 'triple', 'isolation', 'énergie'] },
    { designation: 'Installation d\'un chauffe-eau solaire', type: 'ECO', keywords: ['chauffe-eau', 'solaire', 'eau chaude', 'énergie'] },
    { designation: 'Isolation de la toiture', type: 'ECO', keywords: ['isolation', 'toiture', 'toit', 'énergie'] },
    // FAPA — Frais à plus-value
    { designation: 'Construction d\'une véranda', type: 'FAPA', keywords: ['véranda', 'extension', 'construction'] },
    { designation: 'Aménagement des combles', type: 'FAPA', keywords: ['combles', 'aménagement', 'grenier', 'extension'] },
    { designation: 'Installation d\'une piscine', type: 'FAPA', keywords: ['piscine', 'bassin', 'extérieur'] },
    { designation: 'Création d\'une nouvelle salle de bain', type: 'FAPA', keywords: ['salle de bain', 'sanitaire', 'création', 'nouvelle'] },
    { designation: 'Construction d\'un garage', type: 'FAPA', keywords: ['garage', 'construction', 'parking'] },
    // AUT — Autres
    { designation: 'Frais d\'administration de la PPE', type: 'AUT', keywords: ['ppe', 'administration', 'gérance', 'régie'] },
    { designation: 'Honoraires d\'architecte', type: 'AUT', keywords: ['architecte', 'honoraires', 'plans'] },
    { designation: 'Frais de notaire pour acte', type: 'AUT', keywords: ['notaire', 'acte', 'juridique'] },
    { designation: 'Expertise / évaluation immobilière', type: 'AUT', keywords: ['expertise', 'évaluation', 'estimation'] },
  ];

  const filteredNatures = NATURES_TRAVAUX.filter((n) => {
    const q = natureSearchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      n.designation.toLowerCase().includes(q) ||
      n.keywords.some((k) => k.toLowerCase().includes(q)) ||
      n.type.toLowerCase().includes(q)
    );
  });

  const selectNature = (n: { designation: string; type: FraisEntretien['type'] }) => {
    if (!editingFrais) return;
    setEditingFrais({ ...editingFrais, nature: n.designation, type: n.type });
    setNatureSearchOpen(false);
    setNatureSearchQuery('');
  };

  const openEditFrais = (f: FraisEntretien) => {
    setEditingFrais({ ...f });
    setFraisErrors({});
    setFraisDialogOpen(true);
  };
  const openAddFrais = () => {
    const newId = fraisEntretiens.length > 0 ? Math.max(...fraisEntretiens.map((f) => f.id)) + 1 : 1;
    setEditingFrais({
      id: newId,
      dateFacture: '',
      entreprise: '',
      nature: '',
      typeTravaux: '',
      type: 'ENT',
      montant: 0,
    });
    setFraisErrors({});
    setFraisDialogOpen(true);
  };
  const saveFrais = () => {
    if (!editingFrais) return;
    const newErrors: typeof fraisErrors = {};
    const missing: string[] = [];
    if (!editingFrais.dateFacture.trim()) { newErrors.dateFacture = true; missing.push('Date de facture'); }
    else if (!/^\d{2}\.\d{2}\.\d{4}$/.test(editingFrais.dateFacture.trim())) { newErrors.dateFacture = true; missing.push('Date de facture (format JJ.MM.AAAA)'); }
    if (!editingFrais.entreprise.trim()) { newErrors.entreprise = true; missing.push('Entreprise'); }
    if (!editingFrais.nature.trim()) { newErrors.nature = true; missing.push('Nature'); }
    if (!editingFrais.type) { newErrors.type = true; missing.push('Type de travaux'); }
    if (!editingFrais.montant || editingFrais.montant <= 0) { newErrors.montant = true; missing.push('Montant des travaux'); }
    if (Object.values(newErrors).some(Boolean)) {
      setFraisErrors(newErrors);
      toast.error('Veuillez compléter les champs obligatoires', {
        description: missing.join(', '),
      });
      return;
    }
    setFraisEntretiens((list) => {
      const exists = list.some((f) => f.id === editingFrais.id);
      if (exists) {
        return list.map((f) => (f.id === editingFrais.id ? editingFrais : f));
      }
      return [...list, editingFrais];
    });
    setFraisDialogOpen(false);
    setEditingFrais(null);
    setFraisErrors({});
    toast.success('Frais d\'entretien enregistrés');
  };
  const deleteFrais = (id: number) =>
    setFraisEntretiens((list) => list.filter((f) => f.id !== id));

  const formatDateMask = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 8);
    if (digits.length <= 2) return digits;
    if (digits.length <= 4) return `${digits.slice(0, 2)}.${digits.slice(2)}`;
    return `${digits.slice(0, 2)}.${digits.slice(2, 4)}.${digits.slice(4)}`;
  };

  useEffect(() => {
    setFormData(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingBienImmobilierId]);

  const update = <K extends keyof FormData>(key: K, value: FormData[K]) =>
    setFormData((d) => {
      setErrors((e) => ({ ...e, [key]: false, repartitionTotal: false }));
      return { ...d, [key]: value };
    });

  const total =
    (parseFloat(formData.repartitionNicolas) || 0) +
    (parseFloat(formData.repartitionAutres) || 0);

  const parseChf = (v: string) => parseFloat(v.replace(/['\s]/g, '')) || 0;
  const formatChf = (n: number) =>
    Math.round(n).toLocaleString('fr-CH').replace(/\u202F|\u00A0/g, "'");
  const capitalApresAbattement =
    formData.sortiFortune === 'non'
      ? parseChf(formData.capitalDecembre) * (1 - (parseFloat(formData.abattement) || 0) / 100)
      : 0;
  const valeurLocativeICC =
    parseChf(formData.valeurLocativeBrute) * 0.88;

  const sousTotalReels =
    parseChf(formData.iicImpotsFonciers) +
    parseChf(formData.assuranceBatiment) +
    parseChf(formData.chargesPPE) +
    parseChf(formData.versementFondsRenovation) +
    parseChf(formData.taxesEpurationEaux) +
    parseChf(formData.fraisEntretienJardin);
  const sousTotalParType = (t: FraisEntretien['type']) =>
    fraisEntretiens.filter((f) => f.type === t).reduce((sum, f) => sum + f.montant, 0);
  const autresFraisReels = fraisEntretiens.reduce((sum, f) => sum + f.montant, 0);
  const totalFraisReels = sousTotalReels + autresFraisReels;
  const baseValeurLocative = parseChf(formData.valeurLocativeBrute);
  const forfaitICC = Math.round(baseValeurLocative * 0.15);
  const forfaitIFD = Math.round(baseValeurLocative * 0.10);

  const validateStep1 = () => {
    const requiredKeys: (keyof FormData)[] = [
      'typePossession',
      'pays',
      'canton',
      'commune',
      'communeCadastrale',
      'parcelle',
      'adresse',
      'anneeConstruction',
      'occupeDesLe',
      'domicilePrincipal',
      'repartitionNicolas',
      'repartitionAutres',
      'exoneration',
    ];
    const newErrors: Partial<Record<keyof FormData | 'repartitionTotal', boolean>> = {};
    const missing: string[] = [];
    const labels: Partial<Record<keyof FormData, string>> = {
      typePossession: 'Je possédais un bien immobilier',
      pays: 'Pays',
      canton: 'Canton',
      commune: 'Commune',
      communeCadastrale: 'Commune cadastrale',
      parcelle: 'Parcelle',
      adresse: 'Adresse',
      anneeConstruction: 'Année de construction',
      occupeDesLe: 'Occupé dès le',
      domicilePrincipal: 'Domicile principal au 31 décembre 2026',
      repartitionNicolas: 'Répartition - Nicolas',
      repartitionAutres: 'Répartition - Autres personnes',
      exoneration: 'Exonération fiscale',
    };
    requiredKeys.forEach((k) => {
      if (!formData[k] || !String(formData[k]).trim()) {
        newErrors[k] = true;
        missing.push(labels[k]!);
      }
    });

    if (
      !newErrors.anneeConstruction &&
      !/^\d{4}$/.test(formData.anneeConstruction)
    ) {
      newErrors.anneeConstruction = true;
      missing.push('Année de construction (format AAAA)');
    }
    if (
      !newErrors.occupeDesLe &&
      !/^\d{2}\.\d{2}\.\d{4}$/.test(formData.occupeDesLe)
    ) {
      newErrors.occupeDesLe = true;
      missing.push('Occupé dès le (format JJ.MM.AAAA)');
    }
    if (
      !newErrors.repartitionNicolas &&
      !newErrors.repartitionAutres &&
      total !== 100
    ) {
      newErrors.repartitionTotal = true;
      newErrors.repartitionNicolas = true;
      newErrors.repartitionAutres = true;
      missing.push('Répartition de la propriété (total doit être 100%)');
    }

    if (Object.values(newErrors).some(Boolean)) {
      setErrors(newErrors);
      toast.error('Veuillez compléter les champs obligatoires', {
        description: missing.slice(0, 5).join(', ') + (missing.length > 5 ? '…' : ''),
      });
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    const newErrors: Partial<Record<keyof FormData | 'repartitionTotal', boolean>> = {};
    const missing: string[] = [];
    const required: { key: keyof FormData; label: string }[] = [
      { key: 'sortiFortune', label: 'Bien sorti de la fortune' },
      { key: 'capitalDecembre', label: 'Capital au 31 décembre 2026' },
      { key: 'valeurLocativeBrute', label: 'Valeur locative brute (IFD)' },
    ];
    required.forEach(({ key, label }) => {
      if (!formData[key] || !String(formData[key]).trim()) {
        newErrors[key] = true;
        missing.push(label);
      }
    });
    if (!newErrors.capitalDecembre && parseChf(formData.capitalDecembre) <= 0) {
      newErrors.capitalDecembre = true;
      missing.push('Capital au 31 décembre 2026 (montant invalide)');
    }
    if (!newErrors.valeurLocativeBrute && parseChf(formData.valeurLocativeBrute) <= 0) {
      newErrors.valeurLocativeBrute = true;
      missing.push('Valeur locative brute (montant invalide)');
    }
    if (Object.values(newErrors).some(Boolean)) {
      setErrors((e) => ({ ...e, ...newErrors }));
      toast.error('Veuillez compléter les champs obligatoires', {
        description: missing.join(', '),
      });
      return false;
    }
    return true;
  };

  const persist = (allValidated: boolean) => {
    const payload = {
      designation: existing?.designation ?? 'Résidence principal',
      adresse: `${formData.adresse}${formData.pays === 'Suisse' ? ' SUISSE' : ''}`,
      hasError: !allValidated,
      data: { ...formData, validatedSteps: Array.from(validatedSteps) },
    };
    if (isEditing && editingBienImmobilierId !== null) {
      updateBienImmobilier(editingBienImmobilierId, payload);
    } else {
      addBienImmobilier({ id: Date.now(), ...payload });
    }
  };

  const handleContinuer = () => {
    if (currentStep === 1) {
      if (!validateStep1()) return;
      const next = new Set(validatedSteps);
      next.add(1);
      setValidatedSteps(next);
      setCurrentStep(2);
      return;
    }
    if (currentStep === 2) {
      if (!validateStep2()) return;
      const next = new Set(validatedSteps);
      next.add(2);
      setValidatedSteps(next);
      setCurrentStep(3);
      return;
    }
    if (currentStep === 3) {
      const next = new Set(validatedSteps);
      next.add(3);
      setValidatedSteps(next);
      setCurrentStep(4);
      return;
    }
    if (currentStep === 4) {
      const next = new Set(validatedSteps);
      next.add(4);
      setValidatedSteps(next);
      const allDone = [1, 2, 3, 4].every((s) => next.has(s));
      persist(allDone);
      onNavigate('fortune-biens-immobiliers-list');
      return;
    }
  };

  const SelectInput = ({
    value,
    onChange,
    options,
    error,
  }: {
    value: string;
    onChange: (v: string) => void;
    options: string[];
    error?: boolean;
  }) => (
    <div className={`ge-input !p-0 flex items-center ${error ? '!border-destructive !border-2' : ''}`}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-2.5 text-sm"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <>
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
        <div className="w-[260px] flex-shrink-0">
          <button
            className="flex items-center gap-2 text-ge-primary text-sm mb-6 hover:underline"
            onClick={() => onNavigate('fortune-biens-immobiliers-list')}
          >
            <MIcon name="arrow_back" size={16} /> Voir les étapes principales
          </button>
          <h3 className="text-lg font-bold mb-6">
            {isEditing ? 'Modifier le bien immobilier' : 'Ajouter un bien immobilier'}
          </h3>

          <div className="flex flex-col gap-1">
            {INTERNAL_STEPS.map((step, i) => {
              const active = step.id === currentStep;
              const validated = validatedSteps.has(step.id);
              const disabled = step.id > currentStep && !validated;
              return (
                <div key={step.id}>
                  <button
                    // onClick={() => !disabled && setCurrentStep(step.id)}
                    disabled={disabled}
                    className={`w-full text-left flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                      active ? 'bg-ge-primary-container text-ge-primary' : ''
                    } ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-ge-surface-container'}`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0 ${
                        validated
                          ? 'bg-ge-primary text-ge-on-primary'
                          : active
                          ? 'bg-ge-primary text-ge-on-primary'
                          : 'border border-ge-outline text-ge-on-surface-variant'
                      }`}
                    >
                      {validated ? <MIcon name="check" size={14} /> : step.id}
                    </div>
                    <span className="text-sm">{step.label}</span>
                  </button>
                  {i < INTERNAL_STEPS.length - 1 && (
                    <div className="w-px h-2 bg-ge-outline-variant ml-6" />
                  )}
                </div>
              );
            })}
          </div>

          <button
            className="ge-btn-outline mt-6 text-sm"
            onClick={() => onNavigate('fortune-biens-immobiliers-list')}
          >
            Quitter
          </button>
        </div>

        <div className="flex-1 ge-card">
          <p className="text-sm text-ge-on-surface-variant mb-1">
            {isEditing ? 'Modifier un bien immobilier' : 'Ajouter un bien immobilier'}
          </p>
          <h2 className="text-2xl font-bold mb-4">
            {INTERNAL_STEPS.find((s) => s.id === currentStep)?.label}
          </h2>
          <hr className="mb-6 border-ge-outline-variant" />

          {currentStep === 1 && (
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-2">Je possédais un bien immobilier:</label>
              <SelectInput
                value={formData.typePossession}
                onChange={(v) => update('typePossession', v)}
                options={["que j'occupais", 'que je louais', 'que je mettais à disposition gratuitement']}
                error={errors.typePossession}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Pays</label>
              <SelectInput
                value={formData.pays}
                onChange={(v) => update('pays', v)}
                options={['Suisse', 'France', 'Allemagne', 'Italie', 'Autre']}
                error={errors.pays}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Canton</label>
              <SelectInput
                value={formData.canton}
                onChange={(v) => update('canton', v)}
                options={['Genève', 'Vaud', 'Valais', 'Fribourg', 'Neuchâtel', 'Berne']}
                error={errors.canton}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Commune</label>
              <SelectInput
                value={formData.commune}
                onChange={(v) => update('commune', v)}
                options={['Genève', 'Carouge', 'Lancy', 'Vernier', 'Meyrin']}
                error={errors.commune}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Commune cadastrale</label>
              <SelectInput
                value={formData.communeCadastrale}
                onChange={(v) => update('communeCadastrale', v)}
                options={['Genève-Cité', 'Genève-Plainpalais', 'Genève-Eaux-Vives', 'Genève-Petit-Saconnex']}
                error={errors.communeCadastrale}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Parcelle</label>
              <input
                type="text"
                value={formData.parcelle}
                onChange={(e) => update('parcelle', e.target.value)}
                className={`ge-input w-full ${errors.parcelle ? '!border-destructive !border-2' : ''}`}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Adresse</label>
              <input
                type="text"
                value={formData.adresse}
                onChange={(e) => update('adresse', e.target.value)}
                className={`ge-input w-full ${errors.adresse ? '!border-destructive !border-2' : ''}`}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Année de construction</label>
              <div className={`ge-input !p-0 flex items-center ${errors.anneeConstruction ? '!border-destructive !border-2' : ''}`}>
                <input
                  type="text"
                  value={formData.anneeConstruction}
                  onChange={(e) => update('anneeConstruction', e.target.value)}
                  className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-2.5 text-sm"
                />
                <MIcon name="calendar_today" size={18} className="text-ge-on-surface-variant pr-2" />
              </div>
              <p className="text-xs text-ge-on-surface-variant mt-1">Format: AAAA</p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Occupé dès le</label>
              <div className={`ge-input !p-0 flex items-center ${errors.occupeDesLe ? '!border-destructive !border-2' : ''}`}>
                <input
                  type="text"
                  value={formData.occupeDesLe}
                  onChange={(e) => update('occupeDesLe', e.target.value)}
                  className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-2.5 text-sm"
                />
                <MIcon name="calendar_today" size={18} className="text-ge-on-surface-variant pr-2" />
              </div>
              <p className="text-xs text-ge-on-surface-variant mt-1">Format: JJ.MM.AAAA</p>
            </div>

            <div>
              <label className={`block text-sm font-medium mb-3 ${errors.domicilePrincipal ? 'text-destructive' : ''}`}>
                Est-ce que ce bien immobilier était votre domicile principal au 31 décembre 2026 ?
              </label>
              <div className="flex flex-col gap-2">
                {['oui', 'non'].map((v) => (
                  <label key={v} className="flex items-center gap-2 cursor-pointer text-sm">
                    <input
                      type="radio"
                      name="domicilePrincipal"
                      value={v}
                      checked={formData.domicilePrincipal === v}
                      onChange={(e) => update('domicilePrincipal', e.target.value)}
                      className="accent-ge-primary"
                    />
                    <span className="capitalize">{v === 'oui' ? 'Oui' : 'Non'}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className={`block text-sm font-medium mb-3 ${errors.repartitionTotal ? 'text-destructive' : ''}`}>
                Répartition de la propriété:
              </label>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-2">Nicolas</label>
                  <div className={`ge-input !p-0 flex items-center ${errors.repartitionNicolas ? '!border-destructive !border-2' : ''}`}>
                    <input
                      type="text"
                      value={formData.repartitionNicolas}
                      onChange={(e) => update('repartitionNicolas', e.target.value)}
                      className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-2.5 text-right text-sm"
                    />
                    <span className="px-3 py-2 text-sm text-ge-on-surface-variant border-l border-ge-outline-variant">
                      %
                    </span>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-2">Autres personnes</label>
                  <div className={`ge-input !p-0 flex items-center ${errors.repartitionAutres ? '!border-destructive !border-2' : ''}`}>
                    <input
                      type="text"
                      value={formData.repartitionAutres}
                      onChange={(e) => update('repartitionAutres', e.target.value)}
                      className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-2.5 text-right text-sm"
                    />
                    <span className="px-3 py-2 text-sm text-ge-on-surface-variant border-l border-ge-outline-variant">
                      %
                    </span>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-2">Total</label>
                  <div className="ge-input !p-0 flex items-center !bg-ge-surface-container-high !border-0">
                    <input
                      type="text"
                      value={total ? total.toString() : ''}
                      disabled
                      className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-2.5 text-right text-sm ge-disabled-text"
                    />
                    <span className="px-3 py-2 text-sm ge-disabled-text">%</span>
                  </div>
                </div>
              </div>
              {errors.repartitionTotal && (
                <p className="text-xs text-destructive mt-2">Le total doit être égal à 100%.</p>
              )}
            </div>

            <div>
              <label className={`block text-sm font-medium mb-3 ${errors.exoneration ? 'text-destructive' : ''}`}>
                Votre bien immobilier bénéficie-t-il d'une exonération fiscale ?
              </label>
              <div className="flex flex-col gap-2">
                {['oui', 'non'].map((v) => (
                  <label key={v} className="flex items-center gap-2 cursor-pointer text-sm">
                    <input
                      type="radio"
                      name="exoneration"
                      value={v}
                      checked={formData.exoneration === v}
                      onChange={(e) => update('exoneration', e.target.value)}
                      className="accent-ge-primary"
                    />
                    <span>{v === 'oui' ? 'Oui' : 'Non'}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
          )}

          {currentStep === 2 && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold">Fortune</h3>

            <div>
              <label className="block text-sm font-medium mb-2">
                Capital selon estimation / estimation fiscale au 1er janvier 2026
              </label>
              <div className="ge-input !p-0 flex items-center !bg-ge-surface-container-high !border-0">
                <input
                  type="text"
                  value={formData.capitalJanvier}
                  disabled
                  className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-2.5 text-right text-sm ge-disabled-text"
                />
                <span className="px-3 py-2 text-sm ge-disabled-text">CHF</span>
              </div>
            </div>

            <div>
              <label className={`block text-sm font-medium mb-3 ${errors.sortiFortune ? 'text-destructive' : ''}`}>
                Ce bien est-il sorti de votre fortune au cours de l'année (vente, donation, leg)?
              </label>
              <div className="flex flex-col gap-2">
                {['oui', 'non'].map((v) => (
                  <label key={v} className="flex items-center gap-2 cursor-pointer text-sm">
                    <input
                      type="radio"
                      name="sortiFortune"
                      value={v}
                      checked={formData.sortiFortune === v}
                      onChange={(e) => update('sortiFortune', e.target.value)}
                      className="accent-ge-primary"
                    />
                    <span>{v === 'oui' ? 'Oui' : 'Non'}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Capital selon estimation / estimation fiscale au 31 décembre 2026
              </label>
              <div className={`ge-input !p-0 flex items-center ${errors.capitalDecembre ? '!border-destructive !border-2' : ''}`}>
                <input
                  type="text"
                  value={formData.capitalDecembre}
                  onChange={(e) => update('capitalDecembre', e.target.value)}
                  className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-2.5 text-right text-sm"
                />
                <span className="px-3 py-2 text-sm text-ge-on-surface-variant border-l border-ge-outline-variant">CHF</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Abattement</label>
              <div className="ge-input !p-0 flex items-center !bg-ge-surface-container-high !border-0">
                <input
                  type="text"
                  value={formData.abattement}
                  disabled
                  className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-2.5 text-right text-sm ge-disabled-text"
                />
                <span className="px-3 py-2 text-sm ge-disabled-text">%</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Capital après abattement</label>
              <div className="ge-input !p-0 flex items-center !bg-ge-surface-container-high !border-0">
                <input
                  type="text"
                  value={capitalApresAbattement ? formatChf(capitalApresAbattement) : ''}
                  disabled
                  className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-2.5 text-right text-sm ge-disabled-text"
                />
                <span className="px-3 py-2 text-sm ge-disabled-text">CHF</span>
              </div>
            </div>

            <hr className="border-ge-outline-variant" />

            <h3 className="text-lg font-bold">Revenus</h3>

            <div>
              <label className="block text-sm font-medium mb-2">Valeur locative brute (IFD)</label>
              <div className={`ge-input !p-0 flex items-center ${errors.valeurLocativeBrute ? '!border-destructive !border-2' : ''}`}>
                <input
                  type="text"
                  value={formData.valeurLocativeBrute}
                  onChange={(e) => update('valeurLocativeBrute', e.target.value)}
                  className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-2.5 text-right text-sm"
                />
                <span className="px-3 py-2 text-sm text-ge-on-surface-variant border-l border-ge-outline-variant">CHF</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Valeur locative après abattement (ICC)</label>
              <div className="ge-input !p-0 flex items-center !bg-ge-surface-container-high !border-0">
                <input
                  type="text"
                  value={valeurLocativeICC ? formatChf(valeurLocativeICC) : ''}
                  disabled
                  className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-2.5 text-right text-sm ge-disabled-text"
                />
                <span className="px-3 py-2 text-sm ge-disabled-text">CHF</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Réduction de la valeur locative après application du taux d'effort  (optionnel)
              </label>
              <div className="ge-input !p-0 flex items-center">
                <input
                  type="text"
                  value={formData.reductionValeurLocative}
                  onChange={(e) => update('reductionValeurLocative', e.target.value)}
                  className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-2.5 text-right text-sm"
                />
                <span className="px-3 py-2 text-sm text-ge-on-surface-variant border-l border-ge-outline-variant">CHF</span>
              </div>
            </div>
          </div>
          )}

          {currentStep === 3 && (
          <div className="space-y-6">
            <p className="text-sm text-ge-on-surface-variant -mt-2">
              Vous avez le choix entre déduire vos frais d'entretien réels ou au forfait.
            </p>

            <h3 className="text-lg font-bold">Vos frais d'entretiens au forfait</h3>

            <div className="grid grid-cols-[1fr_auto_auto] gap-x-6 gap-y-3 items-center">
              <div />
              <span className="text-sm font-medium text-ge-on-surface-variant text-center w-40">ICC</span>
              <span className="text-sm font-medium text-ge-on-surface-variant text-center w-40">IFD</span>

              <label className="text-sm font-medium">Pourcentage admis pour la déduction forfaitaire</label>
              <div className="ge-input !p-0 flex items-center !bg-ge-surface-container-high !border-0 w-40">
                <input type="text" value="15" disabled className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-2.5 text-right text-sm ge-disabled-text" />
                <span className="px-3 py-2 text-sm ge-disabled-text">%</span>
              </div>
              <div className="ge-input !p-0 flex items-center !bg-ge-surface-container-high !border-0 w-40">
                <input type="text" value="10" disabled className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-2.5 text-right text-sm ge-disabled-text" />
                <span className="px-3 py-2 text-sm ge-disabled-text">%</span>
              </div>

              <label className="text-sm font-medium">Montant de déduction forfaitaire</label>
              <div className="ge-input !p-0 flex items-center !bg-ge-surface-container-high !border-0 w-40">
                <input type="text" value={forfaitICC ? formatChf(forfaitICC) : ''} disabled className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-2.5 text-right text-sm ge-disabled-text" />
                <span className="px-3 py-2 text-sm ge-disabled-text">CHF</span>
              </div>
              <div className="ge-input !p-0 flex items-center !bg-ge-surface-container-high !border-0 w-40">
                <input type="text" value={forfaitIFD ? formatChf(forfaitIFD) : ''} disabled className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-2.5 text-right text-sm ge-disabled-text" />
                <span className="px-3 py-2 text-sm ge-disabled-text">CHF</span>
              </div>
            </div>

            <label className="flex items-center gap-3 cursor-pointer text-sm pt-2">
              <input
                type="checkbox"
                checked={formData.deduireReels}
                onChange={(e) => update('deduireReels', e.target.checked)}
                className="w-5 h-5 accent-ge-primary"
              />
              <span>Je choisis de déduire mes frais d'entretien réels</span>
            </label>

            {formData.deduireReels && (
              <>
                <hr className="border-ge-outline-variant" />

                <h3 className="text-lg font-bold">Vos frais d'entretien réels</h3>

                {[
                  { key: 'iicImpotsFonciers', label: 'Impôt immobilier complémentaire (IIC) ou Impôts fonciers', disabled: true },
                  { key: 'assuranceBatiment', label: 'Assurance bâtiment' },
                  { key: 'chargesPPE', label: 'Charges PPE (hors chauffage)' },
                  { key: 'versementFondsRenovation', label: 'Versement au fonds de rénovation pour la période fiscale 2026' },
                  { key: 'taxesEpurationEaux', label: "Taxes d'épuration des eaux" },
                  { key: 'fraisEntretienJardin', label: "Frais d'entretien du jardin" },
                ].map((field) => (
                  <div key={field.key} className="grid grid-cols-[1fr_auto] gap-6 items-center">
                    <label className={`text-sm font-medium ${errors[field.key as keyof FormData] ? 'text-destructive' : ''}`}>{field.label}</label>
                    <div className={`ge-input !p-0 flex items-center w-80 ${field.disabled ? '!bg-ge-surface-container-high !border-0' : ''} ${errors[field.key as keyof FormData] ? '!border-destructive !border-2' : ''}`}>
                      <input
                        type="text"
                        value={formData[field.key as keyof FormData] as string}
                        onChange={(e) => update(field.key as keyof FormData, e.target.value as never)}
                        disabled={field.disabled}
                        className={`flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-2.5 text-right text-sm ${field.disabled ? 'ge-disabled-text' : ''}`}
                      />
                      <span className={`px-3 py-2 text-sm ${field.disabled ? 'ge-disabled-text' : 'text-ge-on-surface-variant border-l border-ge-outline-variant'}`}>CHF</span>
                    </div>
                  </div>
                ))}

                <div className="grid grid-cols-[1fr_auto] gap-6 items-center pt-2 border-t border-ge-outline-variant">
                  <label className="text-sm font-medium">Sous total</label>
                  <div className="ge-input !p-0 flex items-center !bg-ge-surface-container-high !border-0 w-80">
                    <input type="text" value={sousTotalReels ? formatChf(sousTotalReels) : ''} disabled className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-2.5 text-right text-sm ge-disabled-text" />
                    <span className="px-3 py-2 text-sm ge-disabled-text">CHF</span>
                  </div>
                </div>

                <hr className="border-ge-outline-variant" />

                <div>
                  <h3 className="text-lg font-bold mb-1">Autres frais d'entretien réels</h3>
                  <p className="text-sm text-ge-on-surface-variant mb-4">
                    En plus des frais d'entretien standards, vous pouvez saisir d'autres frais d'entretien.
                  </p>

                  {fraisEntretiens.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-6 text-center text-ge-on-surface-variant">
                      <p className="text-sm text-ge-on-surface-variant">
                        Aucun frais d'entretien saisi
                      </p>
                    </td>
                  </tr>
                ) : (

                  <div className="border border-ge-outline-variant rounded-lg overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-ge-surface-container">
                        <tr>
                          <th className="px-3 py-2 text-left font-medium">Etat</th>
                          <th className="px-3 py-2 text-left font-medium">Date facture</th>
                          <th className="px-3 py-2 text-left font-medium">Entreprise</th>
                          <th className="px-3 py-2 text-left font-medium">Nature des travaux</th>
                          <th className="px-3 py-2 text-right font-medium">ECO</th>
                          <th className="px-3 py-2 text-right font-medium">ENT</th>
                          <th className="px-3 py-2 text-right font-medium">FAPA</th>
                          <th className="px-3 py-2 text-right font-medium">AUT</th>
                          <th className="px-3 py-2 text-right font-medium">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {fraisEntretiens.map((f) => (
                          <tr key={f.id} className="border-t border-ge-outline-variant">
                            <td className="px-3 py-3"><MIcon name="check" size={18} className="text-ge-success" /></td>
                            <td className="px-3 py-3">{f.dateFacture}</td>
                            <td className="px-3 py-3">{f.entreprise}</td>
                            <td className="px-3 py-3">{f.nature}</td>
                            <td className="px-3 py-3 text-right">{f.type === 'ECO' ? formatChf(f.montant) : '—'}</td>
                            <td className="px-3 py-3 text-right">{f.type === 'ENT' ? formatChf(f.montant) : '—'}</td>
                            <td className="px-3 py-3 text-right">{f.type === 'FAPA' ? formatChf(f.montant) : '—'}</td>
                            <td className="px-3 py-3 text-right">{f.type === 'AUT' ? formatChf(f.montant) : '—'}</td>
                            <td className="px-3 py-3 text-right">
                              <div className="flex justify-end gap-2 text-ge-primary">
                                <button onClick={() => deleteFrais(f.id)} aria-label="Supprimer"><MIcon name="delete" size={18} /></button>
                                <button onClick={() => openEditFrais(f)} aria-label="Modifier"><MIcon name="edit" size={18} /></button>
                              </div>
                            </td>
                          </tr>
                        ))}
                        <tr className="border-t border-ge-outline-variant bg-ge-surface-container/50">
                          <td className="px-3 py-3 font-medium" colSpan={4}>Sous total des autres frais réels</td>
                          <td className="px-3 py-3 text-right font-medium">{formatChf(sousTotalParType('ECO'))}</td>
                          <td className="px-3 py-3 text-right font-medium">{formatChf(sousTotalParType('ENT'))}</td>
                          <td className="px-3 py-3 text-right font-medium">{formatChf(sousTotalParType('FAPA'))}</td>
                          <td className="px-3 py-3 text-right font-medium">{formatChf(sousTotalParType('AUT'))}</td>
                          <td />
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  )}

                  <button className="ge-btn-outline mt-4 text-sm inline-flex items-center gap-2" onClick={openAddFrais}>
                    <MIcon name="add" size={16} /> Ajouter d'autres frais d'entretien
                  </button>
                </div>

                <div className="grid grid-cols-[1fr_auto] gap-6 items-center">
                  <label className="text-sm font-medium">Montant total des frais d'entretien réels</label>
                  <div className="ge-input !p-0 flex items-center !bg-ge-surface-container-high !border-0 w-80">
                    <input type="text" value={totalFraisReels ? formatChf(totalFraisReels) : ''} disabled className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-2.5 text-right text-sm ge-disabled-text" />
                    <span className="px-3 py-2 text-sm ge-disabled-text">CHF</span>
                  </div>
                </div>

                <hr className="border-ge-outline-variant" />

                <h3 className="text-lg font-bold">Récapitulatif des frais d'entretien</h3>
                <p className="text-sm text-ge-on-surface-variant -mt-3">
                  Veuillez sélectionner pour l'ICC et pour l'IFD, le mode de déduction des frais choisi:
                </p>

                {(['ICC', 'IFD'] as const).map((mode) => {
                  const key = mode === 'ICC' ? 'modeDeductionICC' : 'modeDeductionIFD';
                  const forfait = mode === 'ICC' ? forfaitICC : forfaitIFD;
                  return (
                    <div key={mode} className="grid grid-cols-[120px_1fr_1fr] gap-4 items-start">
                      <span className={`text-sm font-medium pt-2 ${errors[key as keyof FormData] ? 'text-destructive' : ''}`}>Montant {mode}</span>
                      {(['forfaitaire', 'reelle'] as const).map((opt) => (
                        <div key={opt} className="space-y-2">
                          <label className="flex items-center gap-2 cursor-pointer text-sm">
                            <input
                              type="radio"
                              name={key}
                              value={opt}
                              checked={formData[key as keyof FormData] === opt}
                              onChange={(e) => update(key as keyof FormData, e.target.value as never)}
                              className="accent-ge-primary"
                            />
                            <span>Montant de déduction {opt === 'forfaitaire' ? 'forfaitaire' : 'réelle'}</span>
                          </label>
                          <div className="ge-input !p-0 flex items-center !bg-ge-surface-container-high !border-0">
                            <input type="text" value={formatChf(opt === 'forfaitaire' ? forfait : totalFraisReels)} disabled className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-2.5 text-right text-sm ge-disabled-text" />
                            <span className="px-3 py-2 text-sm ge-disabled-text">CHF</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </>
            )}
          </div>
          )}

          {currentStep === 4 && (
          <div className="space-y-6">
            <p className="text-sm text-ge-on-surface-variant -mt-2">
              Déclarez ici les dettes hypothécaires et autres dettes liées à ce bien immobilier, ainsi que les intérêts versés durant l'année fiscale.
            </p>

            <div className="flex justify-end">
              <button className="ge-btn-outline text-sm inline-flex items-center gap-2" disabled>
                <MIcon name="add" size={16} /> Ajouter une dette
              </button>
            </div>

            <p className="text-sm text-ge-on-surface-variant">Aucune dette saisie</p>
          </div>
          )}

          <div className="flex justify-end gap-3 pt-6 mt-6 border-t border-ge-outline-variant">
            <button className="ge-btn-primary" onClick={handleContinuer}>
              {currentStep === 4 ? 'Retour à la liste' : 'Continuer'} <MIcon name="arrow_forward" size={16} />
            </button>
          </div>
        </div>

        {showHelp && (
          <HelpPanel title="Aide contextuelle">
            <p>
              Renseignez l'adresse, la commune cadastrale et la parcelle du bien. Indiquez si vous l'occupiez ou le louiez, et précisez la répartition de la propriété (total 100%). Ces données servent à calculer votre fortune immobilière et les revenus qui y sont liés.
            </p>
          </HelpPanel>
        )}
      </div>
    </div>

      <Dialog open={fraisDialogOpen} onOpenChange={setFraisDialogOpen}>
        <DialogContent className="max-w-xl bg-ge-surface-container">
          <DialogHeader>
            <DialogTitle>{editingFrais && fraisEntretiens.some((f) => f.id === editingFrais.id) ? 'Modifier des frais d\'entretien' : 'Ajouter des frais d\'entretien'}</DialogTitle>
            <DialogDescription>
              Vous pouvez ajouter les travaux que vous avez effectués sur votre bien immobilier, en saisissant chaque facture.
            </DialogDescription>
          </DialogHeader>

          {editingFrais && (
            <div className="space-y-5 py-2">
              <div>
                <label className={`text-sm font-medium block mb-1 ${fraisErrors.dateFacture ? 'text-destructive' : ''}`}>Date de facture</label>
                <div className={`flex items-center ${fraisErrors.dateFacture ? '!border-destructive !border-2' : ''}`}>
                  <input
                    type="text"
                    placeholder="JJ.MM.AAAA"
                    value={editingFrais.dateFacture}
                    inputMode="numeric"
                    maxLength={10}
                    onChange={(e) => { setEditingFrais({ ...editingFrais, dateFacture: formatDateMask(e.target.value) }); setFraisErrors((er) => ({ ...er, dateFacture: false })); }}
                    className="ge-input flex-1 bg-transparent border-0 outline-none px-3 py-2.5 text-sm"
                  />
                  <MIcon name="calendar_today" size={18} className="mr-3 text-ge-on-surface-variant" />
                </div>
                <p className="text-xs text-ge-on-surface-variant mt-1">JJ.MM.AAAA</p>
              </div>

              <div>
                <label className={`text-sm font-medium block mb-1 ${fraisErrors.entreprise ? 'text-destructive' : ''}`}>Entreprise</label>
                <div className={` ${fraisErrors.entreprise ? '!border-destructive !border-2' : ''}`}>
                  <input
                    type="text"
                    value={editingFrais.entreprise}
                    onChange={(e) => { setEditingFrais({ ...editingFrais, entreprise: e.target.value }); setFraisErrors((er) => ({ ...er, entreprise: false })); }}
                    className="ge-input w-full bg-transparent border-0 outline-none px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <hr className="border-ge-outline-variant" />

              <button
                type="button"
                className="ge-btn-outline text-sm inline-flex items-center gap-2"
                onClick={() => setNatureSearchOpen(true)}
              >
                <MIcon name="search" size={16} /> Rechercher la nature des travaux
              </button>

              <div>
                <label className={`text-sm font-medium block mb-1 ${fraisErrors.nature ? 'text-destructive' : ''}`}>Nature</label>
                <div className={` !bg-ge-surface-container-high ${fraisErrors.nature ? '!border-destructive !border-2' : ''}`}>
                  <input
                    type="text"
                    value={editingFrais.nature}
                    onChange={(e) => { setEditingFrais({ ...editingFrais, nature: e.target.value }); setFraisErrors((er) => ({ ...er, nature: false })); }}
                    className="ge-input w-full bg-transparent border-0 outline-none px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className={`text-sm font-medium block mb-1 ${fraisErrors.type ? 'text-destructive' : ''}`}>Type de travaux</label>
                <select
                  value={editingFrais.type}
                  onChange={(e) => { setEditingFrais({ ...editingFrais, type: e.target.value as FraisEntretien['type'] }); setFraisErrors((er) => ({ ...er, type: false })); }}
                  className={`ge-input w-full px-3 py-2.5 text-sm !bg-ge-surface-container-high ${fraisErrors.type ? '!border-destructive !border-2' : ''}`}
                >
                  <option value="ENT">ENT — Entretien</option>
                  <option value="ECO">ECO — Économie d'énergie</option>
                  <option value="FAPA">FAPA — Frais à plus-value</option>
                  <option value="AUT">AUT — Autres</option>
                </select>
              </div>

              <hr className="border-ge-outline-variant" />

              <div>
                <label className={`text-sm font-medium block mb-1 ${fraisErrors.montant ? 'text-destructive' : ''}`}>Montant des travaux</label>
                <div className={` flex items-center ${fraisErrors.montant ? '!border-destructive !border-2' : ''}`}>
                  <input
                    type="text"
                    value={editingFrais.montant ? formatChf(editingFrais.montant) : ''}
                    onChange={(e) => { setEditingFrais({ ...editingFrais, montant: parseChf(e.target.value) }); setFraisErrors((er) => ({ ...er, montant: false })); }}
                    className="ge-input flex-1 bg-transparent border-0 outline-none px-3 py-2.5 text-right text-sm"
                  />
                  <span className="px-3 py-2 text-sm text-ge-on-surface-variant">CHF</span>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <button className="ge-btn-outline" onClick={() => setFraisDialogOpen(false)}>Annuler</button>
            <button className="ge-btn-primary inline-flex items-center gap-2" onClick={saveFrais}>
              Enregistrer <MIcon name="arrow_forward" size={16} />
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={natureSearchOpen} onOpenChange={setNatureSearchOpen}>
        <DialogContent className="max-w-2xl bg-ge-surface-container">
          <DialogHeader>
            <DialogTitle>Recherche de nature de travaux</DialogTitle>
            <DialogDescription>
              Veuillez saisir une des informations suivantes pour retrouver la nature de travaux recherchée.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium block mb-1">Recherche par mot clé</label>
              <div className=" flex items-center !bg-ge-surface-container-high">
                <input
                  type="text"
                  value={natureSearchQuery}
                  onChange={(e) => setNatureSearchQuery(e.target.value)}
                  placeholder="ex : peinture, isolation, véranda…"
                  className="ge-input flex-1 bg-transparent border-0 outline-none px-3 py-2.5 text-sm"
                />
                {natureSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setNatureSearchQuery('')}
                    className="px-3 text-ge-on-surface-variant hover:text-ge-on-surface"
                    aria-label="Effacer"
                  >
                    <MIcon name="cancel" size={18} />
                  </button>
                )}
              </div>
            </div>

            <div>
              <p className="text-sm font-medium mb-2">Résultats de la recherche</p>
              <div className="border border-ge-outline-variant rounded-md overflow-hidden max-h-[400px] overflow-y-auto bg-ge-surface">
                <table className="w-full text-sm">
                  <thead className="bg-ge-surface-container-high sticky top-0">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium">Désignation</th>
                      <th className="px-3 py-2 text-left font-medium w-24">Type</th>
                      <th className="px-3 py-2 text-right font-medium w-32">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredNatures.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="px-3 py-6 text-center text-ge-on-surface-variant">
                          Aucun résultat
                        </td>
                      </tr>
                    ) : (
                      filteredNatures.map((n, i) => (
                        <tr key={i} className="border-t border-ge-outline-variant">
                          <td className="px-3 py-3">{n.designation}</td>
                          <td className="px-3 py-3 text-ge-on-surface-variant">{n.type}</td>
                          <td className="px-3 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => selectNature(n)}
                              className="text-ge-primary hover:underline font-medium"
                            >
                              Sélectionner
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-ge-on-surface-variant mt-2">
                {filteredNatures.length} résultat{filteredNatures.length > 1 ? 's' : ''}
              </p>
            </div>
          </div>

          <DialogFooter>
            <button
              type="button"
              className="ge-btn-outline"
              onClick={() => {
                setNatureSearchOpen(false);
                setNatureSearchQuery('');
              }}
            >
              Annuler
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default FortuneBienImmobilierForm;