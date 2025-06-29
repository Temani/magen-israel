import React, { useEffect, useRef, useState } from 'react';
import { Shield, Target, AlertTriangle, Crosshair, MapPin } from 'lucide-react';

export default function RealIsraelMap({ 
  cities, 
  defenseSystems, 
  missiles, 
  onCityClick, 
  onDefenseSystemClick,
  onMapClick 
}) {
  const mapRef = useRef(null);
  const [selectedSystem, setSelectedSystem] = useState(null);

  // Real Israel cities with accurate coordinates (relative to map)
  const israelCities = [
    { name: "תל אביב", x: 34.5, y: 45, population: 460000, strategic: true },
    { name: "ירושלים", x: 40, y: 52, population: 870000, strategic: true },
    { name: "חיפה", x: 30, y: 28, population: 280000, strategic: true },
    { name: "באר שבע", x: 38, y: 78, population: 210000, strategic: true },
    { name: "אשדוד", x: 30, y: 58, population: 230000 },
    { name: "נתניה", x: 32, y: 38, population: 230000 },
    { name: "אילת", x: 42, y: 95, population: 50000 },
    { name: "צפת", x: 42, y: 18, population: 35000 },
    { name: "רמת גן", x: 36, y: 44, population: 163000 },
    { name: "פתח תקווה", x: 38, y: 42, population: 247000 },
    { name: "אשקלון", x: 28, y: 64, population: 140000 },
    { name: "הרצליה", x: 33, y: 40, population: 97000 },
    { name: "כפר סבא", x: 36, y: 38, population: 101000 },
    { name: "רעננה", x: 37, y: 36, population: 75000 }
  ];

  const handleSystemClick = (system) => {
    setSelectedSystem(selectedSystem?.id === system.id ? null : system);
    onDefenseSystemClick(system);
  };

  return (
    <div className="relative w-full h-full bg-slate-900 rounded-lg border border-slate-700 overflow-hidden">
      {/* Real Israel Map Background */}
      <div 
        ref={mapRef}
        className="relative w-full h-full cursor-crosshair"
        onClick={onMapClick}
        style={{
          backgroundImage: `
            linear-gradient(rgba(15, 23, 42, 0.7), rgba(15, 23, 42, 0.7)),
            url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M25 10 L35 8 L45 12 L48 15 L50 20 L52 25 L50 30 L48 35 L50 40 L52 45 L48 50 L45 55 L42 60 L40 65 L38 70 L35 75 L32 80 L35 85 L40 90 L42 95 L25 92 L20 85 L18 75 L20 65 L22 55 L20 45 L18 35 L20 25 L22 20 L25 10 Z" fill="%23334155" stroke="%23475569" stroke-width="0.5"/></svg>')
          `,
          backgroundSize: 'contain',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'center'
        }}
      >
        {/* Grid Overlay */}
        <svg className="absolute inset-0 w-full h-full opacity-10 pointer-events-none">
          <defs>
            <pattern id="military-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgb(59, 130, 246)" strokeWidth="0.3"/>
              <circle cx="20" cy="20" r="1" fill="rgb(59, 130, 246)" opacity="0.3"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#military-grid)" />
        </svg>

        {/* Cities */}
        {israelCities.map((city, index) => {
          const cityData = cities?.find(c => c.name === city.name) || {
            ...city,
            protection: Math.random() * 100,
            damaged: false
          };

          return (
            <div
              key={city.name}
              className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
              style={{
                left: `${city.x}%`,
                top: `${city.y}%`
              }}
              onClick={(e) => {
                e.stopPropagation();
                onCityClick(cityData);
              }}
            >
              {/* City Protection Ring */}
              <div 
                className={`absolute transform -translate-x-1/2 -translate-y-1/2 rounded-full border opacity-20 transition-all duration-300 group-hover:opacity-40 ${
                  cityData.damaged ? 'border-red-500' : 
                  cityData.protection > 70 ? 'border-green-500' : 
                  cityData.protection > 40 ? 'border-yellow-500' : 'border-orange-500'
                }`}
                style={{
                  width: `${20 + city.population / 50000}px`,
                  height: `${20 + city.population / 50000}px`,
                  left: '50%',
                  top: '50%'
                }}
              />
              
              {/* City Marker */}
              <div className={`relative flex items-center justify-center transition-all duration-300 group-hover:scale-125 ${
                city.strategic ? 'w-5 h-5' : 'w-4 h-4'
              }`}>
                <div className={`absolute inset-0 rounded-full border-2 shadow-lg ${
                  cityData.damaged 
                    ? 'bg-red-600 border-red-400 shadow-red-500/60 animate-pulse' 
                    : cityData.protection > 70
                      ? 'bg-green-600 border-green-400 shadow-green-500/60'
                      : cityData.protection > 40
                        ? 'bg-yellow-600 border-yellow-400 shadow-yellow-500/60'
                        : 'bg-orange-600 border-orange-400 shadow-orange-500/60'
                }`} />
                
                {city.strategic && (
                  <MapPin className="w-3 h-3 text-white relative z-10" />
                )}
              </div>

              {/* City Label */}
              <div className="absolute top-6 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="bg-slate-800/95 border border-slate-600 rounded px-2 py-1 text-xs text-white hebrew-font whitespace-nowrap shadow-lg">
                  <div className="font-bold">{city.name}</div>
                  <div className="text-slate-300">{(city.population / 1000).toFixed(0)}K תושבים</div>
                  <div className={`text-xs ${
                    cityData.protection > 70 ? 'text-green-400' :
                    cityData.protection > 40 ? 'text-yellow-400' : 'text-red-400'
                  }`}>
                    הגנה: {Math.round(cityData.protection)}%
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Defense Systems */}
        {defenseSystems?.map((system, index) => (
          <div
            key={system.id}
            className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
            style={{
              left: `${system.x}%`,
              top: `${system.y}%`
            }}
            onClick={(e) => {
              e.stopPropagation();
              handleSystemClick(system);
            }}
          >
            {/* Defense Range Circle */}
            <div 
              className={`absolute transform -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed transition-all duration-300 ${
                system.active 
                  ? 'border-blue-400/60 group-hover:border-blue-400' 
                  : 'border-slate-500/40'
              } ${selectedSystem?.id === system.id ? 'border-blue-500 border-solid' : ''}`}
              style={{
                width: `${system.range * 1.5}px`,
                height: `${system.range * 1.5}px`,
                left: '50%',
                top: '50%'
              }}
            />
            
            {/* System Icon */}
            <div className={`relative w-8 h-8 rounded-lg flex items-center justify-center border-2 transition-all duration-300 group-hover:scale-110 ${
              system.active 
                ? 'bg-blue-600/90 border-blue-400 shadow-blue-500/60 shadow-lg' 
                : 'bg-slate-600/90 border-slate-500'
            } ${selectedSystem?.id === system.id ? 'ring-2 ring-blue-400 ring-offset-2 ring-offset-slate-900' : ''}`}>
              <Shield className="w-5 h-5 text-white" />
              
              {/* Ammo Indicator */}
              <div className={`absolute -top-1 -right-1 w-3 h-3 rounded-full text-xs flex items-center justify-center font-bold ${
                system.ammo > 5 ? 'bg-green-500' : 
                system.ammo > 2 ? 'bg-yellow-500' : 'bg-red-500'
              }`}>
                <span className="text-white text-xs">{system.ammo}</span>
              </div>
            </div>
            
            {/* System Info Panel */}
            <div className="absolute top-10 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20">
              <div className="bg-slate-800/95 border border-slate-600 rounded-lg p-3 text-xs text-white hebrew-font whitespace-nowrap shadow-xl">
                <div className="font-bold text-blue-400">{system.name}</div>
                <div className="space-y-1 mt-2">
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-300">סטטוס:</span>
                    <span className={system.active ? 'text-green-400' : 'text-red-400'}>
                      {system.active ? 'פעיל' : 'כבוי'}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-300">טווח:</span>
                    <span className="text-blue-400">{system.range} קמ"ח</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-300">תחמושת:</span>
                    <span className={
                      system.ammo > 5 ? 'text-green-400' : 
                      system.ammo > 2 ? 'text-yellow-400' : 'text-red-400'
                    }>
                      {system.ammo}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Missiles */}
        {missiles?.map((missile, index) => (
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
            <div className={`relative w-4 h-4 rounded-full border-2 ${
              missile.intercepted 
                ? 'bg-green-400 border-green-300 shadow-green-400/80' 
                : 'bg-red-500 border-red-400 shadow-red-500/80 animate-pulse'
            } shadow-lg`}>
              <Crosshair className="w-2 h-2 text-white absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
            </div>
            
            {/* Missile Trail */}
            <div className={`absolute w-12 h-0.5 ${
              missile.intercepted ? 'bg-green-400/60' : 'bg-red-400/80'
            } opacity-80 transform rotate-45 -translate-x-full -translate-y-1/2 rounded-full`} 
            style={{ left: '50%', top: '50%' }} />
            
            {/* Target Line */}
            {!missile.intercepted && (
              <svg 
                className="absolute pointer-events-none"
                style={{
                  left: '50%',
                  top: '50%',
                  width: '200px',
                  height: '200px',
                  transform: 'translate(-50%, -50%)'
                }}
              >
                <line
                  x1="100"
                  y1="100"
                  x2={100 + (missile.target_x - missile.x) * 2}
                  y2={100 + (missile.target_y - missile.y) * 2}
                  stroke="rgba(239, 68, 68, 0.4)"
                  strokeWidth="1"
                  strokeDasharray="3,3"
                />
              </svg>
            )}
          </div>
        ))}

        {/* Map Controls */}
        <div className="absolute top-4 left-4 bg-slate-800/90 rounded-lg p-3 border border-slate-700">
          <div className="text-xs text-white hebrew-font space-y-2">
            <div className="font-bold text-blue-400 mb-3">מקרא</div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full border border-green-400"></div>
              <span>עיר מוגנת היטב</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-yellow-500 rounded-full border border-yellow-400"></div>
              <span>הגנה חלקית</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-red-500 rounded-full border border-red-400"></div>
              <span>עיר פגועה</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-4 bg-blue-600 rounded border border-blue-400 flex items-center justify-center">
                <Shield className="w-2 h-2 text-white" />
              </div>
              <span>מערכת הגנה</span>
            </div>
          </div>
        </div>

        {/* Threat Level Indicator */}
        <div className="absolute top-4 right-4 bg-slate-800/90 rounded-lg p-3 border border-slate-700">
          <div className="flex items-center gap-2">
            <AlertTriangle className={`w-5 h-5 ${
              missiles?.filter(m => !m.intercepted).length > 3 ? 'text-red-400' :
              missiles?.filter(m => !m.intercepted).length > 1 ? 'text-yellow-400' : 'text-green-400'
            }`} />
            <div className="text-xs text-white hebrew-font">
              <div className="font-bold">רמת איום</div>
              <div className={
                missiles?.filter(m => !m.intercepted).length > 3 ? 'text-red-400' :
                missiles?.filter(m => !m.intercepted).length > 1 ? 'text-yellow-400' : 'text-green-400'
              }>
                {missiles?.filter(m => !m.intercepted).length > 3 ? 'גבוהה' :
                 missiles?.filter(m => !m.intercepted).length > 1 ? 'בינונית' : 'נמוכה'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}