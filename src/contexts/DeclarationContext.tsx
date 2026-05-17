import { createContext, useContext, useState, ReactNode } from 'react';
import { SCENARIOS, ScenarioId, DEFAULT_SCENARIO, SCENARIO_STORAGE_KEY } from '@/scenarios';

// Types describing the declaration data persisted across all steps
export interface InfoPersonnellesData {
  phone: string;
  religion: string;
}

export interface SituationFamilialeData {
  selections: string[];
}

export interface RevenusData {
  selections: string[];
}

export interface FortuneData {
  selections: string[];
  avoirsFinanciers: string[];
}

export interface CertificatSalaire {
  id: number;
  employeur: string;
  annee: string;
  du: string;
  au: string;
  salaireNet: string;
  uploadedFileName?: string;
  data?: Record<string, unknown>;
  hasError?: boolean;
}

export interface CompteBancaire {
  id: number;
  typeCompte: string;
  appartientA: string;
  designation: string;
  rendementSoumis: string;
  rendementNonSoumis: string;
  impotAnticipe: string;
  fortune?: string;
  hasError?: boolean;
  data?: Record<string, unknown>;
}

export interface FraisSante {
  id: number;
  type: string;
  concerne: string;
  montant: string;
  hasError?: boolean;
  data?: Record<string, unknown>;
}

export interface BienImmobilier {
  id: number;
  designation: string;
  adresse: string;
  hasError?: boolean;
  data?: Record<string, unknown>;
}

export type StepStatus = 'completed' | 'warning' | 'active' | 'disabled' | 'error';

export interface DeclarationState {
  infoPersonnelles: InfoPersonnellesData;
  situationFamiliale: SituationFamilialeData;
  revenus: RevenusData;
  fortune: FortuneData;
  certificats: CertificatSalaire[];
  comptes: CompteBancaire[];
  fraisSante: FraisSante[];
  biensImmobiliers: BienImmobilier[];
  stepStatus: Record<string, StepStatus>;
}

interface DeclarationContextValue {
  state: DeclarationState;
  updateInfoPersonnelles: (data: Partial<InfoPersonnellesData>) => void;
  updateSituationFamiliale: (data: Partial<SituationFamilialeData>) => void;
  updateRevenus: (data: Partial<RevenusData>) => void;
  updateFortune: (data: Partial<FortuneData>) => void;
  addCertificat: (cert: CertificatSalaire) => void;
  removeCertificat: (id: number) => void;
  updateCertificat: (id: number, cert: Partial<CertificatSalaire>) => void;
  editingCertificatId: number | null;
  setEditingCertificatId: (id: number | null) => void;
  addCompte: (compte: CompteBancaire) => void;
  removeCompte: (id: number) => void;
  updateCompte: (id: number, compte: Partial<CompteBancaire>) => void;
  editingCompteId: number | null;
  setEditingCompteId: (id: number | null) => void;
  addFraisSante: (frais: FraisSante) => void;
  removeFraisSante: (id: number) => void;
  updateFraisSante: (id: number, frais: Partial<FraisSante>) => void;
  editingFraisSanteId: number | null;
  setEditingFraisSanteId: (id: number | null) => void;
  addBienImmobilier: (bien: BienImmobilier) => void;
  removeBienImmobilier: (id: number) => void;
  updateBienImmobilier: (id: number, bien: Partial<BienImmobilier>) => void;
  editingBienImmobilierId: number | null;
  setEditingBienImmobilierId: (id: number | null) => void;
  setStepStatus: (stepId: string, status: StepStatus) => void;
  transmittedYears: number[];
  markYearTransmitted: (year: number) => void;
  scenarioId: ScenarioId | null;
  setScenario: (id: ScenarioId) => void;
  resetScenario: () => void;
}

