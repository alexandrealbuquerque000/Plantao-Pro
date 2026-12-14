export interface MedicationPreset {
  presentation?: string;
  route?: string;
  dose?: string;
  frequency?: string;
  duration?: string;
  quantity?: string;
  instruction?: string;
}

export interface MedicationRegimen {
  condition: string;
  dose: string;
  protocolId?: string;
  preset?: MedicationPreset;
}

export interface MedicationBuilder {
  presentations: string[];
  routes: string[];
  doses: string[];
  frequencies: string[];
  durations: string[];
  quantities: string[];
  instructions: string[];
}

export interface Medication {
  id: string;
  name: string;
  class?: string;
  aliases?: string;
  route: string;
  presentation: string;
  dilution?: string;
  weightRule?: string;
  /** Alerta de segurança na gestação/lactação exibido no card (revisado em docs/FONTES-CLINICAS.md). */
  pregnancyAlert?: string;
  /** Fonte que sustenta dose/conduta (ver docs/FONTES-CLINICAS.md). Obrigatória na base oficial. */
  reference?: string;
  builder?: MedicationBuilder;
  regimens: MedicationRegimen[];
}

export interface ProtocolItem {
  core: boolean;
  role: string;
  route: string;
  name: string;
  posology: string;
}

export interface Protocol {
  id: string;
  area: 'emergencia' | 'go' | string;
  subarea: string;
  setting: string;
  title: string;
  cid: string;
  items: ProtocolItem[];
  conduct: string;
  /** Fonte que sustenta a conduta (ver docs/FONTES-CLINICAS.md). Obrigatória na base oficial. */
  reference?: string;
  orientations: string;
}

export interface EvolutionModel {
  id: string;
  category: string;
  title: string;
  tags?: string;
  /** Fonte/norma que sustenta o modelo (ver docs/FONTES-CLINICAS.md). */
  reference?: string;
  content: string;
}

export interface ClinicalDatabase {
  medications: Medication[];
  protocols: Protocol[];
  evolutions: EvolutionModel[];
}

export interface PadItem {
  id: string;
  route: string;
  name: string;
  posology: string;
  orientations?: string;
}

export type AppTab = 'medications' | 'protocols' | 'evolutions' | 'labs';

export type CalculatorTab =
  | 'ob'
  | 'renal'
  | 'curb'
  | 'chad'
  | 'wells'
  | 'neuro'
  | 'sodium'
  | 'ped';

export interface SafetyBadge {
  label: string;
  tone: 'purple' | 'rose' | 'amber';
}

export interface WeightDoseResult {
  summary: string;
  detail: string;
}

export interface PrescriberState {
  scenarioIdx: number;
  presentation: string;
  route: string;
  dose: string;
  frequency: string;
  duration: string;
  quantity: string;
  instruction: string;
  manualMode: boolean;
}

export interface ToastData {
  id: number;
  title: string;
  subtitle: string;
  copiedText?: string;
  techNote?: string;
}

export interface EditorContextState {
  type: 'medication' | 'protocol' | 'evolution';
  id: string | null;
}

export interface ParsedImportResult {
  ok: boolean;
  database: ClinicalDatabase;
  warnings: string[];
  error?: string;
  skippedCount: number;
}

export interface ImportMergeStats {
  medsAdded: number;
  medsUpdated: number;
  protsAdded: number;
  protsUpdated: number;
  evosAdded: number;
  evosUpdated: number;
}

