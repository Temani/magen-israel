import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { DollarSign, Zap, Heart, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ResourcePanel({ 
  budget, 
  powerConsumption, 
  morale, 
  level, 
  score, 
  isPaused, 
  onTogglePause 
}) {
  const getMoraleColor = (morale) => {
    if (morale >= 70) return "text-green-400";
    if (morale >= 40) return "text-yellow-400";
    return "text-red-400";
  };

  const getPowerColor = (power) => {
    if (power <= 70) return "text-green-400";
    if (power <= 90) return "text-yellow-400";
    return "text-red-400";
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-md border border-slate-700 rounded-xl p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white hebrew-font">מרכז פיקוד</h3>
        <Button
          onClick={onTogglePause}
          variant="outline"
          size="sm"
          className="border-slate-600 text-white hover:bg-slate-700"
        >
          {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          {isPaused ? "המשך" : "השהה"}
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-slate-700/50 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <DollarSign className="w-4 h-4 text-green-400" />
            <span className="text-sm text-slate-300 hebrew-font">תקציב</span>
          </div>
          <div className="text-xl font-bold text-green-400">
            ₪{budget.toLocaleString()}
          </div>
        </div>

        <div className="bg-slate-700/50 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <Zap className="w-4 h-4 text-yellow-400" />
            <span className="text-sm text-slate-300 hebrew-font">חשמל</span>
          </div>
          <div className={`text-xl font-bold ${getPowerColor(powerConsumption)}`}>
            {powerConsumption}%
          </div>
        </div>

        <div className="bg-slate-700/50 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <Heart className="w-4 h-4 text-red-400" />
            <span className="text-sm text-slate-300 hebrew-font">מוראל</span>
          </div>
          <div className={`text-xl font-bold ${getMoraleColor(morale)}`}>
            {morale}%
          </div>
        </div>

        <div className="bg-slate-700/50 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm text-slate-300 hebrew-font">רמה</span>
          </div>
          <div className="text-xl font-bold text-blue-400">
            {level}
          </div>
        </div>
      </div>

      <div className="bg-slate-700/50 rounded-lg p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-slate-300 hebrew-font">ניקוד</span>
          <span className="text-lg font-bold text-yellow-400">
            {score.toLocaleString()}
          </span>
        </div>
        <div className="w-full bg-slate-600 rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-blue-500 to-yellow-400 h-2 rounded-full transition-all duration-500"
            style={{ width: `${Math.min((score % 10000) / 100, 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
}