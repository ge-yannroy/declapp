import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import MIcon from '@/components/MIcon';
import HelpPanel from '@/components/HelpPanel';
import { useDeclaration } from '@/contexts/DeclarationContext';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Dialog, DialogContent, DialogOverlay, DialogPortal } from '@/components/ui/dialog';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';

interface FortuneCompteFormProps {
  onNavigate: (page: string) => void;
}

const ChfInput = ({
  value,
  onChange,
  placeholder = '',
  showEye = true,
  disabled = false,
  error = false,
  eyePopoverContent,
  eyePopoverOpen,
  onEyePopoverOpenChange,
  onFocus,
  bookmark,
  onBookmarkClick,
}: {
  value?: string;
  onChange?: (v: string) => void;
  placeholder?: string;
  showEye?: boolean;
  disabled?: boolean;
  error?: boolean;
  eyePopoverContent?: React.ReactNode;
  eyePopoverOpen?: boolean;
  onEyePopoverOpenChange?: (open: boolean) => void;
  onFocus?: () => void;
  bookmark?: { objet: string; commentaire: string; resolve?: boolean };
  onBookmarkClick?: () => void;
}) => (
  <div className="flex items-center gap-2">
    <div className={`ge-input !p-0 flex items-center flex-1 ${disabled ? '!bg-ge-surface-container-high !border-0' : ''} ${error ? '!border-destructive !border-2' : ''}`}>
      <input
        type="text"
        value={value ?? ''}
        placeholder={placeholder}
        onChange={(e) => onChange?.(e.target.value)}
        onFocus={onFocus}
        disabled={disabled}
        className={`flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-2 text-right text-sm disabled:cursor-not-allowed ${disabled ? 'ge-disabled-text' : ''}`}
      />
      <span className={`px-3 py-2 text-sm select-none pointer-events-none ${disabled ? 'ge-disabled-text' : 'text-ge-on-surface-variant border-l border-ge-outline-variant'}`}>
        CHF
      </span>
    </div>
    {false && bookmark && (
      <button
        type="button"
        onClick={onBookmarkClick}
        title={bookmark.objet || 'Signet'}
        className="text-ge-primary hover:opacity-80"
      >
        <MIcon name="bookmark" size={20} />
      </button>
    )}
    {showEye && (
      eyePopoverContent ? (
        <Popover open={eyePopoverOpen} onOpenChange={onEyePopoverOpenChange}>
          <PopoverTrigger asChild>
            <button type="button" className="text-ge-primary hover:opacity-80">
              <MIcon name="visibility" size={20} />
            </button>
          </PopoverTrigger>
          <PopoverContent
            align="end"
            className="w-72 bg-ge-surface-container text-ge-on-surface-variant border-0 rounded-xl"
          >
            {eyePopoverContent}
          </PopoverContent>
        </Popover>
      ) : (
        <button type="button" className="text-ge-on-surface-variant hover:text-ge-primary">
          <MIcon name="visibility" size={20} />
        </button>
      )
    )}
  </div>
);

