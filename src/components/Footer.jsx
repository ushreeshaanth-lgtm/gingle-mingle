import { motion } from 'framer-motion';
import { Mail, Phone, Sparkles, Star } from 'lucide-react';

function OrnateChristmasTree() {
  return (
    <div className="relative mx-auto w-44 h-52 sm:w-52 sm:h-60 flex items-center justify-center">
      {/* Warm Golden Aura */}
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.28)_0%,rgba(11,61,46,0.18)_45%,transparent_75%)] blur-xl"
      />

      <svg
        viewBox="0 0 220 260"
        className="relative z-10 w-full h-full drop-shadow-[0_12px_28px_rgba(0,0,0,0.65)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="treeGreen" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#146b4e" />
            <stop offset="55%" stopColor="#0B3D2E" />
            <stop offset="100%" stopColor="#06241b" />
          </linearGradient>
          <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF4CC" />
            <stop offset="50%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#9A7818" />
          </linearGradient>
        </defs>

        {/* Tree Trunk */}
        <rect x="96" y="210" width="28" height="32" rx="4" fill="#4a2815" />
        <rect x="76" y="236" width="68" height="10" rx="5" fill="url(#goldGrad)" />

        {/* Layered Pine Tiers */}
        <path d="M110 84 L38 214 L182 214 Z" fill="url(#treeGreen)" />
        <path d="M110 56 L50 166 L170 166 Z" fill="url(#treeGreen)" />
        <path d="M110 30 L64 122 L156 122 Z" fill="url(#treeGreen)" />

        {/* Golden Garland Ribbons */}
        <path
          d="M78 104 Q110 120 142 104"
          fill="none"
          stroke="url(#goldGrad)"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M62 150 Q110 172 158 150"
          fill="none"
          stroke="url(#goldGrad)"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M48 198 Q110 222 172 198"
          fill="none"
          stroke="url(#goldGrad)"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Ornaments & Warm Lights */}
        <circle cx="94" cy="96" r="4.5" fill="#8B0000" stroke="#D4AF37" strokeWidth="1" />
        <circle cx="126" cy="100" r="4" fill="#F3E5AB" />
        <circle cx="82" cy="144" r="5" fill="#D4AF37" />
        <circle cx="114" cy="142" r="5" fill="#8B0000" stroke="#F3E5AB" strokeWidth="1" />
        <circle cx="139" cy="148" r="4.5" fill="#FFE79A" />
        <circle cx="68" cy="192" r="5.5" fill="#8B0000" stroke="#D4AF37" strokeWidth="1" />
        <circle cx="102" cy="188" r="5" fill="#FFE79A" />
        <circle cx="132" cy="194" r="5.5" fill="#D4AF37" />
        <circle cx="155" cy="190" r="4.5" fill="#8B0000" stroke="#F3E5AB" strokeWidth="1" />

        {/* Radiant Star on Top */}
        <polygon
          points="110,4 115,18 130,18 118,27 122,41 110,32 98,41 102,27 90,18 105,18"
          fill="url(#goldGrad)"
        />
      </svg>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="relative z-10 pt-12 pb-10 px-4 sm:px-6 lg:px-8 border-t border-[#D4AF37]/25 bg-gradient-to-b from-transparent via-[#0B3D2E]/25 to-[#060c1a]">
      {/* Glowing Stars Accent Row */}
      <div className="max-w-4xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="relative glass-card rounded-3xl px-6 py-10 sm:px-12 sm:py-12 border border-[#D4AF37]/40 overflow-hidden"
        >
          {/* Corner Twinkling Stars */}
          <Star className="absolute top-6 left-6 w-4 h-4 text-[#D4AF37] fill-[#D4AF37]/50 animate-twinkle" />
          <Star
            className="absolute top-8 right-8 w-5 h-5 text-[#F3E5AB] fill-[#F3E5AB]/50 animate-twinkle"
            style={{ animationDelay: '1.1s' }}
          />
          <Sparkles className="hidden sm:block absolute bottom-8 left-10 w-5 h-5 text-[#D4AF37]/70 animate-twinkle" />
          <Sparkles
            className="hidden sm:block absolute bottom-8 right-10 w-5 h-5 text-[#D4AF37]/70 animate-twinkle"
            style={{ animationDelay: '0.7s' }}
          />

          <OrnateChristmasTree />

          <p className="mt-4 max-w-2xl mx-auto font-display italic text-xl sm:text-2xl text-white/95 leading-relaxed">
            &ldquo;Let the magic of Christmas fill our hearts with joy, laughter and unforgettable memories!&rdquo;
          </p>

          <p className="mt-4 font-script text-4xl sm:text-5xl gold-shimmer-text py-1">
            Merry Christmas &amp; Happy Celebrations!
          </p>

          <div className="mt-8 flex items-center justify-center gap-3">
            <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#D4AF37]/70" />
            <span className="w-2 h-2 rotate-45 bg-[#D4AF37]" />
            <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#D4AF37]/70" />
          </div>
        </motion.div>

        {/* Official Footer Attribution */}
        <div className="mt-8 space-y-1.5 text-center">
          <p className="font-serif text-sm sm:text-base tracking-wider text-[#F3E5AB]">
            B.Sc. (Blended) Department | Bharathiar University
          </p>
          <p className="text-xs sm:text-sm tracking-[0.22em] uppercase text-white/65">
            Christmas Celebration 2026
          </p>
        </div>

        {/* Studio Contact Details */}
        <div className="mt-6 pt-5 border-t border-[#D4AF37]/20 flex flex-col items-center gap-2.5 text-center">
          <p className="text-xs sm:text-sm font-medium tracking-wider text-[#F3E5AB]/90">
            Designed by <span className="font-serif font-semibold text-[#D4AF37]">KSD Digital Studio</span>
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs sm:text-sm text-white/80">
            <a
              href="tel:+918072597503"
              className="inline-flex items-center gap-1.5 py-1 hover:text-[#F3E5AB] transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>+91 8072 597 503</span>
            </a>
            <a
              href="mailto:Ksd.digistudio@gmail.com"
              className="inline-flex items-center gap-1.5 py-1 hover:text-[#F3E5AB] transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Ksd.digistudio@gmail.com</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
