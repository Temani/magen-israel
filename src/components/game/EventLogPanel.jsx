import React, { useEffect, useRef } from 'react';
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertTriangle, CheckCircle, Info, X } from "lucide-react";

export default function EventLogPanel({ events }) {
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [events]);

  const getEventIcon = (severity) => {
    switch (severity) {
      case 'success': return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-400" />;
      case 'critical': return <X className="w-4 h-4 text-red-400" />;
      default: return <Info className="w-4 h-4 text-blue-400" />;
    }
  };

  const getEventColor = (severity) => {
    switch (severity) {
      case 'success': return 'border-l-green-400 bg-green-900/20';
      case 'warning': return 'border-l-yellow-400 bg-yellow-900/20';
      case 'critical': return 'border-l-red-400 bg-red-900/20';
      default: return 'border-l-blue-400 bg-blue-900/20';
    }
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-md border border-slate-700 rounded-xl">
      <div className="p-4 border-b border-slate-700">
        <h3 className="text-lg font-bold text-white hebrew-font">יומן אירועים</h3>
      </div>
      
      <ScrollArea className="h-48" ref={scrollRef}>
        <div className="p-4 space-y-2">
          {events.length === 0 ? (
            <div className="text-center text-slate-400 py-8 hebrew-font">
              <Info className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>אין אירועים חדשים</p>
            </div>
          ) : (
            events.map((event, index) => (
              <div
                key={index}
                className={`border-l-4 p-3 rounded-r-lg transition-all duration-300 ${getEventColor(event.severity)}`}
              >
                <div className="flex items-start gap-3">
                  {getEventIcon(event.severity)}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white hebrew-font font-medium">
                      {event.message}
                    </p>
                    {event.location && (
                      <p className="text-xs text-slate-400 mt-1 hebrew-font">
                        מיקום: {event.location}
                      </p>
                    )}
                    <p className="text-xs text-slate-500 mt-1">
                      {new Date(event.created_date).toLocaleTimeString('he-IL')}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}