import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { GraduationCap } from 'lucide-react';

const BHARATHIAR_LOGO_PATH = '/assets/images/bharathiar-university-logo.png';
const MELBOURNE_LOGO_PATH = '/assets/images/melbourne-university-logo.png';

/**
 * Displays a university logo inside a matching golden-bordered crest card.
 * Preserves aspect ratio without stretching or cropping and falls back to a
 * golden crest placeholder if the image asset is unavailable.
 */
function UniversityLogoBadge({ src, alt, fallbackTitle, fallbackSubtitle }) {
  const [hasLogo, setHasLogo] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function checkLogoExists() {
      try {
        const res = await fetch(src, { method: 'HEAD', signal: controller.signal });
        const contentType = res.headers.get('content-type') || '';
        const isImage = res.ok && contentType.startsWith('image/');
        setHasLogo(isImage);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setHasLogo(false);
        }
      }
    }

    checkLogoExists();
    return () => {
      controller.abort();
    };
  }, [src]);

  return (
    <div className="inline-flex items-center justify-center px-3 py-2 sm:px-4 sm:py-3 rounded-2xl bg-gradient-to-br from-white via-[#FFFDF7] to-[#F6EBC2] border border-[#D4AF37] shadow-[0_8px_25px_rgba(0,0,0,0.35)]">
      {hasLogo ? (
        <img
          src={src}
          alt={alt}
          className="h-16 sm:h-24 md:h-28 w-auto max-w-[125px] sm:max-w-[180px] object-contain"
        />
      ) : (
        <div className="flex items-center gap-2 text-[#0B3D2E] px-1">
          <div className="flex items-center justify-center w-9 h-9 rounded-full bg-[#0B3D2E] text-[#F3E5AB] border border-[#D4AF37]">
            <GraduationCap className="w-4 h-4" />
          </div>
          <div className="text-left leading-tight">
            <div className="font-serif text-xs sm:text-sm font-bold tracking-wider uppercase text-[#0B3D2E]">
              {fallbackTitle}
            </div>
            <div className="text-[11px] font-medium text-[#8B0000]">
              {fallbackSubtitle}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Top header banner featuring both university logos (Bharathiar left, Melbourne right)
 * and the centered programme/department title lines.
 */
export default function UniversityHeader() {
  return (
    <header className="relative z-20 pt-5 sm:pt-20 lg:pt-16 pb-4 sm:pb-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <div className="grid grid-cols-2 md:grid-cols-[auto_1fr_auto] items-center gap-4 sm:gap-6">
            {/* Left Logo: Bharathiar University */}
            <div className="justify-self-start md:order-1">
              <UniversityLogoBadge
                src={BHARATHIAR_LOGO_PATH}
                alt="Bharathiar University Official Logo"
                fallbackTitle="Bharathiar University"
                fallbackSubtitle="Coimbatore"
              />
            </div>

            {/* Right Logo: University of Melbourne */}
            <div className="justify-self-end md:order-3">
              <UniversityLogoBadge
                src={MELBOURNE_LOGO_PATH}
                alt="The University of Melbourne Official Logo"
                fallbackTitle="University of Melbourne"
                fallbackSubtitle="International Partner"
              />
            </div>

            {/* Center Banner Text */}
            <div className="col-span-2 md:col-span-1 md:order-2 text-center space-y-1 sm:space-y-1.5 px-1 sm:px-2">
              <p className="font-serif text-lg sm:text-2xl md:text-[26px] font-bold tracking-wide gold-shimmer-text leading-snug">
                B.Sc Blended Programme
              </p>
              <p className="font-serif text-sm sm:text-lg md:text-xl font-medium tracking-wide text-[#F3E5AB] leading-snug">
                Center For International Affairs
              </p>
              <p className="font-serif text-xs sm:text-base md:text-lg tracking-[0.12em] text-[#F3E5AB]/90 leading-snug">
                Bharathiar University
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </header>
  );
}
