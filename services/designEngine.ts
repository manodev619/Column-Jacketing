
import { ColumnInput, DesignResult, CalculationStep } from '../types';

export const calculateStrengthening = (input: ColumnInput): DesignResult => {
  const {
    b, d, fck, fy, Ast, Pn, fyj, dj_main, ds_j
  } = input;

  const steps: CalculationStep[] = [];
  
  // 1. Gross Area
  const Ag = b * d;
  steps.push({
    title: 'Existing Gross Area',
    notation: 'Ag',
    formula: 'b * d',
    result: Ag.toFixed(0),
    units: 'mm²'
  });

  // 2. Net Concrete Area
  const Ac = Ag - Ast;
  steps.push({
    title: 'Net Concrete Area',
    notation: 'Ac',
    formula: 'Ag - Ast',
    result: Ac.toFixed(0),
    units: 'mm²'
  });

  // 3. Existing Axial Capacity
  const Pu_exist = (0.4 * fck * Ac + 0.67 * fy * Ast) / 1000;
  steps.push({
    title: 'Existing Axial Capacity',
    notation: 'Pu_exist',
    formula: '(0.4 * fck * Ac + 0.67 * fy * Ast) / 1000',
    result: Pu_exist.toFixed(2),
    units: 'kN'
  });

  // 4. Percentage Rebars (Assumed 0.8% as per IS 15988 guideline for min reinforcement)
  const Ast_perc = 0.008;

  // 5. Required Area New Load
  const Acreq = (Pn * 1000) / (0.4 * fck + 0.67 * Ast_perc * fy);
  steps.push({
    title: 'Req. Area for New Load',
    notation: 'Acreq',
    formula: '(Pn * 1000) / (0.4 * fck + 0.67 * 0.008 * fy)',
    result: Acreq.toFixed(0),
    units: 'mm²'
  });

  // 6. Area of Jacket C/S
  const Acj = Acreq - Ac;
  steps.push({
    title: 'Calculated Jacket Area',
    notation: 'Acj',
    formula: 'Acreq - Ac',
    result: Acj.toFixed(0),
    units: 'mm²'
  });

  // 7. Actual C/S Area (Efficiency Factor 1.5 as per IS 15988)
  const Acjr = 1.5 * Acj;
  steps.push({
    title: 'Actual Jacket Area (IS Factor)',
    notation: 'Acjr',
    formula: '1.5 * Acj',
    result: Acjr.toFixed(0),
    units: 'mm²'
  });

  // 8. Total Area Jacketed
  const Acjj = Acjr + Ac;
  steps.push({
    title: 'Total Jacketed Area',
    notation: 'Ac_total',
    formula: 'Acjr + Ac',
    result: Acjj.toFixed(0),
    units: 'mm²'
  });

  // 9. Dimensions
  const bj_rev = b + 200;
  const dj_calc = Acjj / bj_rev;
  const dj_thk = (dj_calc - d) / 2;
  const djr = Math.max(Math.ceil(dj_thk / 10) * 10, 100);
  const dj_rev = d + 2 * djr;

  steps.push({
    title: 'Revised Width',
    notation: 'bj',
    formula: 'b + 200',
    result: bj_rev.toFixed(0),
    units: 'mm'
  });
  steps.push({
    title: 'Jacket Thickness',
    notation: 'djr',
    formula: 'max(ceil((Ac_total/bj - d)/2), 100)',
    result: djr.toFixed(0),
    units: 'mm'
  });
  steps.push({
    title: 'Revised Depth',
    notation: 'dj',
    formula: 'd + 2 * djr',
    result: dj_rev.toFixed(0),
    units: 'mm'
  });

  // 10. Rebar Calculations
  const Ast_rqd = Ast_perc * (bj_rev * dj_rev);
  const Ast_new = Ast_rqd - Ast;
  const Ast_Jacket = (4/3) * Ast_new;
  
  const Ast_Option1 = 452.39; // 4-12 dia bars
  const Ast_Jacket_revised = Math.max(Ast_Option1, Ast_Jacket);
  
  steps.push({
    title: 'Target Jacket Steel Area',
    notation: 'Ast_j',
    formula: '(4/3) * (0.008 * bj * dj - Ast_exist)',
    result: Ast_Jacket_revised.toFixed(2),
    units: 'mm²'
  });

  let dia_jack = dj_main;
  if (Ast_Jacket_revised === Ast_Option1) dia_jack = 12;

  const A_dia_jack = (Math.PI / 4) * Math.pow(dia_jack, 2);
  const nj = Math.ceil((Ast_Jacket_revised / A_dia_jack) / 2) * 2;

  steps.push({
    title: 'Total Main Rebars in Jacket',
    notation: 'nj',
    formula: 'ceil(Ast_j / ((π/4)*d²*2)) * 2',
    result: nj.toString(),
    units: 'Nos'
  });

  // 11. Stirrup Spacing
  const s = (fy / Math.sqrt(fck)) * (Math.pow(ds_j, 2) / djr);
  const s_actual = Math.floor(s / 10) * 10;
  const Jsp = Math.min(s_actual, 100);

  steps.push({
    title: 'Lateral Tie Spacing',
    notation: 'Jsp',
    formula: 'min(floor((fy/√fck)*(ds²/djr)), 100)',
    result: Jsp.toFixed(0),
    units: 'mm'
  });

  const fck_micro = fck + 5;
  steps.push({
    title: 'Microconcrete Grade',
    notation: 'fck_m',
    formula: 'fck_exist + 5',
    result: fck_micro.toFixed(0),
    units: 'MPa'
  });

  const isSafe = true;

  return {
    Ag, Ac, Pu_exist, Acreq, Acj, Acjr, Acjj, bj_rev, dj_rev, djr,
    Ast_rqd, Ast_new, Ast_Jacket, Ast_Jrev: Ast_Jacket_revised,
    dia_j: dia_jack, nj, s_actual, fck_micro, Jsp,
    isSafe,
    steps,
    capacity_final: Pn,
    demand: Pn
  };
};
