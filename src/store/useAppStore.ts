import { create } from 'zustand';

export type AlertStatus = 'IDLE' | 'COUNTDOWN' | 'ACTIVE' | 'RESOLVED';

interface AppState {
  alertStatus: AlertStatus;
  isListening: boolean;
  isOffline: boolean;
  countdown: number;
  currentSessionId: string | null;
  setAlertStatus: (status: AlertStatus) => void;
  setIsListening: (isListening: boolean) => void;
  setIsOffline: (isOffline: boolean) => void;
  setCountdown: (countdown: number) => void;
  setCurrentSessionId: (id: string | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  alertStatus: 'IDLE',
  isListening: false,
  isOffline: typeof window !== 'undefined' ? !navigator.onLine : false,
  countdown: 3,
  currentSessionId: null,
  setAlertStatus: (status) => set({ alertStatus: status }),
  setIsListening: (isListening) => set({ isListening }),
  setIsOffline: (isOffline) => set({ isOffline }),
  setCountdown: (countdown) => set({ countdown }),
  setCurrentSessionId: (id) => set({ currentSessionId: id }),
}));
