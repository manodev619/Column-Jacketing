
import React, { useRef } from 'react';
import { ColumnInput, DesignResult } from '../types';
import { FileDown, Ruler } from 'lucide-react';

interface Props {
  inputs: ColumnInput;
  results: DesignResult | null;
}

const EngineeringDrawing: React.FC<Props> = ({ inputs, results }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  if (!results) return null;

  const handleDownload = () => {
    if (!svgRef.current) return;
    const svgData = new XMLSerializer().serializeToString(svgRef.current);
    const canvas = document.createElement("canvas");
    const scaleFactor = 3;
    canvas.width = 1000 * scaleFactor;
    canvas.height = 700 * scaleFactor;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const img = new Image();
    const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    img.onload = () => {
      ctx.fillStyle = "white"; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const pngUrl = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.href = pngUrl; downloadLink.download = `Column_Jacketing_Detail_${Date.now()}.png`;
      document.body.appendChild(downloadLink); downloadLink.click();
      document.body.removeChild(downloadLink); URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const { b, d } = inputs;
  const { bj_rev, dj_rev, nj, dia_j, Jsp, ds_j } = results;

  const vbW = 1000; const vbH = 700;
  const scale = 0.8;
  const centerX = vbW / 2; const centerY = vbH / 2 - 50;
  
  const innerW = b * scale; const innerH = d * scale;
  const outerW = bj_rev * scale; const outerH = dj_rev * scale;

  const getRebarCoords = () => {
    const coords: [number, number][] = [];
    const cover = 40 * scale;
    const w = outerW - 2 * cover;
    const h = outerH - 2 * cover;
    
    coords.push([-w/2, -h/2], [w/2, -h/2], [w/2, h/2], [-w/2, h/2]);
    const remaining = nj - 4;
    if (remaining > 0) {
      const perSide = Math.floor(remaining / 4);
      for (let i = 1; i <= perSide; i++) {
        const f = i / (perSide + 1);
        coords.push([-w/2, -h/2 + f*h], [w/2, -h/2 + f*h], [-w/2 + f*w, -h/2], [-w/2 + f*w, h/2]);
      }
    }
    return coords;
  };

  const rebarCoords = getRebarCoords();

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mt-8 print:border-slate-300 print:mt-1">
      <div className="px-6 py-4 flex items-center justify-between border-b border-slate-100 print:hidden">
        <div className="flex items-center gap-3">
          <Ruler size={18} className="text-blue-600" />
          <h2 className="font-bold text-slate-800 tracking-tight uppercase text-xs">Sectional Detail (RCC Jacketing)</h2>
        </div>
        <button onClick={handleDownload} className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-[10px] text-white font-bold transition-all flex items-center gap-2">
          <FileDown size={14} /> Download Detail
        </button>
      </div>

      <div className="p-4 md:p-6 flex flex-col items-center bg-white print:p-0">
        <svg ref={svgRef} viewBox={`0 0 ${vbW} ${vbH}`} className="w-full h-auto bg-white">
          <defs>
            <pattern id="concrete-inner" width="20" height="20" patternUnits="userSpaceOnUse">
              <rect width="20" height="20" fill="#f1f5f9" />
              <circle cx="5" cy="5" r="0.5" fill="#94a3b8" />
            </pattern>
            <pattern id="jacket-concrete" width="10" height="10" patternUnits="userSpaceOnUse">
              <rect width="10" height="10" fill="#cbd5e1" />
              <circle cx="3" cy="3" r="0.3" fill="#64748b" />
            </pattern>
            <marker id="arrow" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="#334155" />
            </marker>
          </defs>

          <g transform={`translate(${centerX}, ${centerY})`}>
            {/* Jacket Concrete */}
            <rect x={-outerW/2} y={-outerH/2} width={outerW} height={outerH} fill="url(#jacket-concrete)" stroke="#475569" strokeWidth="2" />
            
            {/* Original Column Box (dashed) */}
            <rect x={-innerW/2} y={-innerH/2} width={innerW} height={innerH} fill="url(#concrete-inner)" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="5,5" />

            {/* Rebars */}
            {rebarCoords.map((c, i) => (
              <circle key={i} cx={c[0]} cy={c[1]} r={dia_j * scale / 2 + 2} fill="#1e293b" />
            ))}

            {/* Lateral Tie */}
            <rect x={-(outerW-80*scale)/2} y={-(outerH-80*scale)/2} width={outerW-80*scale} height={outerH-80*scale} fill="none" stroke="#b91c1c" strokeWidth="1.5" rx="4" />

            {/* L-Connectors (Illustrative) */}
            <path d={`M ${-innerW/2} ${-innerH/4} h -20 v -20`} fill="none" stroke="#facc15" strokeWidth="2" />
            <path d={`M ${innerW/2} ${innerH/4} h 20 v 20`} fill="none" stroke="#facc15" strokeWidth="2" />
            <path d={`M ${-innerW/4} ${innerH/2} v 20 h -20`} fill="none" stroke="#facc15" strokeWidth="2" />
            <path d={`M ${innerW/4} ${-innerH/2} v -20 h 20`} fill="none" stroke="#facc15" strokeWidth="2" />

            {/* Dimensions */}
            <g fill="#334155" fontSize="12" fontWeight="bold">
              <text x={0} y={outerH/2 + 40} textAnchor="middle">bj: {bj_rev} mm</text>
              <text x={outerW/2 + 40} y={0} transform={`rotate(90, ${outerW/2+40}, 0)`} textAnchor="middle">dj: {dj_rev} mm</text>
              <text x={0} y={-innerH/2 - 10} textAnchor="middle" fontSize="10" fill="#64748b">Original: {b}x{d}</text>
            </g>
          </g>
          
          <g transform="translate(50, 600)" fontSize="11" fill="#475569">
            <rect x="0" y="0" width="12" height="12" fill="#cbd5e1" stroke="#475569" />
            <text x="18" y="10">Microconcrete Jacket</text>
            <circle cx="6" cy="25" r="4" fill="#1e293b" />
            <text x="18" y="28">Main Rebars ({nj} Nos - {dia_j}mm)</text>
            <line x1="0" y1="42" x2="15" y2="42" stroke="#b91c1c" strokeWidth="2" />
            <text x="18" y="46">Lateral Ties ({ds_j}mm @ {Jsp}mm c/c)</text>
            <line x1="0" y1="60" x2="15" y2="60" stroke="#facc15" strokeWidth="2" />
            <text x="18" y="64">Shear L-Connectors (Dowels)</text>
          </g>
          
          <text x={vbW/2} y={vbH - 20} textAnchor="middle" fontSize="10" fill="#94a3b8" fontStyle="italic">Indicative detail for engineering approval. Reinforcement staggering and lap lengths as per IS 15988.</text>
        </svg>
      </div>
    </div>
  );
};

export default EngineeringDrawing;
