/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useRef, useCallback } from 'react';
import { calculatePanicScore } from '@/utils/aiScoring';

interface SpeechRecognitionHook {
  isListening: boolean;
  transcript: string;
  startListening: () => void;
  stopListening: () => void;
  error: string | null;
}

export const useSpeechRecognition = (
  onTriggerDetected: (confidence: number) => void
): SpeechRecognitionHook => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  
  const recognitionRef = useRef<any>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Speech Recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US'; // Can be made dynamic for Hindi 'hi-IN' etc.

    recognition.onresult = (event: any) => {
      let currentTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        currentTranscript += event.results[i][0].transcript;
      }
      setTranscript(currentTranscript);

      // AI Confidence Scoring
      const confidence = calculatePanicScore(currentTranscript);
      if (confidence >= 0.7) { // Threshold for triggering
        if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
        
        // Debounce to avoid multiple triggers for the same phrase
        debounceTimerRef.current = setTimeout(() => {
          onTriggerDetected(confidence);
          setTranscript(''); // reset after trigger
        }, 1000);
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      if (event.error === 'not-allowed') {
        setError("Microphone permission denied.");
        setIsListening(false);
      }
    };

    recognition.onend = () => {
      // Auto restart if still supposed to be listening
      if (isListening) {
        try {
          recognition.start();
        } catch (e) {
          console.error("Could not restart recognition", e);
        }
      }
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, [onTriggerDetected, isListening]);

  const startListening = useCallback(() => {
    setError(null);
    try {
      if (recognitionRef.current && !isListening) {
        recognitionRef.current.start();
        setIsListening(true);
      }
    } catch (e) {
      console.error("Error starting recognition:", e);
    }
  }, [isListening]);

  const stopListening = useCallback(() => {
    setIsListening(false);
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  }, []);

  return { isListening, transcript, startListening, stopListening, error };
};
