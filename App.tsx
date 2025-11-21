import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  GRID_SIZE, 
  TICK_RATE_MS, 
  STARTING_FUNDS, 
  UNITS, 
  SURFACE_PROPERTIES 
} from './constants';
import { 
  CellData, 
  SurfaceType, 
  UnitType, 
  GameStats, 
  WeatherState, 
  LogEntry 
} from './types';
import GridCell from './components/GridCell';
import UnitCard from './components/UnitCard';
import { getAdvisorMessage, generateRandomEvent } from './services/geminiService';
import { CloudRain, Sun, CloudLightning, AlertTriangle, Droplets, ThermometerSun } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';

const App: React.FC = () => {
  // --- State ---
  const [grid, setGrid] = useState<CellData[]>([]);
  const [stats, setStats] = useState<GameStats>({
    funds: STARTING_FUNDS,
    happiness: 80,
    waterStored: 0,
    runoff: 0,
    evaporation: 0,
    precipitation: 0,
    ecoScore: 50,
    turn: 0,
  });
  const [weather, setWeather] = useState<WeatherState>('SUNNY');
  const [selectedTool, setSelectedTool] = useState<UnitType | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [advisorMessage, setAdvisorMessage] = useState<string>("Welcome to the Concrete Heat Island. We need to fix this mess.");
  const [showStormAlert, setShowStormAlert] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // --- Initialization ---
  useEffect(() => {
    const initialGrid: CellData[] = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => {
      const x = i % GRID_SIZE;
      const y = Math.floor(i / GRID_SIZE);
      // Procedural generation for "Concrete Jungle"
      const isCenter = x > 1 && x < 4 && y > 1 && y < 4;
      let surface = SurfaceType.CONCRETE;
      
      if (Math.random() > 0.7) surface = SurfaceType.BUILDING;
      if (Math.random() > 0.8) surface = SurfaceType.ASPHALT;
      if (isCenter && Math.random() > 0.5) surface = SurfaceType.BUILDING; // Dense center

      // Base properties
      const props = SURFACE_PROPERTIES[surface];
      
      return {
        id: `cell-${i}`,
        x,
        y,
        surface,
        waterLevel: 0,
        saturation: 0,
        heat: props.heat,
        elevation: Math.random() * 10, // Slight elevation variance for future flow logic
        hasImprovement: false
      };
    });
    setGrid(initialGrid);
    
    // Initial Advisor
    addLog("City Planner initialized. Assessment: CRITICAL HEAT LEVELS.", "info");
  }, []);

  // Scroll logs
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  // --- Helpers ---
  const addLog = (message: string, type: LogEntry['type']) => {
    setLogs(prev => [...prev.slice(-9), { id: Date.now().toString(), message, type, timestamp: Date.now() }]);
  };

  // --- Game Loop (The Cycle Engine) ---
  useEffect(() => {
    const interval = setInterval(() => {
      tick();
    }, TICK_RATE_MS);
    return () => clearInterval(interval);
  }, [stats.turn, weather, grid]);

  const tick = async () => {
    setStats(prev => ({ ...prev, turn: prev.turn + 1 }));
    
    // 1. Weather Logic & Random Events
    handleWeatherAndEvents(stats.turn);

    // 2. Physics Simulation
    setGrid(prevGrid => {
      let totalRunoff = 0;
      let totalStored = 0;
      let totalEvaporation = 0;
      let totalPrecipitation = 0;

      const newGrid = prevGrid.map(cell => {
        // A. Precipitation Input
        let rainInput = 0;
        if (weather === 'RAINY') rainInput = 10;
        if (weather === 'STORM') rainInput = 30;
        totalPrecipitation += rainInput;

        // B. Determine Cell Properties (Native vs Improved)
        let infiltrationRate = SURFACE_PROPERTIES[cell.surface].infiltration;
        let storageCap = 5; // Base tiny storage
        let heatGen = SURFACE_PROPERTIES[cell.surface].heat;
        let runoffCoeff = SURFACE_PROPERTIES[cell.surface].runoffCoeff;

        if (cell.hasImprovement && cell.improvement) {
          const unit = UNITS[cell.improvement];
          infiltrationRate = Math.max(infiltrationRate, unit.infiltrationRate);
          storageCap += unit.storageCapacity;
          heatGen -= unit.heatReduction;
          runoffCoeff *= (1 - unit.runoffReduction);
        }

        // C. Water Balance Logic: P = Q + E + dS
        let currentWater = cell.waterLevel + rainInput;
        
        // Infiltration (Water moves to saturation/groundwater)
        const absorbed = Math.min(currentWater, infiltrationRate);
        currentWater -= absorbed;
        
        // Storage limit check
        const stored = Math.min(currentWater, storageCap);
        let overflow = currentWater - stored;

        // Runoff Calculation
        const runoff = overflow * runoffCoeff; 
        // If improved (e.g. retention pond), it holds more, so overflow is less. 
        // But if concrete, runoff is basically 100% of overflow.
        
        // Remaining water stays on surface (flooding if > storageCap)
        let finalSurfaceWater = stored + (overflow - runoff);

        // Evaporation (Cooling)
        let evap = 0;
        if (weather === 'SUNNY' && finalSurfaceWater > 0) {
            evap = 2 + (cell.hasImprovement ? 2 : 0); // Plants transpiring
            finalSurfaceWater = Math.max(0, finalSurfaceWater - evap);
            heatGen -= 5; // Evaporative cooling
        }

        // Update Globals for this tick
        totalRunoff += runoff;
        totalStored += stored; // Roughly
        totalEvaporation += evap;

        return {
          ...cell,
          waterLevel: finalSurfaceWater,
          heat: Math.max(10, Math.min(100, heatGen + (weather === 'SUNNY' ? 1 : -1))), // Heat accumulation
          saturation: Math.min(100, cell.saturation + absorbed * 0.1)
        };
      });

      // Update Global Stats based on aggregate grid data
      setStats(prev => {
        // Eco Logic
        const runoffPenalty = totalRunoff * 0.5; // Runoff damages infrastructure/happiness
        const heatPenalty = newGrid.reduce((acc, c) => acc + c.heat, 0) / newGrid.length > 80 ? 2 : 0;
        
        return {
          ...prev,
          runoff: totalRunoff,
          waterStored: totalStored,
          evaporation: totalEvaporation,
          precipitation: totalPrecipitation,
          happiness: Math.max(0, Math.min(100, prev.happiness - (runoffPenalty * 0.05) - heatPenalty + (totalStored > 50 ? 1 : 0))),
          ecoScore: Math.min(100, Math.max(0, prev.ecoScore + (totalStored * 0.1) - (totalRunoff * 0.05)))
        };
      });

      return newGrid;
    });
    
    // Advisor Check every 10 turns
    if (stats.turn % 10 === 0) {
      const msg = await getAdvisorMessage(stats, weather);
      setAdvisorMessage(msg);
      addLog(msg, "info");
    }
  };

  const handleWeatherAndEvents = async (turn: number) => {
    // Simple Weather State Machine
    if (weather === 'SUNNY' && Math.random() > 0.85) {
      setWeather('RAINY');
      addLog("It's starting to rain.", "info");
    } else if (weather === 'RAINY' && Math.random() > 0.7) {
      if (Math.random() > 0.8) {
        triggerStorm();
      } else {
        setWeather('SUNNY');
        addLog("Sky is clearing.", "success");
      }
    } else if (weather === 'STORM' && Math.random() > 0.6) {
       setWeather('RAINY');
       setShowStormAlert(false);
       addLog("The storm is breaking.", "success");
    }

    // Random AI Events
    if (turn > 5 && turn % 25 === 0) {
       const evt = await generateRandomEvent(turn);
       addLog(`EVENT: ${evt.title}`, "warning");
       setStats(prev => ({ 
         ...prev, 
         funds: prev.funds + evt.cost,
       }));
       // Apply water effect globally for a bit of chaos
       if (evt.waterChange !== 0) {
         setGrid(g => g.map(c => ({...c, waterLevel: Math.max(0, c.waterLevel + evt.waterChange)})));
       }
    }
  };

  const triggerStorm = () => {
    setWeather('STORM');
    setShowStormAlert(true);
    addLog("WARNING: 100-YEAR STORM EVENT DETECTED!", "danger");
    // Intense music cue would go here
  };

  // --- Interaction ---
  const handleCellClick = (cellId: string) => {
    if (!selectedTool) return;
    
    const unit = UNITS[selectedTool];
    
    if (stats.funds < unit.cost) {
      addLog("Insufficient funds!", "warning");
      return;
    }

    setGrid(prev => prev.map(cell => {
      if (cell.id !== cellId) return cell;

      // Check valid placement
      if (selectedTool === UnitType.GREEN_ROOF && cell.surface !== SurfaceType.BUILDING) {
        addLog("Green Roofs must be placed on Buildings.", "warning");
        return cell;
      }
      if (selectedTool === UnitType.PERMEABLE_PAVEMENT && cell.surface !== SurfaceType.ASPHALT) {
         addLog("Only Asphalt can be replaced with Permeable Pavement.", "warning");
         return cell;
      }
      if (selectedTool === UnitType.DEMOLISH) {
         return { ...cell, hasImprovement: false, improvement: undefined };
      }

      // Apply Cost
      setStats(s => ({ ...s, funds: s.funds - unit.cost }));
      addLog(`Constructed ${unit.type}`, "success");

      return {
        ...cell,
        hasImprovement: true,
        improvement: selectedTool
      };
    }));
  };

  // --- Render Helpers ---
  const getWeatherIcon = () => {
    if (weather === 'SUNNY') return <Sun className="text-yellow-400 animate-pulse" size={32} />;
    if (weather === 'RAINY') return <CloudRain className="text-blue-400" size={32} />;
    return <CloudLightning className="text-purple-400 animate-bounce" size={32} />;
  };

  // Data for chart
  const chartData = [
    { name: 'P', value: stats.precipitation, fill: '#60a5fa' }, // Precip
    { name: 'Q', value: stats.runoff, fill: '#ef4444' }, // Runoff
    { name: 'E', value: stats.evaporation, fill: '#34d399' }, // Evap
    { name: 'S', value: stats.waterStored, fill: '#a78bfa' }, // Storage
  ];

  return (
    <div className="flex flex-col h-screen w-full bg-slate-900 text-slate-100 font-sans">
      
      {/* HEADER HUD */}
      <header className="flex-none h-20 bg-slate-800 border-b border-slate-700 flex items-center px-4 justify-between shadow-lg z-20 relative">
        <div className="flex items-center gap-4">
           <div className="bg-slate-900 p-2 rounded-lg border border-slate-600">
             {getWeatherIcon()}
           </div>
           <div>
             <h1 className="text-xl font-black tracking-wider text-cyan-400">ECO-FLOW</h1>
             <div className="text-xs text-slate-400">Turn: {stats.turn} | {weather}</div>
           </div>
        </div>

        {/* Stats Bar */}
        <div className="flex gap-6 text-sm md:text-base">
           <div className="flex flex-col items-center">
             <span className="text-emerald-400 font-mono font-bold">${stats.funds.toLocaleString()}</span>
             <span className="text-xs text-slate-500 uppercase">Funds</span>
           </div>
           <div className="flex flex-col items-center">
             <span className={`${stats.happiness < 50 ? 'text-red-500' : 'text-cyan-400'} font-bold`}>{stats.happiness.toFixed(0)}%</span>
             <span className="text-xs text-slate-500 uppercase">Public Joy</span>
           </div>
           <div className="flex flex-col items-center">
             <span className="text-purple-400 font-bold">{stats.ecoScore.toFixed(0)}</span>
             <span className="text-xs text-slate-500 uppercase">Eco-Score</span>
           </div>
        </div>

        {/* Mini Hydrological Equation Visualization */}
        <div className="hidden md:block w-48 h-16">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                   <Tooltip contentStyle={{backgroundColor: '#1e293b', border: 'none'}} />
                   <Bar dataKey="value" radius={[4, 4, 0, 0]} />
                   <XAxis dataKey="name" hide />
                </BarChart>
            </ResponsiveContainer>
            <div className="text-[10px] text-center text-slate-500 -mt-2">P = Q + E + ΔS</div>
        </div>
      </header>

      {/* STORM OVERLAY */}
      {showStormAlert && (
        <div className="absolute top-24 left-0 right-0 z-50 flex justify-center pointer-events-none">
           <div className="bg-red-600/90 text-white px-6 py-2 rounded-full animate-pulse flex items-center gap-2 shadow-[0_0_30px_rgba(220,38,38,0.8)]">
              <AlertTriangle /> 100-YEAR STORM EVENT IN PROGRESS
           </div>
        </div>
      )}

      {/* MAIN CONTENT */}
      <main className="flex-1 relative overflow-hidden flex flex-col md:flex-row">
        
        {/* LEFT: Game Log & Advisor */}
        <aside className="hidden md:flex flex-col w-64 bg-slate-900/50 border-r border-slate-800 p-4 gap-4">
           <div className="bg-slate-800 p-4 rounded-lg border border-cyan-900/50 shadow-lg">
             <div className="flex items-center gap-2 mb-2 text-cyan-400 font-bold">
                <div className="w-2 h-2 bg-cyan-400 rounded-full animate-ping"></div>
                City Planner AI
             </div>
             <p className="text-sm text-slate-300 italic">"{advisorMessage}"</p>
           </div>

           <div className="flex-1 overflow-hidden flex flex-col">
             <h3 className="text-xs uppercase font-bold text-slate-500 mb-2">Systems Log</h3>
             <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-2 pr-2">
               {logs.map(log => (
                 <div key={log.id} className={`text-xs p-2 rounded border-l-2 ${
                    log.type === 'danger' ? 'border-red-500 bg-red-900/20' :
                    log.type === 'warning' ? 'border-orange-500 bg-orange-900/20' :
                    log.type === 'success' ? 'border-emerald-500 bg-emerald-900/20' :
                    'border-blue-500 bg-blue-900/20'
                 }`}>
                   {log.message}
                 </div>
               ))}
             </div>
           </div>
        </aside>

        {/* CENTER: Isometric Grid */}
        <div className="flex-1 bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
          {/* Background Decoration */}
          <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-800 via-slate-950 to-black"></div>
          
          {/* The Grid Container */}
          <div className="relative" style={{ 
              width: 'min(90vw, 600px)', 
              height: 'min(90vw, 600px)',
              transform: 'rotateX(45deg) rotateZ(-45deg)',
              transformStyle: 'preserve-3d'
            }}>
             <div className={`grid grid-cols-${GRID_SIZE} gap-1 w-full h-full transition-colors duration-1000 ${weather === 'STORM' ? 'brightness-50' : ''}`}>
                {grid.map(cell => (
                   <GridCell 
                      key={cell.id} 
                      cell={cell} 
                      onClick={() => handleCellClick(cell.id)} 
                   />
                ))}
             </div>
          </div>

          {/* Mobile Advisor Toast */}
          <div className="md:hidden absolute top-4 left-4 right-4 bg-slate-800/90 p-3 rounded border border-cyan-500/30 text-xs backdrop-blur-sm">
             <span className="text-cyan-400 font-bold">AI:</span> {advisorMessage}
          </div>
        </div>

      </main>

      {/* FOOTER: Intervention Deck */}
      <footer className="h-48 bg-slate-900 border-t border-slate-700 z-20 flex flex-col">
         <div className="px-4 py-2 flex justify-between items-center border-b border-slate-800">
           <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Civil Engineering Toolkit</span>
           <div className="text-xs text-slate-400 flex gap-4">
             <span className="flex items-center gap-1"><Droplets size={12}/> Infiltration</span>
             <span className="flex items-center gap-1"><ThermometerSun size={12}/> Cooling</span>
           </div>
         </div>
         
         <div className="flex-1 overflow-x-auto flex items-center gap-4 px-4 snap-x pb-2">
            {Object.values(UNITS).map((unit) => (
              <UnitCard 
                key={unit.type} 
                unit={unit} 
                isSelected={selectedTool === unit.type} 
                canAfford={stats.funds >= unit.cost}
                onClick={() => setSelectedTool(unit.type === selectedTool ? null : unit.type)}
              />
            ))}
         </div>
      </footer>

    </div>
  );
};

export default App;
