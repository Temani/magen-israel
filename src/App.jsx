
import React, { useState, useEffect, useCallback } from 'react';
import { GameState } from "@/Entities/GameState";
import { EventLog } from "@/Entities/EventLog";
import TopBar from './components/game/TopBar';
import RealIsraelMap from './components/game/RealIsraelMap';
import DefenseSystemsPanel from './components/game/DefenseSystemsPanel';
import EventLogPanel from './components/game/EventLogPanel';
import DifficultySelector from './components/game/DifficultySelector';
import { Button } from "./components/ui/button";
import { AlertTriangle, Target, Play, Settings } from "lucide-react";
import { Alert, AlertDescription } from "./components/ui/alert";

export default function GameDashboard() {
  const [gameState, setGameState] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [gameStarted, setGameStarted] = useState(false);
  const [error, setError] = useState(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState(null);
  const [showDifficultySelector, setShowDifficultySelector] = useState(false);

  useEffect(() => {
    initializeGame();
  }, []);

  useEffect(() => {
    let interval;
    if (gameStarted && gameState && !gameState.is_paused && selectedDifficulty) {
      // Game update interval scales with missile speed (higher speed means faster updates)
      // Max interval 2000ms, min 500ms for very fast missiles
      const updateInterval = 2000 - (selectedDifficulty.stats.missile_speed * 100); 
      interval = setInterval(() => {
        updateGameLogic();
      }, Math.max(500, updateInterval)); // Ensure interval doesn't go below 500ms
    }
    return () => clearInterval(interval);
  }, [gameStarted, gameState?.is_paused, selectedDifficulty]);

  const initializeGame = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Try to load existing game state
      const states = await GameState.list('-created_date', 1);
      
      if (states.length > 0) {
        const loadedState = states[0];
        setGameState(loadedState);
        setGameStarted(true);
        // Assuming difficulty stats are saved in game state if loaded
        if (loadedState.difficulty_stats) {
          // Reconstruct a "selectedDifficulty" object from saved stats
          // This assumes the structure of difficulty objects. A more robust solution might
          // involve loading predefined difficulty levels and matching by ID.
          setSelectedDifficulty({
            id: loadedState.difficulty_id,
            name: `Loaded Difficulty (Level ${loadedState.level})`, // Placeholder name
            level: loadedState.level,
            stats: loadedState.difficulty_stats,
            rewards: loadedState.difficulty_stats.rewards || { score_multiplier: 1 } // Ensure rewards exist
          });
        }
        await loadEvents(states[0].id);
      } else {
        setShowDifficultySelector(true); // If no game exists, show difficulty selector
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Error initializing game:', error);
      setError('שגיאה בטעינת המשחק');
      setLoading(false);
    }
  };

  const loadEvents = async (gameId) => {
    try {
      const gameEvents = await EventLog.filter({ game_id: gameId }, '-created_date', 20);
      setEvents(gameEvents);
    } catch (error) {
      console.error('Error loading events:', error);
      setEvents([]);
    }
  };

  const createNewGame = async (difficulty) => {
    try {
      setLoading(true);
      
      const initialState = {
        player_name: "מפקד ההגנה",
        level: difficulty.level,
        score: 0,
        budget: difficulty.stats.starting_budget,
        power_consumption: 15, // Reduced initial power consumption
        morale: 90, // Increased initial morale
        difficulty_id: difficulty.id,
        difficulty_stats: difficulty.stats,
        defense_systems: [
          {
            id: "system_1",
            type: "iron_dome",
            name: "כיפת ברזל - מרכז", // Renamed for better localization
            x: 35, // Adjusted X for RealIsraelMap
            y: 45, // Adjusted Y for RealIsraelMap
            range: 35, // Increased range
            active: true,
            ammo: 15 // Adjusted ammo
          }
        ],
        cities: [
          { name: "תל אביב", x: 34.5, y: 45, population: 460000, protection: 75, damaged: false },
          { name: "ירושלים", x: 40, y: 52, population: 870000, protection: 60, damaged: false },
          { name: "חיפה", x: 30, y: 28, population: 280000, protection: 50, damaged: false },
          { name: "באר שבע", x: 38, y: 78, population: 210000, protection: 40, damaged: false },
          { name: "אשדוד", x: 30, y: 58, population: 230000, protection: 35, damaged: false },
          { name: "נתניה", x: 32, y: 38, population: 230000, protection: 45, damaged: false }
        ],
        missiles: [],
        game_time: 0,
        is_paused: false,
        weather: "clear" // Added initial weather
      };

      const newGame = await GameState.create(initialState);
      setGameState(newGame);
      setGameStarted(true);
      setShowDifficultySelector(false); // Hide difficulty selector after game starts
      
      await addEvent(newGame.id, "success", `משחק החל ברמת קושי: ${difficulty.name}`, "מרכז הפיקוד");
      setLoading(false);
    } catch (error) {
      console.error('Error creating new game:', error);
      setError('שגיאה ביצירת משחק חדש');
      setLoading(false);
    }
  };

  const addEvent = async (gameId, severity, message, location = null) => {
    try {
      await EventLog.create({
        game_id: gameId,
        event_type: "alert",
        message,
        severity,
        location
      });
      
      await loadEvents(gameId);
    } catch (error) {
      console.error('Error adding event:', error);
    }
  };

  const updateGameLogic = async () => {
    if (!gameState || !selectedDifficulty) return; // Ensure difficulty is selected

    try {
      const updatedState = { ...gameState };
      let eventsToAdd = [];
      const diffStats = selectedDifficulty.stats;

      // Advanced missile attack logic based on difficulty
      if (Math.random() < diffStats.missile_frequency) {
        const targetCities = updatedState.cities.filter(c => !c.damaged);
        if (targetCities.length > 0) {
          const targetCity = targetCities[Math.floor(Math.random() * targetCities.length)];
          
          // Multiple missiles for higher difficulties
          const missileCount = selectedDifficulty.level > 2 ? Math.floor(Math.random() * (selectedDifficulty.level - 1)) + 1 : 1;
          
          for (let i = 0; i < missileCount; i++) {
            // Launch missiles from outside map boundaries
            const launchAngle = Math.random() * Math.PI * 2; // Random angle
            const launchDistance = 80 + Math.random() * 20; // Distance from target (simulates far launch)
            
            const newMissile = {
              id: `missile_${Date.now()}_${i}`,
              x: targetCity.x + Math.cos(launchAngle) * launchDistance, // Calculate initial x based on angle and distance
              y: targetCity.y + Math.sin(launchAngle) * launchDistance, // Calculate initial y based on angle and distance
              target_x: targetCity.x + (Math.random() - 0.5) * 5, // Small random offset for target
              target_y: targetCity.y + (Math.random() - 0.5) * 5, // Small random offset for target
              speed: diffStats.missile_speed,
              intercepted: false,
              type: diffStats.threat_types[Math.floor(Math.random() * diffStats.threat_types.length)] // Random threat type
            };
            
            updatedState.missiles.push(newMissile);
          }
          
          eventsToAdd.push({
            severity: "warning", 
            message: `${missileCount > 1 ? 'מטח טילים' : 'טיל'} שוגר לעבר ${targetCity.name}!`,
            location: targetCity.name
          });
        }
      }

      // Enhanced missile movement and check for interceptions
      updatedState.missiles = updatedState.missiles.map(missile => {
        if (missile.intercepted) return missile;

        const dx = missile.target_x - missile.x;
        const dy = missile.target_y - missile.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // If missile is close to target
        if (distance < 3) { // Increased hit radius slightly
          const targetCity = updatedState.cities.find(c => 
            Math.abs(c.x - missile.target_x) < 3 && Math.abs(c.y - missile.target_y) < 3
          );
          
          if (targetCity && !missile.intercepted) {
            targetCity.damaged = true;
            targetCity.protection = Math.max(0, targetCity.protection - 25); // Increased damage
            updatedState.morale = Math.max(0, updatedState.morale - (15 + selectedDifficulty.level * 5)); // Morale drop based on difficulty
            
            eventsToAdd.push({
              severity: "critical",
              message: `פגיעה ישירה ב${targetCity.name}! נגרם נזק כבד למוראל.`,
              location: targetCity.name
            });
          }
          
          return { ...missile, intercepted: true }; // Mark as intercepted (or exploded)
        }

        // Enhanced interception logic
        for (const system of updatedState.defense_systems) {
          if (!system.active || system.ammo <= 0) continue;
          
          const systemDistance = Math.sqrt(
            Math.pow(system.x - missile.x, 2) + Math.pow(system.y - missile.y, 2)
          );
          
          // Interception probability based on system range and missile type
          let interceptionChance = 0.7; // Base chance
          if (missile.type === 'ballistic') interceptionChance = 0.4; // Harder to intercept
          if (missile.type === 'long_range') interceptionChance = 0.5; // Slightly harder
          
          if (systemDistance <= system.range / 2.5 && Math.random() < interceptionChance) { // Adjusted range factor
            system.ammo--;
            updatedState.score += (100 * selectedDifficulty.rewards.score_multiplier); // Score based on difficulty multiplier
            updatedState.morale = Math.min(100, updatedState.morale + 3); // Small morale boost on interception
            
            eventsToAdd.push({
              severity: "success",
              message: `יירוט מוצלח! ${system.name} חיסל איום.`,
              location: system.name
            });
            
            return { ...missile, intercepted: true };
          }
        }

        // Move missile
        const moveX = (dx / distance) * missile.speed;
        const moveY = (dy / distance) * missile.speed;
        
        return {
          ...missile,
          x: Math.max(0, Math.min(100, missile.x + moveX)), // Clamp missile position to map bounds
          y: Math.max(0, Math.min(100, missile.y + moveY))
        };
      });

      // Remove old intercepted missiles and those that hit target after a delay
      updatedState.missiles = updatedState.missiles.filter(missile => 
        !missile.intercepted || Date.now() - parseInt(missile.id.split('_')[1]) < 4000 // Keep intercepted missiles for 4 seconds
      );

      // Auto-heal cities over time (slow recovery)
      updatedState.cities = updatedState.cities.map(city => ({
        ...city,
        protection: city.damaged ? Math.min(100, city.protection + 0.1) : city.protection, // Slow heal for damaged cities
        damaged: city.protection < 20 ? true : false // Re-evaluate damaged status
      }));

      updatedState.game_time += 2; // Increment game time

      await GameState.update(gameState.id, updatedState);
      setGameState(updatedState);

      // Add events to log
      for (const event of eventsToAdd) {
        await addEvent(gameState.id, event.severity, event.message, event.location);
      }
    } catch (error) {
      console.error('Error updating game logic:', error);
    }
  };

  const handleTogglePause = async () => {
    if (!gameState) return;
    
    try {
      const updated = { ...gameState, is_paused: !gameState.is_paused };
      await GameState.update(gameState.id, updated);
      setGameState(updated);
    } catch (error) {
      console.error('Error toggling pause:', error);
    }
  };

  const handlePurchaseSystem = async (systemType) => {
    if (!gameState) return;
    if (gameState.budget < systemType.cost) return;
    // Check against difficulty-based power limit
    if (gameState.power_consumption + systemType.power > (selectedDifficulty?.stats.power_limit || 100)) return;

    try {
      // Randomize new system placement within a reasonable range on the map
      const newX = 25 + Math.random() * 30; // Between 25 and 55 (arbitrary central region)
      const newY = 25 + Math.random() * 50; // Between 25 and 75

      const newSystem = {
        id: `system_${Date.now()}`,
        type: systemType.type,
        name: `${systemType.name} - ${gameState.defense_systems.length + 1}`,
        x: newX,
        y: newY,
        range: systemType.range,
        active: true,
        ammo: systemType.ammo
      };

      const updated = {
        ...gameState,
        budget: gameState.budget - systemType.cost,
        power_consumption: gameState.power_consumption + systemType.power,
        defense_systems: [...gameState.defense_systems, newSystem]
      };

      await GameState.update(gameState.id, updated);
      setGameState(updated);
      
      await addEvent(gameState.id, "success", `${systemType.name} פרוס ומוכן לפעולה!`, "מרכז הפיקוד");
    } catch (error) {
      console.error('Error purchasing system:', error);
    }
  };

  const handleDifficultySelect = (difficulty) => {
    setSelectedDifficulty(difficulty);
  };

  const handleStartGame = async () => {
    if (!selectedDifficulty) {
      setShowDifficultySelector(true);
      return;
    }
    await createNewGame(selectedDifficulty);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-white hebrew-font">טוען מרכז פיקוד...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900">
        <div className="text-center">
          <AlertTriangle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <p className="text-red-400 hebrew-font mb-4">{error}</p>
          <Button 
            onClick={initializeGame}
            className="bg-blue-600 hover:bg-blue-700 hebrew-font"
          >
            נסה שוב
          </Button>
        </div>
      </div>
    );
  }

  // Show difficulty selector if it's explicitly requested or if no game has started and no difficulty is selected
  if (showDifficultySelector || (!gameStarted && !selectedDifficulty)) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 p-6 flex flex-col justify-center items-center">
        <div className="max-w-6xl mx-auto text-center mb-8">
            <h1 className="text-5xl font-bold text-white mb-4 gradient-text hebrew-font">
              מגן ישראל
            </h1>
            <p className="text-xl text-slate-300 hebrew-font leading-relaxed">
              בחר את רמת הקושי למשימה שלך. זכור, גורל האומה בידיך!
            </p>
        </div>
        <div className="w-full max-w-6xl">
          <DifficultySelector 
            onSelect={handleDifficultySelect}
            selectedDifficulty={selectedDifficulty}
          />
          
          {selectedDifficulty && (
            <div className="text-center mt-8">
              <Button
                onClick={handleStartGame}
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-8 py-4 text-lg hebrew-font font-bold shadow-lg glow"
                size="lg"
              >
                <Play className="w-5 h-5 ml-2" />
                התחל משימה ברמת {selectedDifficulty.name}
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Calculate active missiles for TopBar
  const activeMissiles = gameState?.missiles?.filter(m => !m.intercepted).length || 0;

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      {/* Top Military Bar */}
      <TopBar
        gameState={gameState}
        activeMissiles={activeMissiles}
        onSettingsClick={() => setShowDifficultySelector(true)}
        onPauseToggle={handleTogglePause}
      />

      {/* Critical Alerts */}
      <div className="px-4 py-2 space-y-2">
        {gameState?.morale < 30 && (
          <Alert className="border-red-600 bg-red-900/20">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription className="hebrew-font text-red-300">
              🚨 מוראל קריטי! הגנה מיידית על הערים נדרשת!
            </AlertDescription>
          </Alert>
        )}

        {gameState?.power_consumption > 90 && (
          <Alert className="border-yellow-600 bg-yellow-900/20">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription className="hebrew-font text-yellow-300">
              ⚡ עומס חשמל! מערכות עלולות להיכבות!
            </AlertDescription>
          </Alert>
        )}
      </div>

      {/* Main Game Area */}
      <div className="flex-1 p-4 grid lg:grid-cols-4 gap-4">
        {/* Left Sidebar - Defense Systems */}
        <div className="lg:col-span-1 space-y-4">
          <DefenseSystemsPanel
            budget={gameState?.budget || 0}
            powerConsumption={gameState?.power_consumption || 0}
            defenseSystems={gameState?.defense_systems || []}
            onPurchaseSystem={handlePurchaseSystem}
            powerLimit={selectedDifficulty?.stats.power_limit || 100} // Pass power limit from difficulty
          />
        </div>

        {/* Center - Main Map */}
        <div className="lg:col-span-2 h-[70vh] lg:h-auto"> {/* Adjusted height for mobile and desktop */}
          <RealIsraelMap
            cities={gameState?.cities || []}
            defenseSystems={gameState?.defense_systems || []}
            missiles={gameState?.missiles || []}
            onCityClick={(city) => console.log('City clicked:', city)}
            onDefenseSystemClick={(system) => console.log('System clicked:', system)}
            onMapClick={() => console.log('Map clicked')} // Added general map click
          />
        </div>

        {/* Right Sidebar - Events */}
        <div className="lg:col-span-1">
          <EventLogPanel events={events} />
        </div>
      </div>
    </div>
  );
}
