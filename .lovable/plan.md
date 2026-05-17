# Stratégie : 2 parcours de test utilisateur

## Objectif
Permettre au testeur (ou à l'animateur) de choisir, avant de démarrer, l'un des deux scénarios prédéfinis :

- **Scénario A — Avoirs financiers seuls** : dans « Déclarer la fortune et les revenus liés », la carte *Je détiens des avoirs financiers* est cochée par défaut, avec le badge « À vérifier ».
- **Scénario B — Avoirs + Immobilier** : mêmes conditions que A, plus la carte *Je suis propriétaire d'un ou plusieurs biens immobiliers* cochée et marquée « À vérifier ».

## Stratégie retenue

Plutôt que de dupliquer du code ou de maintenir deux branches, on paramètre l'**état initial** du `DeclarationContext` via un sélecteur de scénario présenté en page d'accueil. C'est l'approche la plus simple et la plus fiable pour un prototype de tests utilisateurs.

### 1. Page d'accueil « Choix du scénario »
Nouvelle page affichée au lancement (`currentPage = 'scenario-select'` dans `Index.tsx`), avant le Dashboard. Deux grandes cartes cliquables :

```text
┌─────────────────────┐   ┌─────────────────────┐
│  Scénario A         │   │  Scénario B         │
│  Avoirs financiers  │   │  Avoirs + Biens     │
│                     │   │  immobiliers        │
│  [Démarrer]         │   │  [Démarrer]         │
└─────────────────────┘   └─────────────────────┘
```

Un petit lien discret en bas « Reprendre le dernier scénario » (lecture `localStorage`) pour ne pas gêner l'animateur entre deux sessions.

### 2. Configuration des scénarios
Un fichier `src/scenarios.ts` exporte :

```ts
export type ScenarioId = 'avoirs' | 'avoirs-immobilier';
export const SCENARIOS: Record<ScenarioId, { fortuneSelections: string[]; ... }>
```

Chaque scénario décrit les données qui doivent diverger du `DEFAULT_STATE`, principalement :
- `fortune.selections` (cartes cochées)
- éventuellement `stepStatus.fortune` (warning « À vérifier »)
- plus tard, le contenu pré-rempli des sous-écrans Immobilier si nécessaire

Le badge « À vérifier » sur la carte *avoirs* est déjà géré côté UI via `card.badge`. Pour qu'il apparaisse aussi sur *immobiliers* dans le scénario B, on conditionne `badge` sur l'appartenance de l'id à une liste `toVerify` issue du scénario actif.

### 3. Intégration dans le Context
`DeclarationProvider` accepte un `scenarioId` (ou lit le scénario sélectionné depuis un mini store / `localStorage`). À l'init, il fusionne `DEFAULT_STATE` avec l'override du scénario.

Une fonction `resetScenario(id)` permet, depuis n'importe quel écran (par ex. menu paramètres ou bouton « Quitter »), de revenir à l'écran de choix et de réinitialiser proprement l'état — utile entre deux participants au test.

### 4. Persistance entre rechargements
On stocke l'id du scénario dans `localStorage` (`prototype.scenario`). Au rechargement, si présent, on saute l'écran de choix et on rejoue directement le Dashboard avec le bon état initial. L'écran de choix reste accessible via un bouton discret dans le footer (« Changer de scénario »).

## Détails techniques

- **Fichiers créés** : `src/pages/ScenarioSelect.tsx`, `src/scenarios.ts`.
- **Fichiers modifiés** :
  - `src/contexts/DeclarationContext.tsx` : prendre en compte un override d'état initial selon le scénario, exposer `scenarioId` + `resetScenario`.
  - `src/pages/Index.tsx` : nouvelle route `scenario-select`, devient l'écran par défaut tant qu'aucun scénario n'est choisi.
  - `src/pages/DeclarerFortune.tsx` : la liste `toVerify` (badges « À vérifier ») devient dynamique, lue depuis le scénario actif au lieu d'être hardcodée sur `avoirs`.
  - `src/components/GeFooter.tsx` (optionnel) : petit lien « Changer de scénario ».

## Hors scope (à confirmer si besoin)
- Pré-remplir des biens immobiliers dans le scénario B (pour l'instant, juste la carte cochée + badge, comme demandé).
- Ajouter un 3ᵉ scénario plus tard : il suffira d'une entrée dans `scenarios.ts`.
