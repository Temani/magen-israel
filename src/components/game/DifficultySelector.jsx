import React from 'react';
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "../ui/badge";
import { 
  Shield, 
  Target, 
  AlertTriangle, 
  Zap, 
  Star,
  TrendingUp,
  Clock
} from "lucide-react";

const DIFFICULTY_LEVELS = [
  {
    id: "rookie",
    name: "טירון",
    level: 1,
    icon: Shield,
    color: "green",
    description: "מתאים למתחילים - איומים מוגבלים וזמן תגובה ארוך",
    features: [
      "תדירות נמוכה של טילים",
      "מהירות טילים איטית", 
      "תקציב התחלתי גבוה",
      "זמן תגובה ארוך"
    ],
    stats: {
      missile_frequency: 0.15,
      missile_speed: 1,
      starting_budget: 25000,
      power_limit: 120,
      threat_types: ["short_range"]
    },
    rewards: {
      xp_multiplier: 1.0,
      score_multiplier: 1.0
    }
  },
  {
    id: "soldier",
    name: "חייל",
    level: 2,
    icon: Target,
    color: "blue",
    description: "רמה בינונית - איזון בין אתגר ולמידה",
    features: [
      "תדירות בינונית של טילים",
      "מהירות טילים רגילה",
      "תקציב התחלתי סביר",
      "איומים מגוונים"
    ],
    stats: {
      missile_frequency: 0.25,
      missile_speed: 1.5,
      starting_budget: 18000,
      power_limit: 100,
      threat_types: ["short_range", "medium_range"]
    },
    rewards: {
      xp_multiplier: 1.2,
      score_multiplier: 1.2
    }
  },
  {
    id: "commander",
    name: "מפקד",
    level: 3,
    icon: Star,
    color: "yellow",
    description: "רמה מתקדמת - דורשת אסטרטגיה וניהול משאבים מתקדם",
    features: [
      "תדירות גבוהה של טילים",
      "מהירות טילים מהירה",
      "תקציב התחלתי מוגבל",
      "איומים רב-מימדיים"
    ],
    stats: {
      missile_frequency: 0.4,
      missile_speed: 2,
      starting_budget: 15000,
      power_limit: 100,
      threat_types: ["short_range", "medium_range", "long_range"]
    },
    rewards: {
      xp_multiplier: 1.5,
      score_multiplier: 1.5
    }
  },
  {
    id: "general",
    name: "גנרל",
    level: 4,
    icon: AlertTriangle,
    color: "red",
    description: "רמה קיצונית - מתקפה רב-חזיתית עם משאבים מוגבלים",
    features: [
      "מתקפה רב-חזיתית",
      "טילים מהירים וחכמים",
      "תקציב מוגבל ביותר",
      "לחץ זמן קיצוני"
    ],
    stats: {
      missile_frequency: 0.6,
      missile_speed: 3,
      starting_budget: 12000,
      power_limit: 90,
      threat_types: ["short_range", "medium_range", "long_range", "ballistic"]
    },
    rewards: {
      xp_multiplier: 2.0,
      score_multiplier: 2.0
    }
  }
];

export default function DifficultySelector({ onSelect, selectedDifficulty }) {
  const getColorClasses = (color) => {
    switch (color) {
      case 'green':
        return {
          bg: 'bg-green-900/20 border-green-700',
          text: 'text-green-400',
          icon: 'text-green-400',
          button: 'bg-green-600 hover:bg-green-700'
        };
      case 'blue':
        return {
          bg: 'bg-blue-900/20 border-blue-700',
          text: 'text-blue-400',
          icon: 'text-blue-400',
          button: 'bg-blue-600 hover:bg-blue-700'
        };
      case 'yellow':
        return {
          bg: 'bg-yellow-900/20 border-yellow-700',
          text: 'text-yellow-400',
          icon: 'text-yellow-400',
          button: 'bg-yellow-600 hover:bg-yellow-700'
        };
      case 'red':
        return {
          bg: 'bg-red-900/20 border-red-700',
          text: 'text-red-400',
          icon: 'text-red-400',
          button: 'bg-red-600 hover:bg-red-700'
        };
      default:
        return {
          bg: 'bg-slate-800 border-slate-700',
          text: 'text-slate-400',
          icon: 'text-slate-400',
          button: 'bg-slate-600 hover:bg-slate-700'
        };
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-white mb-4 hebrew-font">בחר רמת קושי</h2>
        <p className="text-slate-300 hebrew-font">
          כל רמה מציעה אתגרים שונים ותגמולים מתאימים
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {DIFFICULTY_LEVELS.map((difficulty) => {
          const colors = getColorClasses(difficulty.color);
          const DifficultyIcon = difficulty.icon;
          const isSelected = selectedDifficulty?.id === difficulty.id;

          return (
            <Card 
              key={difficulty.id}
              className={`transition-all duration-300 cursor-pointer hover:scale-105 ${
                colors.bg
              } ${isSelected ? 'ring-2 ring-blue-400 shadow-lg' : ''}`}
              onClick={() => onSelect(difficulty)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-lg ${colors.button} flex items-center justify-center`}>
                      <DifficultyIcon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className={`text-xl font-bold ${colors.text} hebrew-font`}>
                        {difficulty.name}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className={`${colors.text} border-current`}>
                          רמה {difficulty.level}
                        </Badge>
                        <div className="flex items-center gap-1">
                          <TrendingUp className="w-3 h-3 text-yellow-400" />
                          <span className="text-xs text-yellow-400">
                            x{difficulty.rewards.xp_multiplier} XP
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <p className="text-sm text-slate-300 hebrew-font leading-relaxed">
                  {difficulty.description}
                </p>

                <div className="space-y-2">
                  <h4 className="text-sm font-semibold text-white hebrew-font">מאפיינים:</h4>
                  <div className="space-y-1">
                    {difficulty.features.map((feature, index) => (
                      <div key={index} className="flex items-center gap-2 text-xs text-slate-300">
                        <div className={`w-1.5 h-1.5 rounded-full ${colors.button}`} />
                        <span className="hebrew-font">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="bg-slate-800/50 rounded-lg p-2 text-center">
                    <Clock className="w-4 h-4 text-blue-400 mx-auto mb-1" />
                    <div className="text-xs text-slate-300 hebrew-font">תדירות</div>
                    <div className={`text-sm font-bold ${colors.text}`}>
                      {Math.round(difficulty.stats.missile_frequency * 100)}%
                    </div>
                  </div>
                  <div className="bg-slate-800/50 rounded-lg p-2 text-center">
                    <Zap className="w-4 h-4 text-yellow-400 mx-auto mb-1" />
                    <div className="text-xs text-slate-300 hebrew-font">תקציב</div>
                    <div className={`text-sm font-bold ${colors.text}`}>
                      ₪{(difficulty.stats.starting_budget / 1000).toFixed(0)}K
                    </div>
                  </div>
                </div>

                <Button
                  className={`w-full hebrew-font ${colors.button} ${
                    isSelected ? 'ring-2 ring-blue-400' : ''
                  } text-white font-bold`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect(difficulty);
                  }}
                >
                  {isSelected ? 'נבחר' : 'בחר רמה זו'}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}