const FortuneCompteForm = ({ onNavigate }: FortuneCompteFormProps) => {
  const [showHelp, setShowHelp] = useState(true);
  const {
    state,
    addCompte,
    updateCompte,
    removeCompte,
    editingCompteId,
    setEditingCompteId,
    setStepStatus,
  } = useDeclaration();
  const isEditing = editingCompteId !== null;

  const [eyeOpen, setEyeOpen] = useState(false);
  const [eyeInteretsOpen, setEyeInteretsOpen] = useState(false);
  const [eyeFraisOpen, setEyeFraisOpen] = useState(false);
  const [calcOpen, setCalcOpen] = useState(false);
  const [convertOpen, setConvertOpen] = useState(false);
  const [calcPlusOpen, setCalcPlusOpen] = useState(false);
  const [montantInitial, setMontantInitial] = useState("479'629");
  const [devise, setDevise] = useState('EUR');
  const [errors, setErrors] = useState<{ typeCompte?: boolean; appartientA?: boolean; interetsBruts?: boolean; fraisDeductibles?: boolean; soldeDecembre?: boolean }>({});
  const [invalidAttempts, setInvalidAttempts] = useState(0);

  // Signets
  type Bookmark = { objet: string; commentaire: string; resolve: boolean; label: string };
  const [bookmarks, setBookmarks] = useState<Record<string, Bookmark>>({});
  const [focusedField, setFocusedField] = useState<{ key: string; label: string } | null>(null);
  const [signetOpen, setSignetOpen] = useState(false);
  const [signetTarget, setSignetTarget] = useState<{ key: string; label: string } | null>(null);
  const [signetDraft, setSignetDraft] = useState<Bookmark>({ objet: '', commentaire: '', resolve: false, label: '' });
  const [signetListOpen, setSignetListOpen] = useState(false);

  const openSignetForKey = (key: string, label: string) => {
    const existing = bookmarks[key];
    setSignetTarget({ key, label });
    setSignetDraft(existing ?? { objet: '', commentaire: '', resolve: false, label });
    setSignetListOpen(false);
    setSignetOpen(true);
  };

  const openSignetListing = () => {
    setSignetListOpen(true);
  };

  const handleAddSignetFromList = () => {
    setSignetListOpen(false);
    if (focusedField && !bookmarks[focusedField.key]) {
      setSignetTarget(focusedField);
      setSignetDraft({ objet: '', commentaire: '', resolve: false, label: focusedField.label });
      setSignetOpen(true);
      return;
    }
    const key = `page:${Date.now()}`;
    const label = 'Signet de page';
    setSignetTarget({ key, label });
    setSignetDraft({ objet: '', commentaire: '', resolve: false, label });
    setSignetOpen(true);
  };

  const saveSignet = () => {
    if (!signetTarget) return;
    setBookmarks((prev) => ({
      ...prev,
      [signetTarget.key]: { ...signetDraft, label: signetTarget.label },
    }));
    setSignetOpen(false);
  };

  const deleteSignet = () => {
    if (!signetTarget) return;
    setBookmarks((prev) => {
      const next = { ...prev };
      delete next[signetTarget.key];
      return next;
    });
    setSignetOpen(false);
  };

  const [formData, setFormData] = useState({
    typeCompte: '',
    appartientA: '',
    numeroType: 'IBAN',
    iban: 'CH29 0024 0240 2901 2140 Q',
    etablissement: 'UBS',
    partsSociales: 'non',
    interetsDebiteurs: false,
    soldeDebiteur: false,
    dateFermeture: '',
    interetsBruts: '',
    fraisDeductibles: '',
    soldeJanvier: "13'015",
    soldeDecembre: '',
  });

  useEffect(() => {
    if (editingCompteId === null) return;
    const compte = state.comptes.find((c) => c.id === editingCompteId);
    if (!compte) return;
    if (compte.data && typeof compte.data === 'object') {
      setFormData((prev) => ({ ...prev, ...(compte.data as typeof prev) }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingCompteId]);

  const update = (key: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  // Clear error flags whenever the underlying field becomes non-empty,
  // regardless of how it was filled (manual edit, auto-fill, etc.)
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

  const handleSave = () => {
    const newErrors = {
      typeCompte: !formData.typeCompte.trim(),
      appartientA: !formData.appartientA.trim(),
      interetsBruts: !String(formData.interetsBruts ?? '').trim(),
      fraisDeductibles: !String(formData.fraisDeductibles ?? '').trim(),
      soldeDecembre: !String(formData.soldeDecembre ?? '').trim(),
    };
    setErrors(newErrors);
    const missingLabels = [
      newErrors.typeCompte && 'Type de compte',
      newErrors.appartientA && 'Compte appartenant à',
      newErrors.soldeDecembre && 'Solde du compte au 31 décembre 2026',
    ].filter(Boolean) as string[];

    const hasMissing = missingLabels.length > 0;
    if (hasMissing && invalidAttempts === 0) {
      setInvalidAttempts(1);
      toast.error('Certains champs obligatoires ne sont pas remplis', {
        description: missingLabels.join(', '),
        duration: 4000,
        closeButton: true,
      });
      return;
    }
    setInvalidAttempts(0);
    const payload = {
      typeCompte: formData.typeCompte || '—',
      appartientA: formData.appartientA || '—',
      designation: formData.etablissement,
      rendementSoumis: formData.interetsBruts,
      rendementNonSoumis: '',
      impotAnticipe: '',
      fortune: formData.soldeDecembre,
      hasError: hasMissing,
      data: { ...formData },
    };
    if (hasMissing) {
      setStepStatus('fortune', 'error');
    }
    if (isEditing && editingCompteId !== null) {
      updateCompte(editingCompteId, payload);
    } else {
      const newId = state.comptes.length + 1;
      addCompte({ id: newId, ...payload });
    }
    setEditingCompteId(null);
    onNavigate('fortune-comptes-list');
  };

  const handleDelete = () => {
    if (isEditing && editingCompteId !== null) {
      removeCompte(editingCompteId);
    }
    setEditingCompteId(null);
    onNavigate('fortune-comptes-list');
  };

  return (
    <div>
      <div className="sticky top-0 z-40 border-b border-ge-outline-variant bg-ge-surface px-8 py-6">
        <div className="max-w-[1700px] mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Déclaration d'impôts 2026 de Nicolas Legenevois</h1>
            <p className="text-sm text-ge-on-surface-variant mt-1">N° de contribuable : 567.74.5221</p>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label="Calculette"
              onClick={() => setCalcOpen(true)}
              className="hidden w-10 h-10 flex items-center justify-center rounded-md text-ge-on-surface hover:bg-ge-surface-container-high transition-colors"
            >
              <MIcon name="calculate" size={22} />
            </button>
            {false && (
              <Popover open={signetListOpen} onOpenChange={setSignetListOpen}>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    aria-label="Signet"
                    className="relative w-10 h-10 flex items-center justify-center rounded-md text-ge-on-surface hover:bg-ge-surface-container-high transition-colors"
                  >
                    <MIcon name="bookmark" size={22} />
                    {Object.keys(bookmarks).length > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-ge-primary text-white text-[10px] font-semibold flex items-center justify-center">
                        {Object.keys(bookmarks).length}
                      </span>
                    )}
                  </button>
                </PopoverTrigger>
                <PopoverContent
                  align="end"
                  className="w-[360px] bg-ge-surface-container border border-ge-outline-variant p-4 shadow-lg"
                  style={{ borderRadius: '4px' }}
                >
                  <div className="mb-3">
                    <button
                      type="button"
                      onClick={handleAddSignetFromList}
                      className="ge-btn-primary"
                    >
                      <MIcon name="bookmark_add" size={18} /> Ajouter un signet
                    </button>
                  </div>
                  {Object.keys(bookmarks).length === 0 ? (
                    <p className="text-sm text-ge-on-surface-variant text-center py-4">
                      Aucun signet pour le moment.
                    </p>
                  ) : (
                    <ul className="divide-y divide-ge-outline-variant -mx-4 border-t border-ge-outline-variant">
                      {Object.entries(bookmarks).map(([key, b]) => (
                        <li key={key} className="flex items-start gap-3 py-3 px-4">
                          <MIcon name="bookmark" size={20} className="text-ge-error mt-0.5 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-ge-on-surface">
                              {b.objet || b.label || 'Signet'}
                            </p>
                            {b.commentaire && (
                              <p className="text-xs text-ge-on-surface-variant mt-0.5">
                                {b.commentaire}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => openSignetForKey(key, b.label || 'Signet')}
                            className="text-ge-primary hover:opacity-80 flex-shrink-0"
                            aria-label="Modifier le signet"
                          >
                            <MIcon name="edit" size={18} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </PopoverContent>
              </Popover>
            )}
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
      </div>

      <div className="max-w-[1700px] mx-auto p-8 flex gap-8">
        <div className="w-[220px] flex-shrink-0">
          <button
            className="flex items-center gap-2 text-ge-primary text-sm mb-6 hover:underline"
            onClick={() => onNavigate('declarer-fortune')}
          >
            <MIcon name="arrow_back" size={16} /> Voir les étapes principales
          </button>
          <h3 className="text-lg font-bold mb-4">Avoirs financiers</h3>
          <div className="flex flex-col">
            <button
              className="ge-stepper-item active w-full text-left"
              onClick={() => onNavigate('fortune-comptes-list')}
            >
              <div className="ge-stepper-icon warning"><MIcon name="warning" size={14} /></div>
              <span>Comptes</span>
            </button>
          </div>
          <button className="ge-btn-outline mt-6 text-sm" onClick={() => onNavigate('declarations')}>
            Quitter
          </button>
        </div>

        <div className="flex-1 ge-card">
          <p className="text-sm text-ge-on-surface-variant mb-1">Avoirs financiers</p>
          <h2 className="text-2xl font-bold mb-6">
            {isEditing ? 'Modifier le compte' : 'Ajouter un compte'}
          </h2>

          <div className="ge-info-banner mb-6">
            <p className="text-sm">
              Seuls les comptes non déclarés dans les relevés fiscaux doivent être indiqués dans cette rubrique.
            </p>
          </div>

          {/* Type de compte */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">Type de compte</label>
            <div className={`ge-input !p-0 flex items-center ${errors.typeCompte ? '!border-destructive !border-2' : ''}`}>
              <select
                value={formData.typeCompte}
                onChange={(e) => update('typeCompte', e.target.value)}
                className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-2.5 text-sm"
              >
                <option value="">Sélectionner...</option>
                <option value="Compte bancaire ou e-compte">Compte bancaire ou e-compte</option>
                <option value="Compte épargne">Compte épargne</option>
                <option value="Compte courant">Compte courant</option>
              </select>
              
            </div>
          </div>

          <hr className="mb-6 border-ge-outline-variant" />

          {/* Informations sur le compte */}
          <h3 className="text-lg font-bold mb-4">Informations sur le compte</h3>

          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium mb-2">Compte appartenant à</label>
              <div className={`ge-input !p-0 flex items-center ${errors.appartientA ? '!border-destructive !border-2' : ''}`}>
                <select
                  value={formData.appartientA}
                  onChange={(e) => update('appartientA', e.target.value)}
                  className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-2.5 text-sm"
                >
                  <option value="">Sélectionner...</option>
                  <option value="Nicolas">Nicolas</option>
                  <option value="Conjoint">Conjoint</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Quel numéro souhaitez-vous saisir?</label>
              <div className="ge-input !p-0 flex items-center">
                <select
                  value={formData.numeroType}
                  onChange={(e) => update('numeroType', e.target.value)}
                  className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-2.5 text-sm"
                >
                  <option value="IBAN">IBAN</option>
                  <option value="N° de compte">N° de compte</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">IBAN</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={formData.iban}
                  onChange={(e) => update('iban', e.target.value)}
                  onFocus={() => setFocusedField({ key: 'iban', label: 'IBAN' })}
                  className="ge-input flex-1"
                />
                {false && bookmarks['iban'] && (
                  <button
                    type="button"
                    onClick={() => openSignetForKey('iban', 'IBAN')}
                    title={bookmarks['iban'].objet || 'Signet'}
                    className="text-ge-primary hover:opacity-80"
                  >
                    <MIcon name="bookmark" size={20} />
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Nom de l'établissement financier</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={formData.etablissement}
                  onChange={(e) => update('etablissement', e.target.value)}
                  onFocus={() => setFocusedField({ key: 'etablissement', label: "Nom de l'établissement financier" })}
                  className="ge-input flex-1"
                />
                {false && bookmarks['etablissement'] && (
                  <button
                    type="button"
                    onClick={() => openSignetForKey('etablissement', "Nom de l'établissement financier")}
                    title={bookmarks['etablissement'].objet || 'Signet'}
                    className="text-ge-primary hover:opacity-80"
                  >
                    <MIcon name="bookmark" size={20} />
                  </button>
                )}
              </div>
            </div>

            <div>
              <p className="text-sm font-medium mb-2">
                Détenez-vous des parts sociales auprès de l'établissement financier?
              </p>
              <div className="flex flex-col gap-2">
                <label
                  className="flex items-center gap-2 text-sm cursor-pointer"
                  onClick={() => update('partsSociales', 'oui')}
                >
                  <div className={`ge-radio ${formData.partsSociales === 'oui' ? 'selected' : ''}`} />
                  Oui
                </label>
                <label
                  className="flex items-center gap-2 text-sm cursor-pointer"
                  onClick={() => update('partsSociales', 'non')}
                >
                  <div className={`ge-radio ${formData.partsSociales === 'non' ? 'selected' : ''}`} />
                  Non
                </label>
              </div>
            </div>

            <div className="ge-info-banner">
              <p className="text-sm">
                Veuillez également déclarer vos parts sous action et parts sociales.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Date de fermeture du compte (optionnel)</label>
              <input
                type="date"
                value={formData.dateFermeture}
                onChange={(e) => update('dateFermeture', e.target.value)}
                onFocus={() => setFocusedField({ key: 'dateFermeture', label: 'Date de fermeture du compte (optionnel)' })}
                className="ge-input w-full"
              />
            </div>

            <div>
              <p className="text-sm font-medium mb-2">Cocher les cases suivantes si:</p>
              <div className="flex flex-col gap-2">
                <label
                  className="flex items-center gap-2 text-sm cursor-pointer"
                  onClick={() => update('interetsDebiteurs', !formData.interetsDebiteurs)}
                >
                  <div className={`ge-checkbox ${formData.interetsDebiteurs ? 'checked' : ''}`}>
                    {formData.interetsDebiteurs && <MIcon name="check" size={14} />}
                  </div>
                  Le compte présente des intérêts débiteurs/négatifs au 31 décembre
                </label>
                <label
                  className="flex items-center gap-2 text-sm cursor-pointer"
                  onClick={() => update('soldeDebiteur', !formData.soldeDebiteur)}
                >
                  <div className={`ge-checkbox ${formData.soldeDebiteur ? 'checked' : ''}`}>
                    {formData.soldeDebiteur && <MIcon name="check" size={14} />}
                  </div>
                  Le compte présente un solde débiteur/négatif au 31 décembre
                </label>
              </div>
            </div>
          </div>

          <hr className="mb-6 border-ge-outline-variant" />

          {/* Revenus */}
          <h3 className="text-lg font-bold mb-4">Revenus</h3>
          <div className="space-y-4 mb-6">
            <div>
              <label className={`block text-sm font-medium mb-2`}>Intérêts bruts (optionnel)</label>
              <ChfInput
                value={formData.interetsBruts}
                onChange={(v) => update('interetsBruts', v)}
                onFocus={() => setFocusedField({ key: 'interetsBruts', label: 'Intérêts bruts' })}
                bookmark={bookmarks['interetsBruts']}
                onBookmarkClick={() => openSignetForKey('interetsBruts', 'Intérêts bruts')}
                eyePopoverOpen={eyeInteretsOpen}
                onEyePopoverOpenChange={setEyeInteretsOpen}
                eyePopoverContent={
                  isEditing ? (
                    <div className="text-sm space-y-2 text-ge-on-surface-variant">
                      <p className="font-semibold text-ge-on-surface">Données 2025</p>
                      <div className="space-y-1">
                        <p>Saisi: <span className="font-semibold text-ge-on-surface">36 CHF</span></p>
                        <p>Admis: <span className="font-semibold text-ge-on-surface">0 CHF</span></p>
                      </div>
                      <p className="font-semibold text-ge-on-surface pt-1">Note de l'avis de taxation</p>
                      <p>Les intérêts inférieurs à 250 CHF ne sont soumis à l'impôt anticipé</p>
                    </div>
                  ) : null
                }
              />
            </div>
            <div>
              <label className={`block text-sm font-medium mb-2`}>Frais déductibles (optionnel)</label>
              <ChfInput
                value={formData.fraisDeductibles}
                onChange={(v) => update('fraisDeductibles', v)}
                onFocus={() => setFocusedField({ key: 'fraisDeductibles', label: 'Frais déductibles' })}
                bookmark={bookmarks['fraisDeductibles']}
                onBookmarkClick={() => openSignetForKey('fraisDeductibles', 'Frais déductibles')}
                eyePopoverOpen={eyeFraisOpen}
                onEyePopoverOpenChange={setEyeFraisOpen}
                eyePopoverContent={
                  isEditing ? (
                    <div className="text-sm space-y-2 text-ge-on-surface-variant">
                      <p className="font-semibold text-ge-on-surface">Données 2025</p>
                      <div className="space-y-1">
                        <p>Saisi: <span className="font-semibold text-ge-on-surface">150 CHF</span></p>
                        <p>Admis: <span className="font-semibold text-ge-on-surface">50 CHF</span></p>
                      </div>
                      <p className="font-semibold text-ge-on-surface pt-1">Note de l'avis de taxation</p>
                      <p>Les frais de retrait au bancomat ne sont pas déductibles.</p>
                    </div>
                  ) : null
                }
              />
            </div>
          </div>

          <hr className="mb-6 border-ge-outline-variant" />

          {/* Fortune */}
          <h3 className="text-lg font-bold mb-4">Fortune</h3>
          <div className="space-y-4 mb-8">
            <div>
              <label className="block text-sm font-medium mb-2">Solde du compte au 1er janvier 2026</label>
              <ChfInput
                value={formData.soldeJanvier}
                onChange={(v) => update('soldeJanvier', v)}
                placeholder="54'356"
                disabled={isEditing}
                onFocus={() => setFocusedField({ key: 'soldeJanvier', label: 'Solde du compte au 1er janvier 2026' })}
                bookmark={bookmarks['soldeJanvier']}
                onBookmarkClick={() => openSignetForKey('soldeJanvier', 'Solde du compte au 1er janvier 2026')}
                eyePopoverOpen={eyeOpen}
                onEyePopoverOpenChange={setEyeOpen}
                eyePopoverContent={
                  isEditing ? (
                    <div className="text-sm space-y-2 text-ge-on-surface-variant">
                      <p className="font-semibold text-ge-on-surface">Données 2025</p>
                      <div className="space-y-1">
                        <p>Saisi: <span className="font-semibold text-ge-on-surface">15'000 CHF</span></p>
                        <p>Admis: <span className="font-semibold text-ge-on-surface">13'015 CHF</span></p>
                      </div>
                      <p className="font-semibold text-ge-on-surface pt-1">Note de l'avis de taxation</p>
                      <p>Le solde du compte a été modifié selon le relevé de compte corrigé que vous nous avez remis.</p>
                    </div>
                  ) : null
                }
              />
            </div>
            <div>
              <label className={`block text-sm font-medium mb-2 ${errors.soldeDecembre ? 'text-destructive' : ''}`}>Solde du compte au 31 décembre 2026</label>
              <ChfInput
                value={formData.soldeDecembre}
                onChange={(v) => update('soldeDecembre', v)}
                error={errors.soldeDecembre}
                showEye={false}
                onFocus={() => setFocusedField({ key: 'soldeDecembre', label: 'Solde du compte au 31 décembre 2026' })}
                bookmark={bookmarks['soldeDecembre']}
                onBookmarkClick={() => openSignetForKey('soldeDecembre', 'Solde du compte au 31 décembre 2026')}
              />
            </div>
          </div>

          <hr className="mb-6 border-ge-outline-variant" />

          {/* Imputation */}
          <h3 className="text-lg font-bold mb-4">Imputation</h3>
          <div className="space-y-4 mb-8">
            <div>
              <label className="block text-sm font-medium mb-2">Impôt anticipé</label>
              <ChfInput
                value=""
                onChange={() => {}}
                disabled={true}
                showEye={false}
                onFocus={() => setFocusedField({ key: 'impotAnticipe', label: 'Impôt anticipé' })}
                bookmark={bookmarks['impotAnticipe']}
                onBookmarkClick={() => openSignetForKey('impotAnticipe', 'Impôt anticipé')}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-ge-outline-variant">
            <button className="ge-btn-primary" onClick={handleSave}>
              Retour à la liste <MIcon name="arrow_forward" size={16} />
            </button>
          </div>
        </div>

        {showHelp && (
          <HelpPanel title="Aide contextuelle">
            <p className="mb-3">Veuillez compléter les informations en lien avec votre compte.</p>
            <p>
              Vous retrouverez ces informations sur le relevé de bouclement qui vous a été transmis par votre institution bancaire/postal.
            </p>
          </HelpPanel>
        )}
      </div>

      <Dialog open={calcOpen} onOpenChange={setCalcOpen}>
        <DialogPortal>
          <DialogOverlay className="bg-black/30" />
          <DialogPrimitive.Content className="fixed left-[50%] top-[50%] z-50 w-full max-w-xl max-h-[90vh] overflow-y-auto translate-x-[-50%] translate-y-[-50%] bg-ge-surface-container-low rounded-xl p-6 shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95">
            <DialogPrimitive.Close className="absolute right-4 top-4 rounded-sm opacity-70 hover:opacity-100">
              <X className="h-4 w-4" />
            </DialogPrimitive.Close>
          <div className="flex items-center gap-2 mb-3">
            <MIcon name="calculate" size={20} className="text-ge-primary" />
            <h2 className="text-lg font-bold text-ge-on-surface">Calculatrice</h2>
          </div>
          <p className="text-sm text-ge-on-surface-variant mb-4">
            Vous pouvez modifier l'information et ajouter le motif de cette modification.
          </p>

          <div className="flex gap-3 mb-3">
            <div className="flex-[3] ge-input !p-0 relative bg-ge-surface">
              <span className="absolute -top-2 left-3 px-1 text-xs bg-ge-surface-container-low text-ge-on-surface-variant">
                A- Montant initial
              </span>
              <input
                type="text"
                value={montantInitial}
                onChange={(e) => setMontantInitial(e.target.value)}
                className="w-full bg-transparent border-0 outline-none px-3 py-3 text-sm"
              />
            </div>
            <div className="!w-24 flex-shrink-0 ge-input !p-0 relative bg-ge-surface flex items-center">
              <span className="absolute -top-2 left-3 px-1 text-xs bg-ge-surface-container-low text-ge-on-surface-variant">
                Devise
              </span>
              <select
                value={devise}
                onChange={(e) => setDevise(e.target.value)}
                className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-3 text-sm appearance-none"
              >
                <option value="EUR">EUR</option>
                <option value="CHF">CHF</option>
                <option value="USD">USD</option>
              </select>
              <MIcon name="arrow_drop_down" size={20} className="text-ge-on-surface-variant pr-2" />
            </div>
          </div>

          <div className="bg-ge-surface rounded-md mb-3 pb-2">
            <button
              type="button"
              onClick={() => setConvertOpen((v) => !v)}
              className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-ge-on-surface"
            >
              Convertir
              <MIcon name={convertOpen ? 'expand_less' : 'expand_more'} size={20} />
            </button>
            {convertOpen && (
              <div className="mx-4 mb-4 bg-ge-surface-container-low rounded-md p-4 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-ge-on-surface-variant mb-2">
                    B- Taux de conversion fortune en CHF
                  </p>
                  <p className="text-base font-semibold text-ge-on-surface">0.952380</p>
                </div>
                <div>
                  <p className="text-sm text-ge-on-surface-variant mb-2">
                    C- Montant converti en CHF
                  </p>
                  <p className="text-base font-semibold text-ge-on-surface">456'789 CHF</p>
                </div>
              </div>
            )}
          </div>

          <div className="bg-ge-surface rounded-md mb-6 pb-2">
            <button
              type="button"
              onClick={() => setCalcPlusOpen((v) => !v)}
              className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-ge-on-surface"
            >
              Calculs complémentaires
              <MIcon name={calcPlusOpen ? 'expand_less' : 'expand_more'} size={20} />
            </button>
            {calcPlusOpen && (
              <div className="mx-4 mb-4 bg-ge-surface-container-low rounded-md p-4 space-y-4">
                {/* Quote-part */}
                <div className="grid grid-cols-2 gap-4 items-center">
                  <div className="ge-input !p-0 relative bg-ge-surface flex items-center" aria-disabled>
                    <span className="absolute -top-2 left-3 px-1 text-xs bg-ge-surface-container-low text-ge-on-surface-variant">
                      D- Quote-part en %
                    </span>
                    <input
                      type="text"
                      value="33"
                      disabled
                      className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-3 text-sm"
                    />
                    <span className="px-3 py-3 text-sm text-ge-on-surface-variant select-none border-l border-ge-outline-variant">
                      %
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-ge-on-surface-variant">Montant de la quote-part</p>
                    <p className="text-base font-semibold text-ge-on-surface">152'263</p>
                  </div>
                </div>

                {/* Prorata */}
                <div className="grid grid-cols-2 gap-4 items-start">
                  <div>
                    <div className="ge-input !p-0 relative bg-ge-surface flex items-center">
                      <span className="absolute -top-2 left-3 px-1 text-xs bg-ge-surface-container-low text-ge-on-surface-variant">
                        E- Prorata temporis
                      </span>
                      <input
                        type="text"
                        value="180"
                        disabled
                        className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3 py-3 text-sm"
                      />
                      <span className="px-3 py-3 text-sm text-ge-on-surface-variant select-none border-l border-ge-outline-variant">
                        /360
                      </span>
                    </div>
                    <p className="text-xs text-ge-on-surface-variant mt-1 px-1">
                      Saisie 2023: 123'000 CHF
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div>
                      <p className="text-sm text-ge-on-surface-variant">Montant du prorata</p>
                      <p className="text-base font-semibold text-ge-on-surface">76'132</p>
                    </div>
                    <button type="button" className="text-ge-primary hover:opacity-80">
                      <MIcon name="edit" size={18} />
                    </button>
                  </div>
                </div>

                {/* Total */}
                <div className="grid grid-cols-2 gap-4">
                  <div />
                  <div className="flex items-center gap-2">
                    <div>
                      <p className="text-sm text-ge-on-surface-variant">F- Total</p>
                      <p className="text-base font-semibold text-ge-on-surface">76'132 CHF</p>
                    </div>
                    <button type="button" className="text-ge-primary hover:opacity-80">
                      <MIcon name="edit" size={18} />
                    </button>
                  </div>
                </div>

                {/* Commentaire */}
                <div className="ge-input !p-0 relative bg-ge-surface">
                  <span className="absolute -top-2 left-3 px-1 text-xs bg-ge-surface-container-low text-ge-on-surface-variant">
                    Commentaire (facultatif)
                  </span>
                  <input
                    type="text"
                    value="Prorata sur 6 mois"
                    disabled
                    className="w-full bg-transparent border-0 outline-none px-3 py-3 text-sm"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3">
            <button className="ge-btn-outline" onClick={() => setCalcOpen(false)}>
              Supprimer le calcul
            </button>
            <button className="ge-btn-outline" onClick={() => setCalcOpen(false)}>
              Annuler
            </button>
            <button
              className="ge-btn-primary"
              onClick={() => {
                update('soldeDecembre', "76'132");
                setCalcOpen(false);
              }}
            >
              Enregistrer <MIcon name="arrow_forward" size={16} />
            </button>
          </div>
          </DialogPrimitive.Content>
        </DialogPortal>
      </Dialog>

      <Dialog open={signetOpen} onOpenChange={setSignetOpen}>
        <DialogPortal>
          <DialogOverlay className="bg-black/30" />
          <DialogPrimitive.Content className="fixed left-[50%] top-[50%] z-50 w-full max-w-xl translate-x-[-50%] translate-y-[-50%] bg-ge-surface-container-low rounded-xl p-6 shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95">
            <DialogPrimitive.Close className="absolute right-4 top-4 rounded-sm opacity-70 hover:opacity-100">
              <X className="h-4 w-4" />
            </DialogPrimitive.Close>

            <div className="flex items-center gap-2 mb-2">
              <MIcon name="bookmark" size={20} className="text-ge-on-surface" />
              <h2 className="text-base font-bold text-ge-on-surface">
                {bookmarks[signetTarget?.key ?? ''] ? 'Editer un signet pour :' : 'Ajouter un signet pour :'}
              </h2>
            </div>
            <p className="text-sm text-ge-on-surface-variant mb-4">
              {signetTarget?.label ?? ''}
            </p>

            <div className="ge-input !p-0 mb-3">
              <input
                type="text"
                value={signetDraft.objet}
                onChange={(e) => setSignetDraft((d) => ({ ...d, objet: e.target.value }))}
                placeholder="Objet"
                className="w-full bg-transparent border-0 outline-none px-3 py-3 text-sm"
              />
            </div>

            <div className="ge-input !p-0 mb-4">
              <textarea
                value={signetDraft.commentaire}
                onChange={(e) => setSignetDraft((d) => ({ ...d, commentaire: e.target.value }))}
                placeholder="Commentaire"
                rows={5}
                className="w-full bg-transparent border-0 outline-none px-3 py-3 text-sm resize-none"
              />
            </div>

            <label className="flex items-center gap-2 text-sm cursor-pointer mb-6">
              <div
                className={`ge-checkbox ${signetDraft.resolve ? 'checked' : ''}`}
                onClick={() => setSignetDraft((d) => ({ ...d, resolve: !d.resolve }))}
              >
                {signetDraft.resolve && <MIcon name="check" size={14} />}
              </div>
              Résoudre avant de soumettre
              <MIcon name="info" size={16} className="text-ge-on-surface-variant" />
            </label>

            <div className="flex items-center justify-end gap-3">
              <button className="ge-btn-outline" onClick={deleteSignet}>
                <MIcon name="delete" size={16} /> Supprimer
              </button>
              <button className="ge-btn-primary" onClick={saveSignet}>
                Enregistrer <MIcon name="arrow_forward" size={16} />
              </button>
            </div>
          </DialogPrimitive.Content>
        </DialogPortal>
      </Dialog>
    </div>
  );
};

export default FortuneCompteForm;