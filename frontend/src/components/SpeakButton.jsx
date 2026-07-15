import { useState, useEffect } from 'react';
import { Play, Pause, Square } from 'lucide-react';

export default function SpeakButton({ text, lang = 'en-US', autoPlay = false, label = 'Speak' }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (autoPlay && text) {
      handlePlay();
    }
    // Cleanup on unmount
    return () => {
      window.speechSynthesis.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, autoPlay]);

  const handlePlay = () => {
    if (!('speechSynthesis' in window)) {
      alert('Text-to-speech is not supported in this browser.');
      return;
    }

    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPlaying(true);
      setIsPaused(false);
      return;
    }

    // CRITICAL: Cancel any currently playing speech to prevent overlapping
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);

    const voices = window.speechSynthesis.getVoices();
    const targetVoice = voices.find(v => v.lang.startsWith(lang.substring(0, 2)));
    if (targetVoice) {
      utterance.voice = targetVoice;
    }
    utterance.lang = lang;

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };

    utterance.onerror = (e) => {
      // ignore cancel errors
      if (e.error !== 'canceled') {
        console.error("SpeechSynthesis error:", e);
        setIsPlaying(false);
        setIsPaused(false);
      }
    };

    setTimeout(() => {
      window.speechSynthesis.speak(utterance);
      setIsPlaying(true);
      setIsPaused(false);
    }, 50);
  };

  const handlePause = () => {
    window.speechSynthesis.pause();
    setIsPlaying(false);
    setIsPaused(true);
  };

  const handleStop = () => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  };

  const controlBtnBase = {
    padding: '0.4rem',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    transition: 'all 0.2s ease',
  };

  return (
    <div style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.35rem',
      background: 'rgba(255,255,255,0.05)',
      padding: '0.3rem 0.4rem',
      borderRadius: '10px',
      border: '1px solid rgba(59,130,246,0.15)',
      backdropFilter: 'blur(8px)',
    }}>
      <span style={{
        fontSize: '0.8rem',
        fontWeight: '500',
        color: 'rgba(59,130,246,0.6)',
        paddingLeft: '0.5rem',
        paddingRight: '0.3rem',
        letterSpacing: '0.03em',
      }}>
        {label}
      </span>

      {!isPlaying && !isPaused && (
        <button
          className="btn"
          style={{
            ...controlBtnBase,
            background: 'rgba(59,130,246,0.2)',
            boxShadow: '0 0 10px rgba(59,130,246,0.15)',
            border: '1px solid rgba(59,130,246,0.3)',
            color: '#3b82f6',
          }}
          onClick={handlePlay}
          title="Play"
        >
          <Play size={14} />
        </button>
      )}

      {(isPlaying || isPaused) && (
        <>
          {isPlaying ? (
            <button
              className="btn"
              style={{
                ...controlBtnBase,
                background: 'rgba(234,179,8,0.2)',
                boxShadow: '0 0 10px rgba(234,179,8,0.15)',
                border: '1px solid rgba(234,179,8,0.3)',
                color: '#facc15',
              }}
              onClick={handlePause}
              title="Pause"
            >
              <Pause size={14} />
            </button>
          ) : (
            <button
              className="btn"
              style={{
                ...controlBtnBase,
                background: 'rgba(59,130,246,0.2)',
                boxShadow: '0 0 10px rgba(59,130,246,0.15)',
                border: '1px solid rgba(59,130,246,0.3)',
                color: '#3b82f6',
              }}
              onClick={handlePlay}
              title="Resume"
            >
              <Play size={14} />
            </button>
          )}

          <button
            className="btn"
            style={{
              ...controlBtnBase,
              background: 'rgba(239,68,68,0.2)',
              boxShadow: '0 0 10px rgba(239,68,68,0.15)',
              border: '1px solid rgba(239,68,68,0.3)',
              color: '#f87171',
            }}
            onClick={handleStop}
            title="Stop"
          >
            <Square size={14} />
          </button>
        </>
      )}
    </div>
  );
}
