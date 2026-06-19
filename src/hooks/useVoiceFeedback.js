import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Custom hook for Speech Synthesis Voice Feedback (Bilingual ID/EN support)
 * @returns {Object} { speak, speakCount, setVoiceEnabled, voiceEnabled }
 */
export function useVoiceFeedback() {
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const voiceRef = useRef(null);

  // Initialize and select the best Indonesian voice if available
  useEffect(() => {
    const loadVoices = () => {
      if (typeof window === 'undefined' || !window.speechSynthesis) return;
      
      const allVoices = window.speechSynthesis.getVoices();
      // Try to find Indonesian voice
      const idVoice = allVoices.find(voice => 
        voice.lang.startsWith('id') || voice.lang.includes('id-ID')
      );
      
      // Fallback to English or default
      const enVoice = allVoices.find(voice => 
        voice.lang.startsWith('en')
      );
      
      voiceRef.current = idVoice || enVoice || null;
    };

    loadVoices();
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  const speak = useCallback((text, force = false) => {
    if (!voiceEnabled && !force) return;
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    // Cancel currently playing speech to prevent backing up feedback
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    if (voiceRef.current) {
      utterance.voice = voiceRef.current;
      utterance.lang = voiceRef.current.lang;
    } else {
      utterance.lang = 'id-ID'; // Attempt to set lang anyway
    }

    utterance.rate = 1.0; // Normal rate
    utterance.pitch = 1.0;
    
    window.speechSynthesis.speak(utterance);
  }, [voiceEnabled]);

  // Voice output for numbers (often faster and cleaner)
  const speakCount = useCallback((number) => {
    speak(number.toString());
  }, [speak]);

  return {
    speak,
    speakCount,
    voiceEnabled,
    setVoiceEnabled
  };
}
export default useVoiceFeedback;
