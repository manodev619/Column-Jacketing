
import React from 'react';
import { DesignResult } from '../types';
import { TrendingUp, BarChart3, Activity, Info } from 'lucide-react';

interface Props {
  results: DesignResult | null;
}

const EffectivenessSimulation: React.FC<Props> = ({ results }) => {
  if (!results) return null;

  const { Pu_exist, demand } = results;
  const maxValue = Math.max(Pu_exist, demand, 100);
  const getBarWidth = (val: number) => (val / maxValue) * 100;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition-all duration-500 print:shadow-none print:border-slate-300">
      <div className="bg-slate-50 px-6 py-4 flex items-center justify-between border-b border-slate-200 print:py-1 print:px-2">
        <div className="flex items-center gap-2">
          <BarChart3 size={18} className="text-blue-600 print:w-3" />
          <h2 className="font-bold text-slate-800 tracking-tight print:text-[8px]">Axial Capacity Analytics</h2>
        </div>
      </div>

      <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-10 print:p-2 print:gap-4">
        <div className="space-y-6 print:space-y-1">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 print:text-[7px]">
            <Activity size={14} className="print:w-2" /> Comparison (kN)
          </h3>
          
          <div className="space-y-5 print:space-y-2">
            <div>
              <div className="flex justify-between text-xs mb-1.5 font-bold text-slate-500 print:text-[7px] print:mb-0">
                <span>Existing Capacity (Pu_exist)</span>
                <span>{Pu_exist.toFixed(2)} kN</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden print:h-1.5">
                <div 
                  className="h-full bg-slate-400 transition-all duration-1000 ease-out"
                  style={{ width: `${getBarWidth(Pu_exist)}%` }}
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 border-dashed print:pt-1">
              <div className="flex justify-between text-xs mb-1.5 font-bold text-emerald-600 print:text-[7px] print:mb-0">
                <span>Required Demand (Pn)</span>
                <span>{demand.toFixed(2)} kN</span>
              </div>
              <div className="w-full h-3 bg-emerald-50 rounded-full overflow-hidden border border-emerald-100 print:h-1.5">
                <div 
                  className="h-full bg-emerald-500 transition-all duration-1000 ease-out"
                  style={{ width: `${getBarWidth(demand)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 print:gap-1">
          <div className="p-2.5 bg-blue-600 text-white rounded-xl shadow-lg print:p-1 print:rounded-sm">
            <Info size={18} className="print:w-3" />
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed font-medium print:text-[7px]">
            <span className="font-bold text-slate-800">Note:</span> RCC Jacketing as per IS 15988 involves increasing cross-section and reinforcement to meet new demands. The capacity after jacketing is verified to sustain the required service load Pn.
          </p>
        </div>
      </div>
    </div>
  );
};

export default EffectivenessSimulation;
