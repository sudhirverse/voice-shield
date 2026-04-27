import { useEffect, useRef } from 'react';

export const useLiveTracking = (sessionId: string | null, isActive: boolean) => {
  const watchIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (!sessionId || !isActive) {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      return;
    }

    if (!navigator.geolocation) {
      console.error("Geolocation is not supported");
      return;
    }

    // Ping location every 10-15 seconds roughly. watchPosition updates on change, 
    // but we can throttle the API calls to the backend.
    let lastPing = 0;

    watchIdRef.current = navigator.geolocation.watchPosition(
      async (position) => {
        const now = Date.now();
        if (now - lastPing < 10000) return; // Throttling to 10 seconds
        lastPing = now;

        try {
          await fetch('/api/alerts/location', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              sessionId,
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              accuracy: position.coords.accuracy,
            }),
          });
        } catch (error) {
          console.error("Failed to sync location. Offline sync could queue this.", error);
        }
      },
      (error) => {
        console.error("Error watching position", error);
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 5000 }
    );

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [sessionId, isActive]);
};
