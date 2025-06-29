import React, { useEffect, useRef } from 'react';
import { Shield, Target, AlertTriangle, Zap } from 'lucide-react';

export default function IsraelMap({ 
  cities, 
  defenseSystems, 
  missiles, 
  onCityClick, 
  onDefenseSystemClick 
}) {
  const mapRef = useRef(null);

  // Israel map coordinates (simplified)
  const israelCities = [
    { name: "תל אביב", x: 50, y: 60, population: 460000 },
    { name: "ירושלים", x: 55, y: 65, population: 870000 },
    { name: "חיפה", x: 45, y: 45, population: 280000 },
    { name: "באר שבע", x: 52, y: 80, population: 210000 },
    { name: "אשדוד", x: 48, y: 68, population: 230000 },
    { name: "נתניה", x: 48, y: 55, population: 230000 },
    { name: "אילת", x: 52, y: 95, population: 50000 },
    { name: "צפת", x: 52, y: 35, population: 35000 }
  ];

  return (
    <div className="relative w-full h-full bg-slate-900/50 rounded-lg border border-slate-700 overflow-hidden">
      {/* Map Background */}
      <div 
        ref={mapRef}
        className="relative w-full h-full"
        style={{
          backgroundImage: `
            radial-gradient(circle at 50% 60%, rgba(59, 130, 246, 0.1) 0%, transparent 50%),
            linear-gradient(135deg, rgba(15, 23, 42, 0.8) 0%, rgba(30, 41, 59, 0.6) 100%)
          `
        }}
      >
        {/* Grid Lines */}
        <svg className="absolute inset-0 w-full h-full opacity-20">
          <defs>
            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgb(59, 130, 246)" strokeWidth="0.5"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>

        {/* Cities */}
        {israelCities.map((city, index) => {
          const cityData = cities.find(c => c.name === city.name) || {
            ...city,
            protection: 50,
            damaged: false
          };

          return (
            <div
              key={city.name}
              className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-300 hover:scale-110 ${
                cityData.damaged ? 'animate-pulse' : ''
              }`}
              style={{
                left: `${city.x}%`,
                top: `${city.y}%`
              }}
              onClick={() => onCityClick(cityData)}
            >
              <div className={`w-3 h-3 rounded-full border-2 ${
                cityData.damaged 
                  ? 'bg-red-500 border-red-400 shadow-red-500/50' 
                  : cityData.protection > 70
                    ? 'bg-green-500 border-green-400 shadow-green-500/50'
                    : cityData.protection > 40
                      ? 'bg-yellow-500 border-yellow-400 shadow-yellow-500/50'
                      : 'bg-orange-500 border-orange-400 shadow-orange-500/50'
              } shadow-lg`} />
              <div className="absolute top-4 left-1/2 transform -translate-x-1/2 text-xs font-medium text-white bg-slate-800/80 px-2 py-1 rounded whitespace-nowrap hebrew-font">
                {city.name}
              </div>
            </div>
          );
        })}

        {/* Defense Systems */}
        {defenseSystems.map((system, index) => (
          <div
            key={system.id}
            className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-300 hover:scale-110"
            style={{
              left: `${system.x}%`,
              top: `${system.y}%`
            }}
            onClick={() => onDefenseSystemClick(system)}
          >
            {/* Defense Range */}
            <div 
              className={`absolute transform -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed opacity-30 transition-all duration-300 ${
                system.active ? 'border-blue-400' : 'border-slate-500'
              }`}
              style={{
                width: `${system.range * 2}px`,
                height: `${system.range * 2}px`,
                left: '50%',
                top: '50%'
              }}
            />
            
            {/* Defense System Icon */}
            <div className={`w-6 h-6 rounded-lg flex items-center justify-center border-2 transition-all duration-300 ${
              system.active 
                ? 'bg-blue-600 border-blue-400 shadow-blue-500/50 glow' 
                : 'bg-slate-600 border-slate-500'
            }`}>
              <Shield className="w-4 h-4 text-white" />
            </div>
            
            {/* System Name */}
            <div className="absolute top-8 left-1/2 transform -translate-x-1/2 text-xs font-medium text-white bg-slate-800/80 px-2 py-1 rounded whitespace-nowrap hebrew-font">
              {system.name}
            </div>
          </div>
        ))}

        {/* Missiles */}
        {missiles.map((missile, index) => (
          <div
            key={missile.id}
            className={`absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-200 ${
              missile.intercepted ? 'animate-ping' : ''
            }`}
            style={{
              left: `${missile.x}%`,
              top: `${missile.y}%`
            }}
          >
            <div className={`w-3 h-3 rounded-full ${
              missile.intercepted 
                ? 'bg-green-400 shadow-green-400/50' 
                : 'bg-red-500 shadow-red-500/50 animate-pulse'
            } shadow-lg`}>
              <Target className="w-2 h-2 text-white m-0.5" />
            </div>
            
            {/* Missile Trail */}
            <div className={`absolute w-8 h-0.5 ${
              missile.intercepted ? 'bg-green-400' : 'bg-red-400'
            } opacity-60 transform rotate-45 -translate-x-full -translate-y-1/2`} 
            style={{ left: '50%', top: '50%' }} />
          </div>
        ))}

        {/* Threat Indicators */}
        <div className="absolute top-4 right-4 space-y-2">
          <div className="bg-slate-800/80 rounded-lg p-2 border border-slate-700">
            <div className="flex items-center gap-2 text-xs text-white hebrew-font">
              <AlertTriangle className="w-4 h-4 text-yellow-400" />
              <span>איומים פעילים: {missiles.filter(m => !m.intercepted).length}</span>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="absolute bottom-4 left-4 bg-slate-800/80 rounded-lg p-3 border border-slate-700">
          <h4 className="text-sm font-bold text-white mb-2 hebrew-font">מקרא</h4>
          <div className="space-y-1 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full border border-green-400"></div>
              <span className="text-slate-300 hebrew-font">עיר מוגנת</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-yellow-500 rounded-full border border-yellow-400"></div>
              <span className="text-slate-300 hebrew-font">הגנה חלקית</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-4 bg-blue-600 rounded border border-blue-400 flex items-center justify-center">
                <Shield className="w-2 h-2 text-white" />
              </div>
              <span className="text-slate-300 hebrew-font">מערכת הגנה</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}