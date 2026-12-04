import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface LoadingSequenceProps {
  progress: number;
  ready: boolean;
  onComplete: () => void;
}

export function LoadingSequence({ progress, ready, onComplete }: LoadingSequenceProps) {
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDismissed(true);
      onComplete();
      return;
    }
    if (ready && progress >= 100) {
      const timer = window.setTimeout(() => {
        setDismissed(true);
        onComplete();
      }, 380);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [ready, progress, onComplete]);

  const handleSkip = () => {
    setDismissed(true);
    onComplete();
  };

  return (
    <AnimatePresence>
      {!dismissed && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } }}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#05080D] p-6 sm:p-10"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono-tech text-xs tracking-widest text-[#A1AFBD]">
              ROBOTICS SOCIETY OF VARENDRA UNIVERSITY
            </span>
            <button
              type="button"
              onClick={handleSkip}
              className="rounded border border-[#1B2B3B] bg-[#090F18] px-3 py-1.5 font-mono-tech text-xs text-[#A1AFBD] transition-colors hover:border-[#00D9FF] hover:text-[#F5F8FC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF]"
            >
              Skip sequence
            </button>
          </div>

          <div className="mx-auto w-full max-w-xl">
            <p className="font-mono-tech text-xs tracking-widest text-[#00D9FF]">
              INITIALIZING LABORATORY ENVIRONMENT
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#F5F8FC] sm:text-4xl">
              WE DON&apos;T JUST IMAGINE THE FUTURE. WE ENGINEER IT.
            </h2>

            <div className="mt-8">
              <div className="flex items-center justify-between font-mono-tech text-xs text-[#A1AFBD]">
                <span>{ready ? 'Laboratory assets ready' : 'Loading scene & society records'}</span>
                <span className="tabular-nums text-[#F5F8FC]">{Math.min(100, Math.round(progress))}%</span>
              </div>
              <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[#101A27]">
                <div
                  className="h-full bg-[#00D9FF] transition-all duration-300"
                  style={{ width: `${Math.min(100, Math.max(8, progress))}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between font-mono-tech text-[11px] text-[#A1AFBD]">
            <span>LOCATION: VARENDRA UNIVERSITY</span>
            <span>RAJSHAHI, BANGLADESH</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
