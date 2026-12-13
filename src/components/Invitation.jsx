import { motion } from 'framer-motion';
import { Calendar, Clock, MapPin, Sparkles } from 'lucide-react';
import SnowGlobe from './SnowGlobe.jsx';

export default function Invitation() {
  const details = [
    {
      icon: Calendar,
      label: 'DATE',
      value: '18 December 2026',
    },
    {
      icon: Clock,
      label: 'TIME',
      value: '2.00 pm onwards',
    },
    {
      icon: MapPin,
      label: 'VENUE',
      value: 'The Biology lab, B.Sc Blended Programme, Bharathiar University',
      fullWidth: true,
    },
  ];

  return (
    <section
      id="invitation-section"
      aria-label="Christmas Celebration Invitation"
      className="relative z-10 pt-2 sm:pt-4 pb-10 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-6xl mx-auto">
        {/* Integrated Snow Globe + Crystal Invitation Showcase */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.85, delay: 0.15 }}
          className="relative glass-card rounded-[2rem] p-5 sm:p-8 lg:p-12 border border-[#D4AF37]/45 overflow-hidden"
        >
          {/* Decorative Crystal Reflections & Festive Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#8B0000]/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-[#D4AF37]/15 blur-3xl"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left / Top: Realistic Interactive 3D Christmas Snow Globe */}
            <div className="lg:col-span-6">
              <SnowGlobe />
            </div>

            {/* Right / Bottom: Elegant Invitation Details */}
            <div className="lg:col-span-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#8B0000]/75 border border-[#D4AF37]/60 text-[#F3E5AB] text-xs uppercase tracking-[0.2em] mb-4">
                <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>You&apos;re Invited!</span>
              </div>

              <h1 className="font-script text-5xl sm:text-6xl md:text-7xl gold-shimmer-text leading-tight py-1">
                Merry Christmas
              </h1>

              <p className="mt-2 font-display italic text-lg sm:text-xl text-[#F3E5AB]/95">
                Let&apos;s Celebrate the Magic of Christmas Together!
              </p>

              <div className="my-5 h-px w-full max-w-md mx-auto lg:mx-0 bg-gradient-to-r from-[#D4AF37]/70 via-[#D4AF37]/30 to-transparent" />

              <p className="text-base sm:text-lg text-white/90 leading-relaxed max-w-xl mx-auto lg:mx-0">
                B.Sc. (Blended) Department, Bharathiar University, cordially invites you to celebrate
                the joy, love and happiness of Christmas.
              </p>

              {/* Event Badge */}
              <div className="mt-6 mb-5 inline-block px-4 py-1.5 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/50">
                <span className="font-serif text-xs sm:text-sm font-semibold tracking-[0.22em] text-[#F3E5AB]">
                  CHRISTMAS CELEBRATION 2026
                </span>
              </div>

              {/* Date, Time & Venue Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {details.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className={`rounded-2xl bg-[#091022]/65 border border-[#D4AF37]/35 hover:border-[#D4AF37] p-4 transition-colors duration-300 text-center lg:text-left ${
                        item.fullWidth ? 'sm:col-span-2' : ''
                      }`}
                    >
                      <div className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#D4AF37]/15 text-[#D4AF37] mb-2.5">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                        {item.label}
                      </div>
                      <div className="mt-1 text-sm sm:text-base font-semibold text-white">
                        {item.value}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
