'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, PhoneOff } from 'lucide-react';

export default function FakeCall() {
  const [isActive, setIsActive] = useState(false);
  const [isRinging, setIsRinging] = useState(false);

  useEffect(() => {
    // Optional: play ringtone audio here if isActive and isRinging
    // const audio = new Audio('/ringtone.mp3');
    // if (isRinging) audio.play();
  }, [isRinging]);

  const triggerCall = () => {
    setIsActive(true);
    setIsRinging(true);
    // Simulate slight delay before UI pops up fully
  };

  const acceptCall = () => {
    setIsRinging(false);
    // Start fake call timer
  };

  const rejectCall = () => {
    setIsActive(false);
    setIsRinging(false);
  };

  return (
    <>
      <button 
        onClick={triggerCall}
        className="w-full py-4 mt-6 bg-slate-800 rounded-2xl flex items-center justify-center gap-3 text-slate-300 hover:bg-slate-700 transition font-medium border border-white/5"
      >
        <Phone size={20} />
        Trigger Fake Call
      </button>

      <AnimatePresence>
        {isActive && (
          <motion.div 
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-[100] bg-slate-900 flex flex-col justify-between pt-20 pb-16 px-8"
          >
            <div className="flex flex-col items-center">
              <h2 className="text-3xl font-light text-white mb-2">Mom</h2>
              <p className="text-slate-400 text-lg">
                {isRinging ? 'Mobile...' : '00:01'}
              </p>
            </div>

            <div className="flex justify-between px-6 pb-10">
              <button 
                onClick={rejectCall}
                className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center text-white shadow-lg hover:bg-red-600"
              >
                <PhoneOff size={28} />
              </button>
              
              {isRinging && (
                <button 
                  onClick={acceptCall}
                  className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center text-white shadow-lg shadow-green-500/40 hover:bg-green-600 pulse-ring"
                >
                  <Phone size={28} className="fill-current" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
