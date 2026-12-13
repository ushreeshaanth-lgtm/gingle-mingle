import { motion } from 'framer-motion';
import {
  Sparkles,
  Mic,
  BookOpen,
  Users,
  Music,
  Star,
  Gift,
  HeartHandshake,
  Cake,
} from 'lucide-react';

const PROGRAMME_ITEMS = [
  { number: '01', title: 'Prayer Song (Invocation)', icon: Sparkles },
  { number: '02', title: 'Welcome Address', icon: Mic },
  { number: '03', title: 'Christmas Message – Significance of Christmas', icon: BookOpen },
  { number: '04', title: 'Staff Address', icon: Users },
  { number: '05', title: 'Christmas Carol – Group Singing', icon: Music },
  { number: '06', title: 'Dance Performance', icon: Star },
  { number: '07', title: 'Secret Santa – Game and Gift Exchange', icon: Gift },
  { number: '08', title: 'Vote of Thanks', icon: HeartHandshake },
  { number: '09', title: 'Cake Distribution', icon: Cake },
];

export default function Programme() {
  return (
    <section
      id="programme"
      aria-labelledby="programme-heading"
      className="relative z-10 py-16 sm:py-24 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-4xl mx-auto">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7 }}
          className="text-center mb-14 sm:mb-16"
        >
          <div className="flex items-center justify-center gap-3 mb-3">
            <span className="h-px w-10 sm:w-16 bg-gradient-to-r from-transparent to-[#D4AF37]" />
            <Star className="w-4 h-4 text-[#D4AF37] fill-[#D4AF37]/40" />
            <span className="h-px w-10 sm:w-16 bg-gradient-to-l from-transparent to-[#D4AF37]" />
          </div>

          <h2
            id="programme-heading"
            className="font-serif text-3xl sm:text-4xl md:text-5xl font-semibold gold-shimmer-text tracking-wide"
          >
            The Festivities
          </h2>

          <p className="mt-3 font-display italic text-lg sm:text-xl text-[#F3E5AB]/90">
            A Celebration of Joy, Love and Togetherness
          </p>
        </motion.div>

        {/* Vertical Timeline */}
        <div className="relative">
          {/* Golden vertical timeline spine */}
          <div
            aria-hidden="true"
            className="absolute left-6 md:left-1/2 top-0 bottom-0 w-px md:-translate-x-1/2 bg-gradient-to-b from-transparent via-[#D4AF37]/75 to-transparent"
          />

          <div className="space-y-6 sm:space-y-8">
            {PROGRAMME_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              const isEven = idx % 2 === 0;

              return (
                <motion.div
                  key={item.number}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55, delay: idx * 0.04 }}
                  className={`relative flex items-center md:justify-between ${
                    isEven ? 'md:flex-row' : 'md:flex-row-reverse'
                  }`}
                >
                  {/* Timeline Node */}
                  <div className="absolute left-6 md:left-1/2 -translate-x-1/2 z-10 flex items-center justify-center w-11 h-11 rounded-full bg-gradient-to-br from-[#8B0000] to-[#0B3D2E] border-2 border-[#D4AF37] shadow-[0_0_20px_rgba(212,175,55,0.45)]">
                    <Icon className="w-4 h-4 text-[#F3E5AB]" />
                  </div>

                  {/* Spacer for alternating desktop layout */}
                  <div className="hidden md:block md:w-[calc(50%-2.5rem)]" />

                  {/* Programme Card */}
                  <div className="ml-16 md:ml-0 w-full md:w-[calc(50%-2.5rem)]">
                    <div className="group glass-card rounded-2xl p-4 sm:p-5 border border-[#D4AF37]/30 hover:border-[#D4AF37] hover:-translate-y-1 hover:shadow-gold-glow transition-all duration-300">
                      <div className="flex items-center gap-3.5">
                        <span className="flex-shrink-0 inline-flex items-center justify-center px-2.5 py-1 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/40 font-serif text-sm font-semibold text-[#D4AF37] group-hover:bg-[#D4AF37] group-hover:text-[#091022] transition-colors duration-300">
                          {item.number}
                        </span>
                        <h3 className="text-sm sm:text-base font-medium text-white/95 group-hover:text-[#F3E5AB] transition-colors leading-snug">
                          {item.title}
                        </h3>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
