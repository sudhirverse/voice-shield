'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, X } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { getCurrentLocation } from '@/utils/geolocation';

export default function SOSButton() {
  const { alertStatus, setAlertStatus, setCountdown, countdown, setCurrentSessionId } = useAppStore();
  const [timer, setTimer] = useState<NodeJS.Timeout | null>(null);

  const triggerSOS = () => {
    if (alertStatus === 'ACTIVE') return;
    setAlertStatus('COUNTDOWN');
    setCountdown(3);

    let count = 3;
    const interval = setInterval(() => {
      count -= 1;
      setCountdown(count);
      
      if (count === 0) {
        clearInterval(interval);
        executeAlert();
      }
    }, 1000);
    
    setTimer(interval);
  };

  const cancelSOS = () => {
    if (timer) clearInterval(timer);
    setAlertStatus('IDLE');
    setCountdown(3);
  };

  const executeAlert = async () => {
    setAlertStatus('ACTIVE');
    try {
      // Try to get location before sending alert
      const loc = await getCurrentLocation().catch(() => null);
      
      const payload = {
        triggerType: 'BUTTON',
        latitude: loc?.coords.latitude,
        longitude: loc?.coords.longitude,
      };

      const res = await fetch('/api/alerts/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.sessionId) {
          setCurrentSessionId(data.sessionId);
        }
      } else {
        // Queue offline logic if failed
        if (!navigator.onLine) {
          console.warn("Offline: Queuing alert");
          localStorage.setItem('pendingAlert', JSON.stringify(payload));
        }
      }
    } catch (e) {
      console.error("Failed to send alert", e);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center mt-8">
      <AnimatePresence>
        {alertStatus === 'COUNTDOWN' ? (
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            className="flex flex-col items-center gap-6"
          >
            <div className="relative flex items-center justify-center w-48 h-48 rounded-full bg-red-600/20">
              <motion.div 
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 1 }}
                className="absolute w-36 h-36 bg-red-600 rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(220,38,38,0.6)] text-white text-6xl font-bold"
              >
                {countdown}
              </motion.div>
            </div>
            <button 
              onClick={cancelSOS}
              className="flex items-center gap-2 px-6 py-3 bg-gray-800 text-gray-200 rounded-full hover:bg-gray-700 transition"
            >
              <X size={20} /> Cancel Alert
            </button>
          </motion.div>
        ) : (
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={triggerSOS}
            className={`relative flex items-center justify-center w-48 h-48 rounded-full shadow-2xl transition-all duration-300 ${
              alertStatus === 'ACTIVE' 
                ? 'bg-red-700 shadow-[0_0_50px_rgba(220,38,38,0.8)] pulse-ring' 
                : 'bg-red-600 hover:bg-red-500 shadow-[0_0_30px_rgba(220,38,38,0.4)]'
            }`}
          >
            <div className="flex flex-col items-center text-white">
              <ShieldAlert size={48} className="mb-2" />
              <span className="text-2xl font-black tracking-wider">SOS</span>
            </div>
          </motion.button>
        )}
      </AnimatePresence>
      
      {alertStatus === 'ACTIVE' && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 text-red-400 font-semibold tracking-wide"
        >
          🚨 ALERT ACTIVE & TRACKING 🚨
        </motion.div>
      )}
    </div>
  );
}
