import React from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Shield, Target, Settings, Trophy } from "lucide-react";

const navigationItems = [
  {
    title: "מרכז הפיקוד",
    url: createPageUrl("GameDashboard"),
    icon: Shield,
  },
  {
    title: "משימות",
    url: createPageUrl("Missions"),
    icon: Target,
  },
  {
    title: "הישגים",
    url: createPageUrl("Achievements"), 
    icon: Trophy,
  },
  {
    title: "הגדרות",
    url: createPageUrl("Settings"),
    icon: Settings,
  }
];

export default function Layout({ children, currentPageName }) {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 text-white" dir="rtl">
      <style>
        {`
          :root {
            --primary-blue: #1e40af;
            --secondary-gold: #fbbf24;
            --success-green: #10b981;
            --danger-red: #ef4444;
            --warning-orange: #f59e0b;
          }
          
          .glow {
            box-shadow: 0 0 20px rgba(59, 130, 246, 0.5);
          }
          
          .pulse-border {
            animation: pulse-border 2s infinite;
          }
          
          @keyframes pulse-border {
            0%, 100% { border-color: rgba(59, 130, 246, 0.5); }
            50% { border-color: rgba(59, 130, 246, 1); }
          }
          
          .hebrew-font {
            font-family: 'Segoe UI', 'Arial Hebrew', sans-serif;
          }
          
          .gradient-text {
            background: linear-gradient(135deg, #3b82f6, #fbbf24);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
          }
        `}
      </style>
      
      {/* Header */}
      <header className="bg-slate-800/50 backdrop-blur-md border-b border-slate-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center glow">
              <Shield className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold gradient-text hebrew-font">מגן ישראל</h1>
              <p className="text-slate-300 text-sm">מערכת הגנה אוטונומית</p>
            </div>
          </div>
          
          <nav className="hidden md:flex items-center gap-1">
            {navigationItems.map((item) => (
              <Link
                key={item.title}
                to={item.url}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 hebrew-font ${
                  location.pathname === item.url
                    ? 'bg-blue-600 text-white glow'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700'
                }`}
              >
                <item.icon className="w-4 h-4" />
                <span className="font-medium">{item.title}</span>
              </Link>
            ))}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative">
        {children}
      </main>

      {/* Mobile Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-800/90 backdrop-blur-md border-t border-slate-700">
        <div className="flex items-center justify-around py-2">
          {navigationItems.map((item) => (
            <Link
              key={item.title}
              to={item.url}
              className={`flex flex-col items-center gap-1 p-3 rounded-lg transition-all duration-200 ${
                location.pathname === item.url
                  ? 'text-blue-400'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-xs font-medium hebrew-font">{item.title}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}