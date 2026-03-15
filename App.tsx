
import React, { useState } from 'react';
import { ColumnShape, WrapType, ColumnInput, DesignResult } from './types';
import { calculateStrengthening } from './services/designEngine';
import ThreeDView from './components/ThreeDView';
import EffectivenessSimulation from './components/EffectivenessSimulation';
import EngineeringDrawing from './components/EngineeringDrawing';
import { 
  CheckCircle, Target, AlertTriangle, FileText, HardDrive, 
  Box, Layers, Ruler, Printer, Activity, Cpu, Loader2, MessageSquare
} from 'lucide-react';

const AppLogo = ({ className = "w-12 h-12" }: { className?: string }) => (
  <svg viewBox="0 0 200 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="100" cy="100" r="95" fill="#1e293b" />
    <path d="M60 60 H140 V140 H60 Z" stroke="#64748b" strokeWidth="10" />
    <path d="M50 50 H150 V150 H50 Z" stroke="#cbd5e1" strokeWidth="4" />
    <circle cx="75" cy="75" r="5" fill="#fff" />
    <circle cx="125" cy="75" r="5" fill="#fff" />
    <circle cx="125" cy="125" r="5" fill="#fff" />
    <circle cx="75" cy="125" r="5" fill="#fff" />
  </svg>
);

const CautionRibbon = () => (
  <div className="fixed left-0 top-0 bottom-0 w-8 z-50 caution-tape no-print border-r border-slate-700" />
);

