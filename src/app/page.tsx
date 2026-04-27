'use client';

import { useEffect, useState } from 'react';
import StatusBar from '@/components/layout/StatusBar';
import BottomNav from '@/components/layout/BottomNav';
import SOSButton from '@/components/ui/SOSButton';
import FakeCall from '@/components/features/FakeCall';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { useAppStore } from '@/store/useAppStore';
import { useLiveTracking } from '@/hooks/useLiveTracking';
import { Mic, MicOff } from 'lucide-react';

export default function Dashboard() {
  const { alertStatus, setAlertStatus, setIsListening, currentSessionId } = useAppStore();
  const [analytics] = useState({ total: 12, last: '2 days ago', trigger: 'Voice' });

  // Hook for Speech
  const { isListening, transcript, startListening, stopListening, error } = useSpeechRecognition((confidence) => {
    console.log(`Trigger Detected! Confidence: ${confidence}`);
    if (alertStatus === 'IDLE') {
      // Logic from triggerSOS in SOSButton
      setAlertStatus('COUNTDOWN');
    }
  });

  // Sync speech state to store for StatusBar
  useEffect(() => {
    setIsListening(isListening);
  }, [isListening, setIsListening]);

  // Hook for Live Tracking
  useLiveTracking(currentSessionId, alertStatus === 'ACTIVE');

  // Handle Offline state setup
  useEffect(() => {
    const handleOnline = () => useAppStore.getState().setIsOffline(false);
    const handleOffline = () => useAppStore.getState().setIsOffline(true);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <>
      <StatusBar />
      
      <main className="flex-1 flex flex-col px-6 pt-6 pb-24 overflow-y-auto overflow-x-hidden">
        {/* Analytics Summary */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
            <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">Total Alerts</p>
            <p className="text-2xl font-semibold text-white">{analytics.total}</p>
          </div>
          <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
            <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">Last Alert</p>
            <p className="text-lg font-medium text-white pt-1">{analytics.last}</p>
          </div>
        </div>

        {/* Live Transcript / Mic Control */}
        <div className="bg-slate-800/30 p-5 rounded-2xl border border-white/5 mb-8 relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-slate-300 font-medium flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isListening ? 'bg-cyan-400 animate-pulse' : 'bg-slate-600'}`} />
              Smart Mic
            </h3>
            <button 
              onClick={isListening ? stopListening : startListening}
              className={`p-2 rounded-full ${isListening ? 'bg-cyan-500/20 text-cyan-400' : 'bg-slate-700 text-slate-400'}`}
            >
              {isListening ? <Mic size={18} /> : <MicOff size={18} />}
            </button>
          </div>
          <p className="text-sm text-slate-400 italic min-h-[40px]">
            {transcript || (isListening ? "Listening for keywords..." : "Mic is paused")}
          </p>
          {error && <p className="text-xs text-red-400 mt-2">{error}</p>}
        </div>

        {/* Big SOS Button */}
        <div className="flex-1 flex flex-col justify-center">
          <SOSButton />
        </div>

        {/* Fake Call Action */}
        <FakeCall />
      </main>

      <BottomNav />
    </>
  );
}
