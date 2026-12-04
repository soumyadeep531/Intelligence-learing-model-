import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Volume2, VolumeX, ChevronDown, Check, Globe } from 'lucide-react';

const LANGUAGES = [
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-IN', label: 'English (India)' },
  { code: 'hi-IN', label: 'हिन्दी (Hindi)' },
  { code: 'es-ES', label: 'Español' },
  { code: 'fr-FR', label: 'Français' },
  { code: 'de-DE', label: 'Deutsch' },
  { code: 'ja-JP', label: '日本語' }
];

function extractScreenText() {
  const mainEl = document.querySelector('main');
  const mainText = (mainEl?.innerText || mainEl?.textContent || '').replace(/\s+/g, ' ').trim();
  if (mainText) return mainText;

  const bodyText = (document.body?.innerText || document.body?.textContent || '').replace(/\s+/g, ' ').trim();
  return bodyText;
}

function splitIntoChunks(text, maxLen = 180) {
  const sentences = text.match(/[^.!?।]+[.!?।]*/g) || [text];
  const chunks = [];
  let current = '';

  for (const sentence of sentences) {
    const trimmed = sentence.trim();
    if (!trimmed) continue;
    if ((current + ' ' + trimmed).trim().length <= maxLen) {
      current = (current + ' ' + trimmed).trim();
    } else {
      if (current) chunks.push(current);
      if (trimmed.length <= maxLen) {
        current = trimmed;
      } else {
        for (let i = 0; i < trimmed.length; i += maxLen) {
          chunks.push(trimmed.slice(i, i + maxLen));
        }
        current = '';
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

export default function ReadAloudControl({ activeMode, topicName }) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [selectedLang, setSelectedLang] = useState('en-IN');
  const [isLangOpen, setIsLangOpen] = useState(false);
  const dropdownRef = useRef(null);
  const isSpeakingRef = useRef(false);
  const utteranceRef = useRef(null);

  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const stopSpeech = useCallback(() => {
    isSpeakingRef.current = false;
    setIsSpeaking(false);
    if (isSupported) {
      window.speechSynthesis.cancel();
    }
  }, [isSupported]);

  const speakCurrentScreen = useCallback(
    (langCode) => {
      if (!isSupported) return;

      const text = extractScreenText();
      if (!text) {
        isSpeakingRef.current = false;
        setIsSpeaking(false);
        return;
      }

      const chunks = splitIntoChunks(text);
      if (chunks.length === 0) {
        isSpeakingRef.current = false;
        setIsSpeaking(false);
        return;
      }

      isSpeakingRef.current = true;
      setIsSpeaking(true);

      const startSpeaking = () => {
        if (!isSpeakingRef.current) return;
        window.speechSynthesis.resume();

        const voices = window.speechSynthesis.getVoices();
        const exactVoice = voices.find((v) => v.lang.toLowerCase() === langCode.toLowerCase());
        const prefixVoice = voices.find((v) =>
          v.lang.toLowerCase().startsWith(langCode.split('-')[0].toLowerCase())
        );
        const chosenVoice = exactVoice || prefixVoice || voices[0] || null;

        let index = 0;

        const speakNext = () => {
          if (!isSpeakingRef.current || index >= chunks.length) {
            isSpeakingRef.current = false;
            setIsSpeaking(false);
            return;
          }

          const utterance = new SpeechSynthesisUtterance(chunks[index]);
          utteranceRef.current = utterance;
          if (chosenVoice) {
            utterance.voice = chosenVoice;
            utterance.lang = chosenVoice.lang;
          } else {
            utterance.lang = langCode;
          }

          utterance.onend = () => {
            index += 1;
            speakNext();
          };

          utterance.onerror = (event) => {
            if (event.error === 'canceled' || event.error === 'interrupted') {
              return;
            }
            // Fallback: if chosen language/voice failed, retry with browser default voice
            if (utterance.voice || utterance.lang) {
              const fallbackUtterance = new SpeechSynthesisUtterance(chunks[index]);
              fallbackUtterance.onend = () => {
                index += 1;
                speakNext();
              };
              fallbackUtterance.onerror = () => {
                isSpeakingRef.current = false;
                setIsSpeaking(false);
              };
              window.speechSynthesis.speak(fallbackUtterance);
              return;
            }
            console.warn('SpeechSynthesis error:', event.error);
            isSpeakingRef.current = false;
            setIsSpeaking(false);
          };

          window.speechSynthesis.speak(utterance);
        };

        speakNext();
      };

      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
        setTimeout(startSpeaking, 60);
      } else {
        startSpeaking();
      }
    },
    [isSupported]
  );

  // Stop speech on unmount
  useEffect(() => {
    return () => {
      isSpeakingRef.current = false;
      if (isSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isSupported]);

  // Re-read new screen content if user switches mode or topic while speaker is ON
  useEffect(() => {
    if (!isSpeakingRef.current) return;
    const timer = setTimeout(() => {
      if (isSpeakingRef.current) {
        speakCurrentScreen(selectedLang);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [activeMode, topicName, selectedLang, speakCurrentScreen]);

  // Close language dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsLangOpen(false);
      }
    };
    if (isLangOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isLangOpen]);

  const handleToggleSpeaker = () => {
    if (!isSupported) return;
    if (isSpeakingRef.current) {
      stopSpeech();
    } else {
      speakCurrentScreen(selectedLang);
    }
  };

  const handleSelectLanguage = (code) => {
    setSelectedLang(code);
    setIsLangOpen(false);
    if (isSpeakingRef.current) {
      speakCurrentScreen(code);
    }
  };

  if (!isSupported) return null;

  const currentLangObj = LANGUAGES.find((l) => l.code === selectedLang) || LANGUAGES[0];

  return (
    <div className="relative flex items-center" ref={dropdownRef}>
      <div
        className={`inline-flex items-center rounded-xl border transition-all duration-200 overflow-hidden shadow-xs ${
          isSpeaking
            ? 'border-[var(--accent)] bg-[var(--accent)]/10 ring-2 ring-[var(--accent)]/20'
            : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--muted)]/40'
        }`}
      >
        <button
          type="button"
          onClick={handleToggleSpeaker}
          title={isSpeaking ? 'Stop reading screen' : `Read screen aloud (${currentLangObj.label})`}
          aria-label={isSpeaking ? 'Stop reading screen' : 'Read screen aloud'}
          aria-pressed={isSpeaking}
          className={`h-8.5 px-3 inline-flex items-center justify-center gap-1.5 text-[12px] font-medium transition-all cursor-pointer ${
            isSpeaking
              ? 'bg-[var(--accent)] text-white shadow-inner'
              : 'text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)]'
          }`}
        >
          {isSpeaking ? (
            <>
              <Volume2 size={15} className="animate-pulse" />
              <span className="hidden md:inline text-[11px] font-semibold tracking-wide">Listening</span>
            </>
          ) : (
            <VolumeX size={15} />
          )}
        </button>

        <button
          type="button"
          onClick={() => setIsLangOpen((prev) => !prev)}
          title="Select speech language"
          aria-label="Select speech language"
          aria-expanded={isLangOpen}
          className={`h-8.5 px-2 inline-flex items-center justify-center gap-1 border-l text-[11px] font-semibold tracking-wide transition-colors cursor-pointer ${
            isSpeaking
              ? 'border-[var(--accent)]/30 text-[var(--accent)] hover:bg-[var(--accent)]/15'
              : 'border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)]'
          }`}
        >
          <Globe size={12} className="opacity-75" />
          <span className="hidden sm:inline">{currentLangObj.code.split('-')[0].toUpperCase()}</span>
          <ChevronDown
            size={12}
            className={`transition-transform duration-150 ${isLangOpen ? 'rotate-180' : ''}`}
          />
        </button>
      </div>

      {isLangOpen && (
        <div className="absolute right-0 top-11 w-52 rounded-xl bg-[var(--panel-bg)] border border-[var(--border)] shadow-xl py-1.5 z-50 text-[12px] backdrop-blur-md">
          <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--muted)] border-b border-[var(--border)] flex items-center gap-1.5">
            <Globe size={11} />
            <span>Voice Language</span>
          </div>
          <div className="py-1 max-h-60 overflow-y-auto">
            {LANGUAGES.map((lang) => {
              const isActive = selectedLang === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => handleSelectLanguage(lang.code)}
                  className={`w-full text-left px-3 py-2 flex items-center justify-between transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[var(--accent)] font-semibold bg-[var(--accent)]/10'
                      : 'text-[var(--text)] hover:bg-[var(--surface-hover)]'
                  }`}
                >
                  <span>{lang.label}</span>
                  {isActive && <Check size={13} className="text-[var(--accent)]" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
