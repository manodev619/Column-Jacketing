
export enum ColumnShape {
  CIRCULAR = 'CIRCULAR',
  RECTANGULAR = 'RECTANGULAR'
}

export enum WrapType {
  FULL_JACKET = 'FULL_JACKET'
}

export interface ColumnInput {
  // Section Properties
  ID: string;
  b: number; // Existing Breadth
  d: number; // Existing Depth
  fck: number; // Existing fck
  fy: number; // Existing Steel fy
  Ast: number; // Existing Steel Ast
  
  // Design Requirements
  Pn: number; // New Required Load (kN)
  
  // Jacket Properties
  fyj: number; // Jacket Steel fy
  dj_main: number; // Jacket Main Rebar Dia
  ds_j: number; // Jacket Stirrup Dia
  
  // UI/Compatibility
  shape: ColumnShape;
  wrapType: WrapType;
  product?: string;
  height: number;
}

export interface CalculationStep {
  title: string;
  formula: string;
  result: string;
  notation: string;
  units: string;
}

export interface DesignResult {
  Ag: number;
  Ac: number;
  Pu_exist: number;
  Acreq: number;
  Acj: number;
  Acjr: number;
  Acjj: number;
  bj_rev: number;
  dj_rev: number;
  djr: number;
  Ast_rqd: number;
  Ast_new: number;
  Ast_Jacket: number;
  Ast_Jrev: number;
  dia_j: number;
  nj: number;
  s_actual: number;
  fck_micro: number;
  Jsp: number;

  isSafe: boolean;
  steps: CalculationStep[];
  
  // Field used by UI for chart/performance
  capacity_final: number;
  demand: number;
}
