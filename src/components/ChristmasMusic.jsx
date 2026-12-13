import { useEffect, useRef, useState } from 'react';
import { Music, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'framer-motion';

const AUDIO_FILE_PATH = '/assets/audio/christmas-instrumental.mp3';

// Gentle public-domain "Silent Night" celesta melody fallback if custom MP3 is not yet added
const SILENT_NIGHT_NOTES = [
  { freq: 392.0, dur: 0.75 }, // G4
  { freq: 440.0, dur: 0.25 }, // A4
  { freq: 392.0, dur: 0.5 },  // G4
  { freq: 329.63, dur: 1.2 }, // E4
  { freq: 392.0, dur: 0.75 }, // G4
  { freq: 440.0, dur: 0.25 }, // A4
  { freq: 392.0, dur: 0.5 },  // G4
  { freq: 329.63, dur: 1.2 }, // E4
  { freq: 587.33, dur: 1.0 }, // D5
  { freq: 587.33, dur: 0.5 }, // D5
  { freq: 493.88, dur: 1.3 }, // B4
  { freq: 523.25, dur: 1.0 }, // C5
  { freq: 523.25, dur: 0.5 }, // C5
  { freq: 392.0, dur: 1.3 },  // G4
  { freq: 440.0, dur: 1.0 },  // A4
  { freq: 440.0, dur: 0.5 },  // A4
  { freq: 523.25, dur: 0.75 }, // C5
  { freq: 493.88, dur: 0.25 }, // B4
  { freq: 440.0, dur: 0.5 },  // A4
  { freq: 392.0, dur: 0.75 }, // G4
  { freq: 440.0, dur: 0.25 }, // A4
  { freq: 392.0, dur: 0.5 },  // G4
  { freq: 329.63, dur: 1.4 }, // E4
];

/**
 * Plays soft instrumental Christmas background music from:
 *   public/assets/audio/christmas-instrumental.mp3
 * If no MP3 file has been placed there yet, gracefully synthesizes a soft
 * Web Audio music-box melody so the experience works without broken audio errors.
 * Never autoplays before user interaction.
 */
export default function ChristmasMusic({ isPlaying, onToggle }) {
  const audioRef = useRef(null);
  const audioCtxRef = useRef(null);
  const synthTimerRef = useRef(null);
  const noteIdxRef = useRef(0);
  const [hasCustomMp3, setHasCustomMp3] = useState(null);

  // Check safely if the user has placed a real audio file at public/assets/audio/christmas-instrumental.mp3
  useEffect(() => {
    const controller = new AbortController();

    async function checkCustomAudio() {
      try {
        const res = await fetch(AUDIO_FILE_PATH, { method: 'HEAD', signal: controller.signal });
        const contentType = res.headers.get('content-type') || '';
        const contentLength = Number(res.headers.get('content-length') || '0');
        const isRealAudio =
          res.ok &&
          (contentType.includes('audio') || contentType.includes('mpeg') || contentType.includes('mp3')) &&
          contentLength !== 0;

        setHasCustomMp3(isRealAudio);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setHasCustomMp3(false);
        }
      }
    }

    checkCustomAudio();
    return () => {
      controller.abort();
    };
  }, []);

  // Create HTMLAudioElement only when a real MP3 exists
  useEffect(() => {
    if (hasCustomMp3 !== true) return;
    const audio = new Audio(AUDIO_FILE_PATH);
    audio.loop = true;
    audio.volume = 0.42;
    audioRef.current = audio;

    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, [hasCustomMp3]);

  // Stop synthesized celesta helper
  const stopSynth = () => {
    if (synthTimerRef.current) {
      clearTimeout(synthTimerRef.current);
      synthTimerRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'running') {
      audioCtxRef.current.suspend().catch(() => {});
    }
  };

  // Start synthesized celesta helper (fallback when MP3 is not provided)
  const startSynth = () => {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioContextClass();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const scheduleNext = () => {
      if (!audioCtxRef.current) return;
      const note = SILENT_NIGHT_NOTES[noteIdxRef.current % SILENT_NIGHT_NOTES.length];
      noteIdxRef.current += 1;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(note.freq, now);

      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(note.freq * 2, now);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.08, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.065, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + note.dur * 0.95);

      osc.connect(gain);
      overtone.connect(overtoneGain);
      overtoneGain.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + note.dur);
      overtone.stop(now + note.dur);

      synthTimerRef.current = setTimeout(scheduleNext, note.dur * 1000);
    };

    if (!synthTimerRef.current) {
      scheduleNext();
    }
  };

  // Sync playback state with isPlaying prop
  useEffect(() => {
    if (hasCustomMp3 === null) return;

    if (isPlaying) {
      if (hasCustomMp3 && audioRef.current) {
        audioRef.current.play().catch(() => {
          // Browser blocked playback before gesture; user can click toggle button
        });
      } else {
        startSynth();
      }
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      stopSynth();
    }

    return () => {
      stopSynth();
    };
  }, [isPlaying, hasCustomMp3]);

  // Clean up AudioContext on unmount
  useEffect(() => {
    return () => {
      stopSynth();
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  return (
    <motion.button
      type="button"
      onClick={onToggle}
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      aria-label={isPlaying ? 'Mute Christmas music' : 'Play Christmas music'}
      className="fixed bottom-4 right-4 sm:bottom-auto sm:top-6 sm:right-6 z-50 flex items-center gap-2 sm:gap-2.5 px-3.5 py-2.5 sm:px-4 min-h-[44px] rounded-full glass-card text-sm font-medium text-[#F3E5AB] hover:border-[#D4AF37] hover:shadow-gold-glow transition-all duration-300 cursor-pointer"
    >
      <span className="relative flex items-center justify-center w-6 h-6 rounded-full bg-[#D4AF37]/20 text-[#D4AF37]">
        {isPlaying ? (
          <Volume2 className="w-4 h-4 animate-pulse" />
        ) : (
          <VolumeX className="w-4 h-4" />
        )}
      </span>
      <span className="hidden xs:inline sm:inline tracking-wide">
        {isPlaying ? 'Music ON' : 'Music OFF'}
      </span>
      <Music className={`w-3.5 h-3.5 text-[#D4AF37] ${isPlaying ? 'animate-bounce' : 'opacity-60'}`} />
    </motion.button>
  );
}
