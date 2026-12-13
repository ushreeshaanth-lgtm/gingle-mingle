import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import GiftBox from './components/GiftBox.jsx';
import UniversityHeader from './components/UniversityHeader.jsx';
import SantaIntroSection from './components/SantaIntroSection.jsx';
import Invitation from './components/Invitation.jsx';
import Countdown from './components/Countdown.jsx';
import Programme from './components/Programme.jsx';
import Footer from './components/Footer.jsx';
import ChristmasMusic from './components/ChristmasMusic.jsx';
import Snowfall from './components/Snowfall.jsx';
import { ENABLE_SANTA_INTRO } from './config/features.js';

export default function App() {
  const [isGiftOpened, setIsGiftOpened] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);

  // Triggered the moment the user clicks the gift box to unwrap it
  const handleStartOpenGift = () => {
    setIsMusicPlaying(true);
  };

  // Triggered once the 3D gift opening animation completes
  const handleOpenComplete = () => {
    setIsGiftOpened(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleMusic = () => {
    setIsMusicPlaying((prev) => !prev);
  };

  const handleScrollToInvitation = () => {
    const el = document.getElementById('invitation-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#091022] text-white">
      {/* Global Snowfall + Desktop-Only Cursor Snowflake Trail */}
      <Snowfall intensity={isGiftOpened ? 'normal' : 'gift'} />

      {/* Persistent Music Toggle (Never autoplays before visitor interaction) */}
      <ChristmasMusic isPlaying={isMusicPlaying} onToggle={handleToggleMusic} />

      {/* Screen 1: Gift Box Experience -> Screen 2: Snow Globe & Invitation */}
      <AnimatePresence mode="wait">
        {!isGiftOpened ? (
          <GiftBox
            key="gift-screen"
            onStartOpen={handleStartOpenGift}
            onOpenComplete={handleOpenComplete}
          />
        ) : (
          <motion.main
            key="invitation-screen"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="relative z-10"
          >
            <UniversityHeader />
            {ENABLE_SANTA_INTRO && (
              <SantaIntroSection onScrollToInvitation={handleScrollToInvitation} />
            )}
            <Invitation />
            <Countdown />
            <Programme />
            <Footer />
          </motion.main>
        )}
      </AnimatePresence>
    </div>
  );
}