const StyledInput = ({ label, value, onChange, type = "number", suffix = "", step = "1" }: any) => (
  <div className="space-y-1.5 w-full">
    {label && <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider">{label}</label>}
    <div className="relative">
      <input 
        type={type}
        value={value}
        step={step}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-black font-bold focus:ring-2 focus:ring-blue-500 outline-none shadow-sm transition-all"
      />
      {suffix && <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">{suffix}</span>}
    </div>
  </div>
);

const App: React.FC = () => {
  const [projectInfo, setProjectInfo] = useState({
    projectName: 'Commercial Tower Retrofit',
    referenceId: 'JACK-2026-01',
  });

  const [inputs, setInputs] = useState<ColumnInput>({
    ID: 'COL-G1',
    b: 300,
    d: 400,
    fck: 30,
    fy: 415,
    Ast: 1608,
    Pn: 3200,
    fyj: 415,
    dj_main: 16,
    ds_j: 10,
    shape: ColumnShape.RECTANGULAR,
    wrapType: WrapType.FULL_JACKET,
    height: 3000,
    product: 'Renderoc RG'
  });

  const [results, setResults] = useState<DesignResult | null>(null);
  const [isCalculated, setIsCalculated] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [userComments, setUserComments] = useState('');

  const handleInputChange = (field: keyof ColumnInput, value: any) => {
    setIsCalculated(false); 
    setInputs(prev => ({ ...prev, [field]: value }));
  };

  const runDesign = () => {
    setIsCalculating(true);
    setTimeout(() => {
      setResults(calculateStrengthening(inputs));
      setIsCalculated(true);
      setIsCalculating(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 600);
  };

  const disclaimerText = "Disclaimer: Please treat the above document as a suggestion only and not finalised scheme. RCC Jacketing requires strict adherence to IS 15988 and concrete bonding protocols. Suitability needs to be reviewed by a licensed structural engineer.";

  return (
    <div className="min-h-screen text-slate-900 font-sans pl-8 bg-[#f8fafc] print:pl-0">
      <CautionRibbon />

      <header className="bg-[#1e293b] text-white p-6 shadow-xl border-b-4 border-yellow-500 relative overflow-hidden print:p-4 print:mb-4 print:bg-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-5">
            <div className="bg-white p-1 rounded-2xl">
              <AppLogo className="w-16 h-16" />
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tight flex items-center gap-2 print:hidden">
                SANKARSHANA [J]
              </h1>
              <h1 className="hidden print:block text-2xl font-black uppercase tracking-widest">
                RCC COLUMN JACKETING PROPOSAL (IS 15988)
              </h1>
              <p className="text-slate-400 text-[10px] uppercase font-bold tracking-[0.3em]">
                Column Cross-Sectional Enhancement Tool
              </p>
            </div>
          </div>
          <div className="no-print">
            <button onClick={() => window.print()} className="bg-yellow-500 hover:bg-yellow-600 px-6 py-3 rounded-2xl flex items-center gap-3 font-bold text-sm text-black transition-all">
              <Printer size={18} /> Print Design Report
            </button>
          </div>
        </div>
      </header>

      <div className="print-footer-fixed print-only">
        <div className="max-w-6xl mx-auto px-10">
          <p className="italic text-slate-500"> {disclaimerText} </p>
        </div>
      </div>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 print:block">
        <div className="lg:col-span-4 space-y-6">
          <section className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center gap-2">
              <FileText size={14} className="text-yellow-400" />
              <h2 className="font-bold text-sm uppercase tracking-wider">Project Data</h2>
            </div>
            <div className="p-6 space-y-4">
              <StyledInput label="Column ID" type="text" value={inputs.ID} onChange={(v: string) => handleInputChange('ID', v)} />
              <StyledInput label="Ref ID" type="text" value={projectInfo.referenceId} onChange={(v: string) => setProjectInfo({...projectInfo, referenceId: v})} />
            </div>
          </section>

          <section className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center gap-2">
              <HardDrive size={14} className="text-yellow-400" />
              <h2 className="font-bold text-sm uppercase tracking-wider">Existing Section</h2>
            </div>
            <div className="p-6 space-y-4">
              <StyledInput label="Breadth (b)" value={inputs.b} suffix="mm" onChange={(v: number) => handleInputChange('b', Number(v))} />
              <StyledInput label="Depth (d)" value={inputs.d} suffix="mm" onChange={(v: number) => handleInputChange('d', Number(v))} />
              <StyledInput label="Exist Concrete fck" value={inputs.fck} suffix="MPa" onChange={(v: number) => handleInputChange('fck', Number(v))} />
              <StyledInput label="Steel fy" value={inputs.fy} suffix="MPa" onChange={(v: number) => handleInputChange('fy', Number(v))} />
              <StyledInput label="Exist Steel Ast" value={inputs.Ast} suffix="mm²" onChange={(v: number) => handleInputChange('Ast', Number(v))} />
            </div>
          </section>

          <section className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center gap-2">
              <Layers size={14} className="text-yellow-400" />
              <h2 className="font-bold text-sm uppercase tracking-wider">Design / Jacket</h2>
            </div>
            <div className="p-6 space-y-4">
              <StyledInput label="Required Load (Pn)" value={inputs.Pn} suffix="kN" onChange={(v: number) => handleInputChange('Pn', Number(v))} />
              <StyledInput label="Jacket Steel fy" value={inputs.fyj} suffix="MPa" onChange={(v: number) => handleInputChange('fyj', Number(v))} />
              <StyledInput label="Jacket Main Dia" value={inputs.dj_main} suffix="mm" onChange={(v: number) => handleInputChange('dj_main', Number(v))} />
              <StyledInput label="Stirrup Dia" value={inputs.ds_j} suffix="mm" onChange={(v: number) => handleInputChange('ds_j', Number(v))} />
              <StyledInput label="Clear Height" value={inputs.height} suffix="mm" onChange={(v: number) => handleInputChange('height', Number(v))} />
            </div>
          </section>

          <button onClick={runDesign} disabled={isCalculating} className="w-full py-5 rounded-3xl font-black text-lg bg-blue-600 hover:bg-blue-700 text-white shadow-2xl transition-all flex items-center justify-center gap-4">
            {isCalculating ? <Loader2 className="animate-spin" /> : <Cpu />} <span>Process Design</span>
          </button>
        </div>

        <div className="lg:col-span-8 space-y-8 print:block">
          {isCalculated && results ? (
            <div className="animate-in fade-in slide-in-from-bottom-6 duration-700 space-y-8">
              <ThreeDView dimensions={{...inputs, bj: results.bj_rev, dj: results.dj_rev, nj: results.nj, dia_j: results.dia_j, Jsp: results.Jsp, fck_micro: results.fck_micro}} />
              
              <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-6 rounded-3xl shadow-xl border border-slate-100">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Final Section</span>
                  <div className="text-2xl font-black text-slate-600">{results.bj_rev}x{results.dj_rev}<span className="text-xs ml-1">mm</span></div>
                </div>
                <div className="bg-white p-6 rounded-3xl shadow-xl border border-slate-100">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Jacket Thickness</span>
                  <div className="text-2xl font-black text-blue-900">{results.djr}<span className="text-xs ml-1">mm</span></div>
                </div>
                <div className="bg-white p-6 rounded-3xl shadow-xl border border-slate-100">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Microconcrete</span>
                  <div className="text-2xl font-black text-blue-900">M{results.fck_micro}</div>
                </div>
                <div className="bg-emerald-50 p-6 rounded-3xl border-2 border-emerald-500 flex flex-col justify-center">
                  <span className="text-[10px] font-black uppercase tracking-widest mb-1 opacity-60">Status</span>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="text-emerald-600" size={16} />
                    <span className="text-xl font-black uppercase">OPTIMIZED</span>
                  </div>
                </div>
              </section>

              <EffectivenessSimulation results={results} />
              
              <section className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
                <div className="bg-slate-900 text-white px-8 py-4 flex items-center gap-2">
                  <Activity size={14} className="text-yellow-400" />
                  <h3 className="font-black text-[10px] uppercase tracking-widest">Calculations (IS 15988 Guidance)</h3>
                </div>
                <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50/50">
                  {results.steps.map((step, i) => (
                    <div key={i} className="border-l-4 border-blue-600 pl-4 py-3 bg-white rounded-xl shadow-sm border border-slate-200">
                      <div className="text-[9px] font-black text-slate-500 uppercase">{step.title} ({step.notation})</div>
                      <div className="text-[8px] text-blue-600 font-bold mb-1 italic">{step.formula}</div>
                      <div className="font-mono text-[11px] text-slate-900 font-bold">{step.result} {step.units}</div>
                    </div>
                  ))}
                </div>
              </section>
              
              <EngineeringDrawing inputs={inputs} results={results} />

              <section className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
                <div className="bg-slate-900 text-white px-8 py-4 flex items-center gap-2">
                  <MessageSquare size={14} className="text-yellow-400" />
                  <h3 className="font-black text-[10px] uppercase tracking-widest">Remarks & Recommendations</h3>
                </div>
                <div className="p-8">
                  <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-2xl">
                    <span className="text-[10px] font-bold text-yellow-800 uppercase block mb-1">Product Suggestion</span>
                    <p className="font-bold text-slate-800">{results.fck_micro <= 35 ? 'Renderoc RGS' : results.fck_micro <= 50 ? 'Renderoc RG' : 'Renderoc RG SPL'}</p>
                  </div>
                  <textarea value={userComments} onChange={(e) => setUserComments(e.target.value)} placeholder="Additional field notes..." className="w-full h-32 px-6 py-4 bg-[#f8fafc] border border-slate-200 rounded-3xl outline-none resize-none print:hidden" />
                  {userComments && <div className="hidden print:block whitespace-pre-wrap text-xs">{userComments}</div>}
                </div>
              </section>
            </div>
          ) : (
            <div className="h-[500px] flex flex-col items-center justify-center text-center p-12 bg-white rounded-[3rem] border-4 border-dashed border-slate-200 opacity-60">
              <AppLogo className="w-24 h-24 mb-6" />
              <h2 className="text-xl font-black text-slate-400 uppercase tracking-widest">Awaiting Analysis</h2>
              <p className="max-w-md text-xs text-slate-400 font-medium mt-4">Provide column dimensions and required load for RCC Jacketing Design.</p>
            </div>
          )}
        </div>
      </main>

      <footer className="max-w-7xl mx-auto px-6 pb-12 pt-8 print:hidden">
        <div className="border-t border-slate-200 pt-8 space-y-4">
          <p className="text-[10px] text-slate-400 leading-relaxed text-center max-w-4xl mx-auto italic"> {disclaimerText} </p>
          <p className="text-center text-[11px] font-black text-slate-500 uppercase tracking-[0.4em]"> Tool Architect : Manoj Vasudev @2026 </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
