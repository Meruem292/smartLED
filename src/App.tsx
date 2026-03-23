import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Power, Lightbulb, AlertCircle } from 'lucide-react';
import { 
  ref, 
  onValue, 
  set, 
  serverTimestamp 
} from 'firebase/database';
import { getRtdb } from './firebase';

export default function App() {
  const [isOn, setIsOn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [configError, setConfigError] = useState<string | null>(null);

  const rtdb = getRtdb();

  // Sync with Realtime Database
  useEffect(() => {
    if (!rtdb) {
      setIsLoading(false);
      setConfigError("Firebase is not configured. Please add your credentials to the Secrets panel.");
      return;
    }

    const ledRef = ref(rtdb, 'led');
    
    // Listen for changes
    const unsubscribe = onValue(ledRef, (snapshot) => {
      if (snapshot.exists()) {
        setIsOn(snapshot.val().isOn);
      }
      setIsLoading(false);
    }, (error) => {
      console.error("Realtime Database Error:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [rtdb]);

  const toggleSwitch = async () => {
    if (!rtdb) {
      alert("Database is not configured.");
      return;
    }

    const newState = !isOn;
    setIsOn(newState); // Optimistic update

    try {
      await set(ref(rtdb, 'led'), {
        isOn: newState,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      setIsOn(!newState); // Rollback
      console.error("Failed to update LED state:", error);
    }
  };

  return (
    <div className="min-h-screen bg-[#e0e0e0] flex flex-col items-center justify-center p-4 font-sans text-slate-600">
      
      {/* Config Error Message */}
      {(!rtdb || configError) && (
        <div className="absolute top-20 w-full max-w-md px-4 z-50">
          <div className="p-4 rounded-2xl bg-red-50 border border-red-100 shadow-lg flex items-start gap-3">
            <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={18} />
            <div className="space-y-1">
              <p className="text-sm font-bold text-red-800">Configuration Required</p>
              <p className="text-xs text-red-600 leading-relaxed">
                Firebase environment variables are missing. Please add your Firebase credentials to the <strong>Secrets</strong> panel in the Settings menu.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-md w-full space-y-12 flex flex-col items-center">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-slate-800">Smart Control</h1>
          <p className="text-sm text-slate-500 uppercase tracking-widest font-medium">Living Room LED</p>
        </div>

        {/* LED Indicator Section */}
        <div className="relative flex items-center justify-center">
          <div className="w-48 h-48 rounded-full bg-[#e0e0e0] shadow-[10px_10px_20px_#bebebe,-10px_-10px_20px_#ffffff] flex items-center justify-center">
            <motion.div
              animate={{
                scale: isOn ? [1, 1.05, 1] : 1,
                opacity: isOn ? 1 : 0.3,
              }}
              transition={{
                duration: 2,
                repeat: isOn ? Infinity : 0,
                ease: "easeInOut"
              }}
              className="relative"
            >
              <Lightbulb 
                size={80} 
                className={`transition-colors duration-500 ${isOn ? 'text-yellow-400 fill-yellow-400' : 'text-slate-400'}`}
                style={{
                  filter: isOn ? 'drop-shadow(0 0 20px rgba(250, 204, 21, 0.6))' : 'none'
                }}
              />
              
              <AnimatePresence>
                {isOn && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.5 }}
                    className="absolute inset-0 bg-yellow-400/20 blur-3xl rounded-full -z-10"
                  />
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </div>

        {/* Neomorphic Switch */}
        <button
          onClick={toggleSwitch}
          disabled={isLoading || !rtdb}
          className={`group relative outline-none focus:ring-4 focus:ring-yellow-400/20 rounded-full transition-all duration-300 ${(isLoading || !rtdb) ? 'opacity-50 cursor-not-allowed' : ''}`}
          id="led-switch-button"
        >
          <div 
            className={`
              w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300
              ${isOn 
                ? 'bg-[#e0e0e0] shadow-[inset_6px_6px_12px_#bebebe,inset_-6px_-6px_12px_#ffffff]' 
                : 'bg-[#e0e0e0] shadow-[10px_10px_20px_#bebebe,-10px_-10px_20px_#ffffff] active:shadow-[inset_6px_6px_12px_#bebebe,inset_-6px_-6px_12px_#ffffff]'
              }
            `}
          >
            <Power 
              size={32} 
              className={`transition-all duration-500 ${isOn ? 'text-emerald-500 drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'text-slate-400'}`}
            />
          </div>
          
          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap">
            <span className={`text-xs font-bold uppercase tracking-widest transition-colors duration-300 ${isOn ? 'text-emerald-600' : 'text-slate-400'}`}>
              {!rtdb ? 'Config Required' : isOn ? 'System Active' : 'System Standby'}
            </span>
          </div>
        </button>

        {/* Footer Info */}
        <div className="pt-12 grid grid-cols-2 gap-8 w-full">
          <div className="p-4 rounded-2xl bg-[#e0e0e0] shadow-[6px_6px_12px_#bebebe,-6px_-6px_12px_#ffffff] text-center">
            <p className="text-[10px] uppercase tracking-tighter text-slate-400 font-bold">Brightness</p>
            <p className="text-lg font-mono text-slate-700">{isOn ? '85%' : '0%'}</p>
          </div>
          <div className="p-4 rounded-2xl bg-[#e0e0e0] shadow-[6px_6px_12px_#bebebe,-6px_-6px_12px_#ffffff] text-center">
            <p className="text-[10px] uppercase tracking-tighter text-slate-400 font-bold">Energy</p>
            <p className="text-lg font-mono text-slate-700">{isOn ? '12W' : '0W'}</p>
          </div>
        </div>

      </div>
    </div>
  );
}
