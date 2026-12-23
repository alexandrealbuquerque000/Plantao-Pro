import rawDb from './clinicalDatabase.json';
import type { ClinicalDatabase } from '../types/clinical';

// Base clínica oficial e única do PlantãoPro (120 medicações, 56 protocolos
// e 15 modelos, todos com referência). No site ela é somente para consulta:
// adicionar, editar ou excluir item é trabalho do dono neste código-fonte
// (clinicalDatabase.json), com referência clínica e testes antes de publicar.
export const INITIAL_CLINICAL_DATABASE: ClinicalDatabase =
  rawDb as ClinicalDatabase;
