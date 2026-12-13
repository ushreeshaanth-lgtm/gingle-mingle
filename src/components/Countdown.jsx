import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

// 16 December 2026, 2:00 PM in Asia/Kolkata timezone (IST = UTC+05:30)
const EVENT_TARGET_MS = new Date('2026-12-16T14:00:00+05:30').getTime();

function calculateTimeRemaining() {
  const now = Date.now();
  const diff = EVENT_TARGET_MS - now;

  if (diff <= 0) {
    return {
      isLive: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { isLive: false, days, hours, minutes, seconds };
}

export default function Countdown() {
  const [timeLeft, setTimeLeft] = useState(calculateTimeRemaining);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeRemaining());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const units = [
    { label: 'Days', value: timeLeft.days },
    { label: 'Hours', value: timeLeft.hours },
    { label: 'Minutes', value: timeLeft.minutes },
    { label: 'Seconds', value: timeLeft.seconds },
  ];

  return (
    <section
      aria-label="Countdown to Christmas Celebration"
      className="relative z-10 py-14 px-4 sm:px-6 lg:px-8"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.7 }}
        className="max-w-4xl mx-auto text-center"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#D4AF37]/40 bg-[#0B3D2E]/50 text-[#F3E5AB] text-xs uppercase tracking-[0.22em] mb-4">
          <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
          <span>16 December 2026 • 2.00 pm onwards</span>
        </div>

        <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-semibold gold-shimmer-text tracking-wide mb-8">
          Countdown to Christmas Celebration
        </h2>

        {timeLeft.isLive ? (
          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="glass-card rounded-2xl p-8 sm:p-10 border-[#D4AF37]/60 shadow-gold-glow max-w-2xl mx-auto"
          >
            <p className="font-script text-4xl sm:text-5xl text-[#F3E5AB] mb-3">
              The Magic Has Begun!
            </p>
            <p className="text-base sm:text-lg text-white/90">
              Merry Christmas! Join the celebration now at The Biology lab, B.Sc Blended Programme, Bharathiar University.
            </p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-5 max-w-3xl mx-auto">
            {units.map((unit) => (
              <div
                key={unit.label}
                className="relative group glass-card rounded-2xl p-5 sm:p-6 border border-[#D4AF37]/40 hover:border-[#D4AF37] transition-all duration-300 shadow-[0_12px_35px_rgba(0,0,0,0.45)] hover:shadow-gold-glow overflow-hidden"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-b from-[#D4AF37]/10 via-transparent to-[#8B0000]/10 opacity-70 group-hover:opacity-100 transition-opacity"
                />
                <div className="relative z-10">
                  <div className="font-serif text-4xl sm:text-5xl font-bold text-white tracking-wider tabular-nums drop-shadow-[0_0_15px_rgba(212,175,55,0.35)]">
                    {String(unit.value).padStart(2, '0')}
                  </div>
                  <div className="mt-2 h-px w-10 mx-auto bg-gradient-to-r from-transparent via-[#D4AF37]/70 to-transparent" />
                  <div className="mt-2 text-xs sm:text-sm uppercase tracking-[0.2em] text-[#F3E5AB]/90 font-medium">
                    {unit.label}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </section>
  );
}
