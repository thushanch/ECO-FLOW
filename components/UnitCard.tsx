import React from 'react';
import { UnitConfig, UnitType } from '../types';
import * as Icons from 'lucide-react';

interface UnitCardProps {
  unit: UnitConfig;
  isSelected: boolean;
  canAfford: boolean;
  onClick: () => void;
}

const UnitCard: React.FC<UnitCardProps> = ({ unit, isSelected, canAfford, onClick }) => {
  // Dynamic icon rendering
  const IconComponent = (Icons as any)[unit.icon] || Icons.Circle;

  return (
    <button
      onClick={onClick}
      disabled={!canAfford && !isSelected}
      className={`
        relative flex flex-col items-center p-3 rounded-xl border-2 transition-all duration-200 w-32 shrink-0 snap-center
        ${isSelected ? 'border-cyan-400 bg-slate-800 scale-105 shadow-[0_0_15px_rgba(34,211,238,0.5)]' : 'border-slate-700 bg-slate-800/80 hover:bg-slate-700'}
        ${!canAfford ? 'opacity-50 grayscale cursor-not-allowed' : 'cursor-pointer'}
      `}
    >
      <div className={`p-2 rounded-full mb-2 ${unit.color} text-white shadow-lg`}>
        <IconComponent size={20} />
      </div>
      <span className="text-xs font-bold text-slate-200 text-center leading-tight min-h-[2rem] flex items-center justify-center">
        {unit.type}
      </span>
      <div className="mt-2 text-xs font-mono text-emerald-400 bg-slate-900 px-2 py-0.5 rounded">
        ${unit.cost}
      </div>
      
      {/* Mini stats indicators */}
      <div className="flex gap-1 mt-2">
         {unit.infiltrationRate > 0 && <div className="w-1.5 h-1.5 rounded-full bg-blue-500" title="Infiltration"></div>}
         {unit.heatReduction > 0 && <div className="w-1.5 h-1.5 rounded-full bg-orange-500" title="Heat Reduction"></div>}
         {unit.storageCapacity > 20 && <div className="w-1.5 h-1.5 rounded-full bg-purple-500" title="High Storage"></div>}
      </div>
    </button>
  );
};

export default UnitCard;