const BASE_STATE: DeclarationState = {
  infoPersonnelles: { phone: '+41 79 860 55 69', religion: '' },
  situationFamiliale: { selections: ['personne'] },
  revenus: { selections: ['salaires'] },
  fortune: { selections: ['avoirs'], avoirsFinanciers: ['comptes-non-inclus'] },
  certificats: [
    {
      id: 1,
      employeur: 'AB consulting',
      annee: '2026',
      du: '-',
      au: '-',
      salaireNet: '-',
      hasError: true,
      data: {
        annee: '2026',
        du: '',
        au: '',
        transportGratuit: false,
        repas: false,
        salaire: '',
        prestNonPeriodiquesGenre: '',
        prestNonPeriodiques: '',
        autresPrestGenre: '',
        autresPrest: '',
        cotisationsAVS: '',
        prevoyance101: '',
        observations: '',
        tauxActivite: '',
        participationPerte: '',
        entreprise: 'AB consulting',
        ide: 'CHE-115.838.412',
        communeTravail: 'Genève',
        pourcentageTravail: '100%',
        fromPreviousYear: true,
      },
    },
  ],
  comptes: [
    {
      id: 1,
      typeCompte: 'Compte bancaire ou e-compte',
      appartientA: 'Nicolas',
      designation: 'UBS',
      rendementSoumis: '',
      rendementNonSoumis: '0.00',
      impotAnticipe: '4.38',
      fortune: '',
      hasError: true,
      data: {
        typeCompte: 'Compte bancaire ou e-compte',
        appartientA: 'Nicolas',
        iban: 'CH29 0024 0240 2901 2140 Q',
        etablissement: 'UBS',
        partsSociales: 'non',
        interetsDebiteurs: false,
        soldeDebiteur: false,
        interetsBruts: '',
        fraisDeductibles: '',
        soldeJanvier: "13'015",
        soldeDecembre: '',
        fromPreviousYear: true,
      },
    },
    {
      id: 2,
      typeCompte: 'Compte bancaire ou e-compte',
      appartientA: 'Nicolas',
      designation: 'BCBE',
      rendementSoumis: '',
      rendementNonSoumis: '',
      impotAnticipe: '',
      fortune: '',
      hasError: true,
      data: {
        typeCompte: 'Compte bancaire ou e-compte',
        appartientA: 'Nicolas',
        iban: 'CH73 0079 0042 6133 3596 6',
        etablissement: 'BCBE',
        partsSociales: 'non',
        interetsDebiteurs: false,
        soldeDebiteur: false,
        interetsBruts: '',
        fraisDeductibles: '',
        soldeJanvier: "21'489",
        soldeDecembre: '',
        fromPreviousYear: true,
      },
    },
  ],
  fraisSante: [
    {
      id: 1,
      type: 'Prime d’assurance maladie/accident / Subsides',
      concerne: 'Nicolas',
      montant: '',
      hasError: true,
      data: {
        type: 'assurance-maladie',
        concerne: 'Nicolas',
        montantPrimes: '',
        montantMaxICC: '',
        justificatif: '',
        subsidesPercus: '',
        montantSubsides: '',
        fromPreviousYear: true,
      },
    },
  ],
  biensImmobiliers: [],
  stepStatus: {
    info: 'warning',
    famille: 'warning',
    revenus: 'warning',
    fortune: 'warning',
    deductions: 'warning',
    finaliser: 'disabled',
  },
};

const buildStateForScenario = (id: ScenarioId): DeclarationState => {
  const scenario = SCENARIOS[id];
  return {
    ...BASE_STATE,
    fortune: {
      ...BASE_STATE.fortune,
      selections: [...scenario.fortuneSelections],
    },
    biensImmobiliers:
      id === 'avoirs-immobilier'
        ? [
            {
              id: 1,
              designation: 'Résidence principale',
              adresse: 'Rue du Tir 2 - 1204 Genève SUISSE',
              hasError: true,
            },
          ]
        : [],
  };
};

const DeclarationContext = createContext<DeclarationContextValue | null>(null);

