'use client';

import { useAppStore } from '@/store/useAppStore';
import { WifiOff, ShieldCheck, AlertTriangle, Mic } from 'lucide-react';
import { motion } from 'framer-motion';

export default function StatusBar() {
  const { alertStatus, isListening, isOffline } = useAppStore();

  return (
    <div className="w-full bg-slate-900/80 backdrop-blur-md border-b border-white/10 px-4 py-3 flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-2">
        {alertStatus === 'ACTIVE' ? (
          <div className="flex items-center gap-2 text-red-500 font-bold">
            <AlertTriangle size={18} className="animate-pulse" />
            <span>Alert Sent</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-emerald-400 font-medium">
            <ShieldCheck size={18} />
            <span>Secured</span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-4">
        {isListening && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="flex items-center gap-1.5 text-cyan-400 text-sm font-medium"
          >
            <Mic size={14} className="animate-pulse" />
            <span>Listening</span>
          </motion.div>
        )}
        
        {isOffline && (
          <div className="flex items-center gap-1.5 text-amber-500 text-sm font-medium bg-amber-500/10 px-2 py-1 rounded-full">
            <WifiOff size={14} />
            <span>Offline</span>
          </div>
        )}
      </div>
    </div>
  );
}
