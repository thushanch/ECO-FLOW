import { UnitConfig, UnitType, SurfaceType } from './types';
import { CloudRain, Droplets, Hammer, Leaf, Trees, Waves } from 'lucide-react';

export const GRID_SIZE = 6;
export const TICK_RATE_MS = 1000;
export const STARTING_FUNDS = 15000;

export const UNITS: Record<UnitType, UnitConfig> = {
  [UnitType.RAIN_GARDEN]: {
    type: UnitType.RAIN_GARDEN,
    cost: 800,
    description: "Replaces concrete. Absorb runoff.",
    infiltrationRate: 15,
    storageCapacity: 30,
    heatReduction: 10,
    runoffReduction: 0.8,
    color: 'bg-emerald-500',
    icon: 'Leaf'
  },
  [UnitType.RETENTION_POND]: {
    type: UnitType.RETENTION_POND,
    cost: 2500,
    description: "Massive water storage. Flood mitigation.",
    infiltrationRate: 5,
    storageCapacity: 100,
    heatReduction: 20,
    runoffReduction: 1.0,
    color: 'bg-blue-600',
    icon: 'Waves'
  },
  [UnitType.PERMEABLE_PAVEMENT]: {
    type: UnitType.PERMEABLE_PAVEMENT,
    cost: 1200,
    description: "Roads that let water through.",
    infiltrationRate: 20,
    storageCapacity: 10,
    heatReduction: 5,
    runoffReduction: 0.6,
    color: 'bg-stone-400',
    icon: 'Droplets'
  },
  [UnitType.GREEN_ROOF]: {
    type: UnitType.GREEN_ROOF,
    cost: 1500,
    description: "Plants on buildings. High evaporation.",
    infiltrationRate: 10,
    storageCapacity: 20,
    heatReduction: 25,
    runoffReduction: 0.5,
    color: 'bg-lime-600',
    icon: 'Trees'
  },
  [UnitType.BIOSWALE]: {
    type: UnitType.BIOSWALE,
    cost: 600,
    description: "Channels water and filters it.",
    infiltrationRate: 25,
    storageCapacity: 15,
    heatReduction: 5,
    runoffReduction: 0.7,
    color: 'bg-teal-600',
    icon: 'Trees'
  },
  [UnitType.DEMOLISH]: {
    type: UnitType.DEMOLISH,
    cost: 200,
    description: "Remove improvement.",
    infiltrationRate: 0,
    storageCapacity: 0,
    heatReduction: 0,
    runoffReduction: 0,
    color: 'bg-red-500',
    icon: 'Hammer'
  }
};

export const SURFACE_PROPERTIES: Record<SurfaceType, { infiltration: number, heat: number, runoffCoeff: number }> = {
  [SurfaceType.CONCRETE]: { infiltration: 0, heat: 90, runoffCoeff: 0.95 },
  [SurfaceType.ASPHALT]: { infiltration: 0, heat: 100, runoffCoeff: 0.90 },
  [SurfaceType.BUILDING]: { infiltration: 0, heat: 80, runoffCoeff: 1.0 }, // Roof runoff
  [SurfaceType.GRASS]: { infiltration: 30, heat: 20, runoffCoeff: 0.3 },
  [SurfaceType.WATER]: { infiltration: 5, heat: 10, runoffCoeff: 0 },
  [SurfaceType.WETLAND]: { infiltration: 50, heat: 15, runoffCoeff: 0.1 },
};