export const DeclarationProvider = ({ children }: { children: ReactNode }) => {
  const initialScenario = (() => {
    if (typeof window === 'undefined') return null;
    const stored = window.localStorage.getItem(SCENARIO_STORAGE_KEY) as ScenarioId | null;
    return stored && SCENARIOS[stored] ? stored : null;
  })();
  const [scenarioId, setScenarioId] = useState<ScenarioId | null>(initialScenario);
  const [state, setState] = useState<DeclarationState>(
    buildStateForScenario(initialScenario ?? DEFAULT_SCENARIO),
  );
  const [editingCertificatId, setEditingCertificatId] = useState<number | null>(null);
  const [editingCompteId, setEditingCompteId] = useState<number | null>(null);
  const [editingFraisSanteId, setEditingFraisSanteId] = useState<number | null>(null);
  const [editingBienImmobilierId, setEditingBienImmobilierId] = useState<number | null>(null);
  const [transmittedYears, setTransmittedYears] = useState<number[]>([2025, 2024, 2023]);

  const markYearTransmitted = (year: number) =>
    setTransmittedYears((prev) => (prev.includes(year) ? prev : [year, ...prev]));

  const updateInfoPersonnelles = (data: Partial<InfoPersonnellesData>) =>
    setState((s) => ({ ...s, infoPersonnelles: { ...s.infoPersonnelles, ...data } }));

  const updateSituationFamiliale = (data: Partial<SituationFamilialeData>) =>
    setState((s) => ({ ...s, situationFamiliale: { ...s.situationFamiliale, ...data } }));

  const updateRevenus = (data: Partial<RevenusData>) =>
    setState((s) => ({ ...s, revenus: { ...s.revenus, ...data } }));

  const updateFortune = (data: Partial<FortuneData>) =>
    setState((s) => ({ ...s, fortune: { ...s.fortune, ...data } }));

  const addCertificat = (cert: CertificatSalaire) =>
    setState((s) => ({ ...s, certificats: [...s.certificats, cert] }));

  const removeCertificat = (id: number) =>
    setState((s) => ({ ...s, certificats: s.certificats.filter((c) => c.id !== id) }));

  const updateCertificat = (id: number, cert: Partial<CertificatSalaire>) =>
    setState((s) => ({
      ...s,
      certificats: s.certificats.map((c) => (c.id === id ? { ...c, ...cert, id } : c)),
    }));

  const addCompte = (compte: CompteBancaire) =>
    setState((s) => ({ ...s, comptes: [...s.comptes, compte] }));

  const removeCompte = (id: number) =>
    setState((s) => ({ ...s, comptes: s.comptes.filter((c) => c.id !== id) }));

  const updateCompte = (id: number, compte: Partial<CompteBancaire>) =>
    setState((s) => ({
      ...s,
      comptes: s.comptes.map((c) => (c.id === id ? { ...c, ...compte, id } : c)),
    }));

  const addFraisSante = (frais: FraisSante) =>
    setState((s) => ({ ...s, fraisSante: [...s.fraisSante, frais] }));

  const removeFraisSante = (id: number) =>
    setState((s) => ({ ...s, fraisSante: s.fraisSante.filter((f) => f.id !== id) }));

  const updateFraisSante = (id: number, frais: Partial<FraisSante>) =>
    setState((s) => ({
      ...s,
      fraisSante: s.fraisSante.map((f) => (f.id === id ? { ...f, ...frais, id } : f)),
    }));

  const addBienImmobilier = (bien: BienImmobilier) =>
    setState((s) => ({ ...s, biensImmobiliers: [...s.biensImmobiliers, bien] }));

  const removeBienImmobilier = (id: number) =>
    setState((s) => ({ ...s, biensImmobiliers: s.biensImmobiliers.filter((b) => b.id !== id) }));

  const updateBienImmobilier = (id: number, bien: Partial<BienImmobilier>) =>
    setState((s) => ({
      ...s,
      biensImmobiliers: s.biensImmobiliers.map((b) => (b.id === id ? { ...b, ...bien, id } : b)),
    }));

  const setStepStatus = (stepId: string, status: StepStatus) =>
    setState((s) => ({ ...s, stepStatus: { ...s.stepStatus, [stepId]: status } }));

  const setScenario = (id: ScenarioId) => {
    setScenarioId(id);
    setState(buildStateForScenario(id));
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(SCENARIO_STORAGE_KEY, id);
    }
  };

  const resetScenario = () => {
    setScenarioId(null);
    setState(buildStateForScenario(DEFAULT_SCENARIO));
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(SCENARIO_STORAGE_KEY);
    }
  };

  return (
    <DeclarationContext.Provider
      value={{
        state,
        updateInfoPersonnelles,
        updateSituationFamiliale,
        updateRevenus,
        updateFortune,
        addCertificat,
        removeCertificat,
        updateCertificat,
        editingCertificatId,
        setEditingCertificatId,
        addCompte,
        removeCompte,
        updateCompte,
        editingCompteId,
        setEditingCompteId,
        addFraisSante,
        removeFraisSante,
        updateFraisSante,
        editingFraisSanteId,
        setEditingFraisSanteId,
        addBienImmobilier,
        removeBienImmobilier,
        updateBienImmobilier,
        editingBienImmobilierId,
        setEditingBienImmobilierId,
        setStepStatus,
        transmittedYears,
        markYearTransmitted,
        scenarioId,
        setScenario,
        resetScenario,
      }}
    >
      {children}
    </DeclarationContext.Provider>
  );
};

export const useDeclaration = () => {
  const ctx = useContext(DeclarationContext);
  if (!ctx) throw new Error('useDeclaration must be used within DeclarationProvider');
  return ctx;
};