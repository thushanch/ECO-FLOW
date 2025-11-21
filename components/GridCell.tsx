import React from 'react';
import { CellData, SurfaceType, UnitType } from '../types';
import { Droplets, Building2, Waves, Trees, Leaf } from 'lucide-react';

interface GridCellProps {
  cell: CellData;
  onClick: () => void;
}

const GridCell: React.FC<GridCellProps> = ({ cell, onClick }) => {
  // Determine base color based on surface
  let baseClass = 'bg-slate-600'; // Default concrete
  let Icon = null;

  switch (cell.surface) {
    case SurfaceType.CONCRETE:
      baseClass = 'bg-slate-500 border-t-4 border-slate-400';
      break;
    case SurfaceType.ASPHALT:
      baseClass = 'bg-slate-800 border-t-4 border-slate-700';
      break;
    case SurfaceType.BUILDING:
      baseClass = 'bg-slate-700 border-t-8 border-slate-600'; // Taller
      Icon = Building2;
      break;
    case SurfaceType.GRASS:
      baseClass = 'bg-emerald-700 border-t-4 border-emerald-600';
      break;
    case SurfaceType.WATER:
      baseClass = 'bg-blue-600 border-t-2 border-blue-500';
      break;
    case SurfaceType.WETLAND:
      baseClass = 'bg-teal-800 border-t-4 border-teal-700';
      break;
  }

  // Overlay logic for improvements
  if (cell.hasImprovement) {
    switch (cell.improvement) {
      case UnitType.GREEN_ROOF:
        baseClass = 'bg-lime-700 border-t-8 border-lime-600'; // Green roof logic
        Icon = Leaf;
        break;
      case UnitType.RAIN_GARDEN:
        baseClass = 'bg-emerald-500 border-t-4 border-emerald-400';
        Icon = Trees;
        break;
      case UnitType.RETENTION_POND:
        baseClass = 'bg-blue-800 border-t-2 border-blue-700';
        Icon = Waves;
        break;
      case UnitType.PERMEABLE_PAVEMENT:
        baseClass = 'bg-stone-500 border-t-4 border-stone-400 bg-[url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjNzgzNTA1IiAvPgo8Y2lyY2xlIGN4PSIyIiBjeT0iMiIgcj0iMSIgZmlsbD0iIzQ0NDA0NCIgb3BhY2l0eT0iMC41Ii8+Cjwvc3ZnPg==")]';
        break;
      case UnitType.BIOSWALE:
        baseClass = 'bg-teal-600 border-t-4 border-teal-500';
        break;
    }
  }

  // Water overlay (Visualizing the Flood)
  const waterOpacity = Math.min(cell.waterLevel / 80, 0.9); // Cap at 90% opacity
  
  // Heat overlay (Visualizing Heat Island) - Red tint if heat is high
  const heatOpacity = Math.max((cell.heat - 50) / 100, 0);

  return (
    <div
      onClick={onClick}
      className={`
        relative group w-full h-full aspect-square rounded-sm shadow-2xl cursor-pointer transition-transform duration-100 hover:scale-105 hover:z-10
        ${baseClass}
      `}
    >
      {/* Icon / Content */}
      <div className="absolute inset-0 flex items-center justify-center text-white/50 pointer-events-none">
        {Icon && <Icon size={24} />}
      </div>

      {/* Water Overlay */}
      {cell.waterLevel > 0 && (
        <div 
          className="absolute inset-0 bg-blue-500 transition-all duration-500 ease-in-out flex items-end justify-center overflow-hidden rounded-sm"
          style={{ height: `${Math.min(cell.waterLevel, 100)}%`, opacity: 0.7, bottom: 0, top: 'auto' }}
        >
           <div className="w-full h-1 bg-white/30 animate-pulse"></div>
        </div>
      )}

      {/* Heat Haze Overlay (only if hot and dry) */}
      {cell.waterLevel < 10 && cell.heat > 60 && (
        <div 
           className="absolute inset-0 bg-red-500 mix-blend-overlay pointer-events-none"
           style={{ opacity: heatOpacity }}
        ></div>
      )}

      {/* Data tooltip on hover */}
      <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-slate-900 text-[10px] text-white p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity w-24 z-50 border border-slate-600 pointer-events-none">
        <div>Water: {cell.waterLevel.toFixed(0)}%</div>
        <div>Heat: {cell.heat.toFixed(0)}°C</div>
      </div>
    </div>
  );
};

export default GridCell;
