import React from 'react';
import { Shield, AlertTriangle, Zap, DollarSign, Heart, Users, Target, Settings } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function TopBar({ 
  gameState, 
  activeMissiles, 
  onSettingsClick,
  onPauseToggle 
}) {
  if (!gameState) return null;

  const getStatusColor = (value, thresholds) => {
    if (value >= thresholds.good) return "text-green-400";
    if (value >= thresholds.warning) return "text-yellow-400";
    return "text-red-400";
  };

  const formatNumber = (num) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  return (
    <div className="bg-slate-900/95 backdrop-blur-sm border-b border-slate-700 px-4 py-3">
      <div className="flex items-center justify-between">
        {/* Left - Logo & Status */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white hebrew-font">מגן ישראל</h1>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs border-blue-500 text-blue-400">
                  רמה {gameState.level}
                </Badge>
                <span className="text-xs text-slate-400">ניקוד: {formatNumber(gameState.score)}</span>
              </div>
            </div>
          </div>

          {/* Active Threats */}
          <div className="flex items-center gap-2 px-3 py-2 bg-red-900/30 rounded-lg border border-red-800">
            <AlertTriangle className="w-4 h-4 text-red-400" />
            <span className="text-sm font-medium text-red-300 hebrew-font">
              איומים פעילים: {activeMissiles}
            </span>
          </div>
        </div>

        {/* Center - Resources */}
        <div className="flex items-center gap-6">
          {/* Budget */}
          <div className="flex items-center gap-2 px-3 py-2 bg-slate-800 rounded-lg">
            <DollarSign className="w-4 h-4 text-green-400" />
            <div className="text-right">
              <div className="text-sm font-bold text-green-400">
                ₪{formatNumber(gameState.budget)}
              </div>
              <div className="text-xs text-slate-400 hebrew-font">תקציב</div>
            </div>
          </div>

          {/* Power */}
          <div className="flex items-center gap-2 px-3 py-2 bg-slate-800 rounded-lg">
            <Zap className="w-4 h-4 text-yellow-400" />
            <div className="text-right">
              <div className={`text-sm font-bold ${getStatusColor(100 - gameState.power_consumption, {good: 30, warning: 10})}`}>
                {gameState.power_consumption}%
              </div>
              <div className="text-xs text-slate-400 hebrew-font">חשמל</div>
            </div>
          </div>

          {/* Morale */}
          <div className="flex items-center gap-2 px-3 py-2 bg-slate-800 rounded-lg">
            <Heart className="w-4 h-4 text-red-400" />
            <div className="text-right">
              <div className={`text-sm font-bold ${getStatusColor(gameState.morale, {good: 70, warning: 40})}`}>
                {gameState.morale}%
              </div>
              <div className="text-xs text-slate-400 hebrew-font">מוראל</div>
            </div>
          </div>

          {/* Population Protected */}
          <div className="flex items-center gap-2 px-3 py-2 bg-slate-800 rounded-lg">
            <Users className="w-4 h-4 text-blue-400" />
            <div className="text-right">
              <div className="text-sm font-bold text-blue-400">
                {Math.round(gameState.cities?.reduce((acc, city) => acc + (city.protection * city.population / 100), 0) / 1000000 || 0)}M
              </div>
              <div className="text-xs text-slate-400 hebrew-font">מוגנים</div>
            </div>
          </div>

          {/* Systems Active */}
          <div className="flex items-center gap-2 px-3 py-2 bg-slate-800 rounded-lg">
            <Target className="w-4 h-4 text-purple-400" />
            <div className="text-right">
              <div className="text-sm font-bold text-purple-400">
                {gameState.defense_systems?.filter(s => s.active).length || 0}
              </div>
              <div className="text-xs text-slate-400 hebrew-font">מערכות</div>
            </div>
          </div>
        </div>

        {/* Right - Controls */}
        <div className="flex items-center gap-3">
          <Button
            onClick={onPauseToggle}
            variant={gameState.is_paused ? "default" : "outline"}
            size="sm"
            className="hebrew-font"
          >
            {gameState.is_paused ? "המשך" : "השהה"}
          </Button>
          
          <Button
            onClick={onSettingsClick}
            variant="ghost"
            size="icon"
            className="text-slate-400 hover:text-white"
          >
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}