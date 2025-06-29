import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Target, Clock, Trophy, Lock } from "lucide-react";

const MISSIONS = [
  {
    id: "mission_1",
    title: "יירוט ראשון",
    description: "יירט 5 טילים בהצלחה",
    reward: 1000,
    xp: 100,
    status: "available",
    progress: { current: 0, target: 5 },
    difficulty: "easy"
  },
  {
    id: "mission_2", 
    title: "מגן הערים",
    description: "הגן על כל הערים במשך 10 דקות",
    reward: 2500,
    xp: 250,
    status: "locked",
    progress: { current: 0, target: 600 },
    difficulty: "medium"
  },
  {
    id: "mission_3",
    title: "פריסה אסטרטגית",
    description: "פרוס 5 מערכות הגנה שונות",
    reward: 5000,
    xp: 500,
    status: "locked",
    progress: { current: 0, target: 5 },
    difficulty: "hard"
  }
];

export default function Missions() {
  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800 border-green-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'hard': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'available': return 'text-blue-400';
      case 'completed': return 'text-green-400';
      case 'locked': return 'text-gray-400';
      default: return 'text-gray-400';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 p-6 pb-20 md:pb-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-4 hebrew-font">משימות אסטרטגיות</h1>
          <p className="text-slate-300 hebrew-font">השלם משימות לקבלת תגמולים וניקוד</p>
        </div>

        <div className="grid gap-6">
          {MISSIONS.map((mission) => (
            <Card 
              key={mission.id} 
              className={`bg-slate-800/50 backdrop-blur-md border transition-all duration-300 ${
                mission.status === 'available' 
                  ? 'border-blue-600 shadow-blue-500/20 shadow-lg' 
                  : mission.status === 'completed'
                    ? 'border-green-600 shadow-green-500/20 shadow-lg'
                    : 'border-slate-700'
              }`}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                      mission.status === 'available' ? 'bg-blue-600' :
                      mission.status === 'completed' ? 'bg-green-600' : 'bg-slate-600'
                    }`}>
                      {mission.status === 'locked' ? (
                        <Lock className="w-6 h-6 text-white" />
                      ) : (
                        <Target className="w-6 h-6 text-white" />
                      )}
                    </div>
                    <div>
                      <CardTitle className={`text-xl hebrew-font ${getStatusColor(mission.status)}`}>
                        {mission.title}
                      </CardTitle>
                      <p className="text-slate-400 hebrew-font">{mission.description}</p>
                    </div>
                  </div>
                  
                  <Badge className={getDifficultyColor(mission.difficulty)}>
                    {mission.difficulty === 'easy' ? 'קל' : 
                     mission.difficulty === 'medium' ? 'בינוני' : 'קשה'}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent>
                <div className="space-y-4">
                  {/* Progress Bar */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm text-slate-300 hebrew-font">התקדמות</span>
                      <span className="text-sm font-mono text-slate-300">
                        {mission.progress.current}/{mission.progress.target}
                      </span>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-500 ${
                          mission.status === 'completed' ? 'bg-green-500' :
                          mission.status === 'available' ? 'bg-blue-500' : 'bg-slate-500'
                        }`}
                        style={{ 
                          width: `${(mission.progress.current / mission.progress.target) * 100}%` 
                        }}
                      />
                    </div>
                  </div>

                  {/* Rewards */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-green-600 rounded-full flex items-center justify-center">
                          <span className="text-xs font-bold text-white">₪</span>
                        </div>
                        <span className="text-sm text-green-400 font-bold">
                          {mission.reward.toLocaleString()}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Trophy className="w-5 h-5 text-yellow-400" />
                        <span className="text-sm text-yellow-400 font-bold">
                          {mission.xp} XP
                        </span>
                      </div>
                    </div>

                    <Button
                      disabled={mission.status !== 'available'}
                      className={`hebrew-font ${
                        mission.status === 'available' 
                          ? 'bg-blue-600 hover:bg-blue-700' 
                          : mission.status === 'completed'
                            ? 'bg-green-600 hover:bg-green-700'
                            : 'bg-slate-600 cursor-not-allowed'
                      }`}
                      size="sm"
                    >
                      {mission.status === 'available' ? 'פעיל' :
                       mission.status === 'completed' ? 'הושלם' : 'נעול'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Mission Stats */}
        <div className="mt-8 grid md:grid-cols-3 gap-4">
          <Card className="bg-slate-800/50 backdrop-blur-md border-slate-700">
            <CardContent className="p-6 text-center">
              <Trophy className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
              <h3 className="text-2xl font-bold text-white">0</h3>
              <p className="text-slate-400 hebrew-font">משימות הושלמו</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-800/50 backdrop-blur-md border-slate-700">
            <CardContent className="p-6 text-center">
              <Clock className="w-8 h-8 text-blue-400 mx-auto mb-2" />
              <h3 className="text-2xl font-bold text-white">1</h3>
              <p className="text-slate-400 hebrew-font">משימות פעילות</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-800/50 backdrop-blur-md border-slate-700">
            <CardContent className="p-6 text-center">
              <Target className="w-8 h-8 text-purple-400 mx-auto mb-2" />
              <h3 className="text-2xl font-bold text-white">0%</h3>
              <p className="text-slate-400 hebrew-font">שיעור הצלחה</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}