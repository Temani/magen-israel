import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, Zap, Target, Rocket, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";




const DEFENSE_SYSTEMS = [
  {
    type: "iron_dome",
    name: "כיפת ברזל",
    cost: 4500,
    power: 12,
    range: 35,
    ammo: 20,
    icon: Shield,
    description: "יירוט טילים קצרי טווח",
    effectiveness: ["short_range"]
  },
  {
    type: "davids_sling", 
    name: "קלע דוד",
    cost: 8500,
    power: 18,
    range: 55,
    ammo: 12,
    icon: Target,
    description: "יירוט טילים בינוניים",
    effectiveness: ["medium_range", "short_range"]
  },
  {
    type: "arrow",
    name: "חץ 3",
    cost: 15000,
    power: 28,
    range: 75,
    ammo: 6,
    icon: Rocket,
    description: "יירוט טילים בליסטיים",
    effectiveness: ["ballistic", "long_range"]
  },
  {
    type: "patriot",
    name: "פטריוט",
    cost: 12000,
    power: 22,
    range: 65,
    ammo: 8,
    icon: Zap,
    description: "מערכת רב-תכליתית",
    effectiveness: ["medium_range", "long_range", "short_range"]
  }
];

export default function DefenseSystemsPanel({ 
  budget, 
  powerConsumption, 
  onPurchaseSystem,
  defenseSystems,
  powerLimit = 100
}) {
  const canAfford = (system) => {
    return budget >= system.cost && (powerConsumption + system.power) <= powerLimit;
  };

  const getSystemCount = (type) => {
    return defenseSystems.filter(s => s.type === type).length;
  };

  const powerUsage = Math.round((powerConsumption / powerLimit) * 100);

  return (
    <div className="bg-slate-800/90 backdrop-blur-sm border border-slate-700 rounded-lg">
      <div className="p-4 border-b border-slate-700">
        <h3 className="text-lg font-bold text-white hebrew-font flex items-center gap-2">
          <Shield className="w-5 h-5 text-blue-400" />
          מערכות הגנה
        </h3>
        
        {/* Power Usage Indicator */}
        <div className="mt-3 space-y-2">
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-300 hebrew-font">צריכת חשמל</span>
            <span className={`font-bold ${
              powerUsage > 90 ? 'text-red-400' : 
              powerUsage > 70 ? 'text-yellow-400' : 'text-green-400'
            }`}>
              {powerConsumption}/{powerLimit}
            </span>
          </div>
          <Progress 
            value={powerUsage} 
            className={`h-2 ${
              powerUsage > 90 ? 'bg-red-900' : 
              powerUsage > 70 ? 'bg-yellow-900' : 'bg-green-900'
            }`}
          />
        </div>
      </div>
      
      <div className="p-4 space-y-3 max-h-96 overflow-y-auto">
        {DEFENSE_SYSTEMS.map((system) => {
          const SystemIcon = system.icon;
          const count = getSystemCount(system.type);
          const affordable = canAfford(system);
          
          return (
            <Card key={system.type} className="bg-slate-700/50 border-slate-600 hover:bg-slate-700/70 transition-colors">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center border-2 ${
                      affordable 
                        ? 'bg-blue-600/20 border-blue-500' 
                        : 'bg-slate-600/20 border-slate-500'
                    }`}>
                      {affordable ? (
                        <SystemIcon className="w-5 h-5 text-blue-400" />
                      ) : (
                        <Lock className="w-5 h-5 text-slate-400" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-white hebrew-font text-sm">{system.name}</h4>
                      <p className="text-xs text-slate-300 hebrew-font">{system.description}</p>
                    </div>
                  </div>
                  {count > 0 && (
                    <Badge variant="secondary" className="bg-blue-600/20 text-blue-400 border-blue-500">
                      {count}
                    </Badge>
                  )}
                </div>

                {/* System Stats */}
                <div className="grid grid-cols-2 gap-2 mb-3 text-xs">
                  <div className="bg-slate-800/50 rounded p-2 text-center">
                    <div className="text-slate-400 hebrew-font">עלות</div>
                    <div className="text-green-400 font-bold">₪{(system.cost / 1000).toFixed(1)}K</div>
                  </div>
                  <div className="bg-slate-800/50 rounded p-2 text-center">
                    <div className="text-slate-400 hebrew-font">חשמל</div>
                    <div className="text-yellow-400 font-bold">{system.power}</div>
                  </div>
                  <div className="bg-slate-800/50 rounded p-2 text-center">
                    <div className="text-slate-400 hebrew-font">טווח</div>
                    <div className="text-blue-400 font-bold">{system.range}km</div>
                  </div>
                  <div className="bg-slate-800/50 rounded p-2 text-center">
                    <div className="text-slate-400 hebrew-font">תח"מ</div>
                    <div className="text-purple-400 font-bold">{system.ammo}</div>
                  </div>
                </div>

                {/* Effectiveness Tags */}
                <div className="flex flex-wrap gap-1 mb-3">
                  {system.effectiveness.map((type) => (
                    <Badge 
                      key={type} 
                      variant="outline" 
                      className="text-xs border-slate-500 text-slate-300"
                    >
                      {type.replace('_', ' ')}
                    </Badge>
                  ))}
                </div>

                <Button
                  onClick={() => onPurchaseSystem(system)}
                  disabled={!affordable}
                  className={`w-full hebrew-font text-sm ${
                    affordable 
                      ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                      : 'bg-slate-600 text-slate-400 cursor-not-allowed'
                  }`}
                  size="sm"
                >
                  {!affordable && budget < system.cost ? 'תקציב לא מספיק' :
                   !affordable && (powerConsumption + system.power) > powerLimit ? 'חסר חשמל' :
                   'רכישה ופריסה'}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* System Summary */}
      <div className="p-4 border-t border-slate-700 bg-slate-800/30">
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div className="text-center">
            <div className="text-slate-400 hebrew-font">מערכות פעילות</div>
            <div className="text-xl font-bold text-blue-400">
              {defenseSystems.filter(s => s.active).length}
            </div>
          </div>
          <div className="text-center">
            <div className="text-slate-400 hebrew-font">כושר יירוט</div>
            <div className="text-xl font-bold text-green-400">
              {defenseSystems.reduce((sum, s) => sum + (s.active ? s.ammo : 0), 0)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}