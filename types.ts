export enum SurfaceType {
  CONCRETE = 'Concrete', // High Runoff, High Heat
  ASPHALT = 'Asphalt', // Highest Runoff, Highest Heat
  BUILDING = 'Building', // Impervious
  GRASS = 'Grass', // Moderate Infiltration
  WATER = 'Water', // Storage
  WETLAND = 'Wetland', // High Storage, High Infiltration
}

export enum UnitType {
  RAIN_GARDEN = 'Rain Garden',
  RETENTION_POND = 'Retention Pond',
  PERMEABLE_PAVEMENT = 'Permeable Pavement',
  GREEN_ROOF = 'Green Roof',
  BIOSWALE = 'Bioswale',
  DEMOLISH = 'Demolish',
}

export interface CellData {
  id: string;
  x: number;
  y: number;
  surface: SurfaceType;
  waterLevel: number; // Current water depth (0-100)
  saturation: number; // Groundwater saturation (0-100)
  heat: number; // Heat Island contribution (0-100)
  elevation: number; // For flow direction
  hasImprovement: boolean;
  improvement?: UnitType;
}

export interface GameStats {
  funds: number;
  happiness: number;
  waterStored: number; // Delta S
  runoff: number; // Q
  evaporation: number; // E
  precipitation: number; // P
  ecoScore: number;
  turn: number;
}

export interface UnitConfig {
  type: UnitType;
  cost: number;
  description: string;
  infiltrationRate: number; // Water absorbed per tick
  storageCapacity: number; // Max water held
  heatReduction: number; // Cooling effect
  runoffReduction: number; // % reduction
  color: string;
  icon: string;
}

export type WeatherState = 'SUNNY' | 'RAINY' | 'STORM';

export interface LogEntry {
  id: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'danger';
  timestamp: number;
}