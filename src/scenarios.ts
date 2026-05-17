export type ScenarioId = 'avoirs' | 'avoirs-immobilier';

export interface ScenarioConfig {
  id: ScenarioId;
  label: string;
  description: string;
  fortuneSelections: string[];
  /** Cards displayed with the "À vérifier" badge on the Déclarer la fortune screen */
  fortuneToVerify: string[];
}

export const SCENARIOS: Record<ScenarioId, ScenarioConfig> = {
  avoirs: {
    id: 'avoirs',
    label: 'Scénario A — Avoirs financiers',
    description:
      "Le contribuable détient uniquement des avoirs financiers. La carte « Je détiens des avoirs financiers » est cochée et marquée « À vérifier ».",
    fortuneSelections: ['avoirs'],
    fortuneToVerify: ['avoirs'],
  },
  'avoirs-immobilier': {
    id: 'avoirs-immobilier',
    label: 'Scénario B — Avoirs + Biens immobiliers',
    description:
      "Le contribuable détient des avoirs financiers et un ou plusieurs biens immobiliers. Les deux cartes sont cochées et marquées « À vérifier ».",
    fortuneSelections: ['avoirs', 'immobiliers'],
    fortuneToVerify: ['avoirs', 'immobiliers'],
  },
};

export const DEFAULT_SCENARIO: ScenarioId = 'avoirs';
export const SCENARIO_STORAGE_KEY = 'prototype.scenario';
