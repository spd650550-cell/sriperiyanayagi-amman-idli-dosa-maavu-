import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

export function CursorEffects() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [isHoveringInteractive, setIsHoveringInteractive] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const mouseX = useMotionValue(-200);
  const mouseY = useMotionValue(-200);

  // Smooth spring for outer brass ring
  const ringX = useSpring(mouseX, { stiffness: 360, damping: 30, mass: 0.45 });
  const ringY = useSpring(mouseY, { stiffness: 360, damping: 30, mass: 0.45 });

  // Slower ambient warm spotlight aura
  const auraX = useSpring(mouseX, { stiffness: 120, damping: 24, mass: 0.9 });
  const auraY = useSpring(mouseY, { stiffness: 120, damping: 24, mass: 0.9 });

  useEffect(() => {
    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const evaluateSupport = () => {
      setEnabled(pointerQuery.matches && !motionQuery.matches);
    };

    evaluateSupport();
    pointerQuery.addEventListener('change', evaluateSupport);
    motionQuery.addEventListener('change', evaluateSupport);

    return () => {
      pointerQuery.removeEventListener('change', evaluateSupport);
      motionQuery.removeEventListener('change', evaluateSupport);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const interactive = target?.closest(
        'a, button, input, select, textarea, [role="button"], article'
      );
      setIsHoveringInteractive(Boolean(interactive));
    };

    const handleMouseLeave = () => {
      setVisible(false);
    };

    const handleMouseDown = () => {
      setIsPressed(true);
    };

    const handleMouseUp = () => {
      setIsPressed(false);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [enabled, mouseX, mouseY]);

  if (!enabled) return null;

  const ringScale = isPressed ? 0.8 : isHoveringInteractive ? 1.55 : 1;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {/* Subtle Ambient Brass Spotlight Aura */}
      <motion.div
        style={{
          x: auraX,
          y: auraY,
          translateX: '-50%',
          translateY: '-50%',
          background:
            'radial-gradient(circle, rgba(198, 146, 58, 0.11) 0%, rgba(15, 50, 36, 0.04) 45%, transparent 72%)',
        }}
        animate={{ opacity: visible ? 1 : 0 }}
        transition={{ duration: 0.2 }}
        className="w-72 h-72 rounded-full will-change-transform"
      />

      {/* Spring-Tracked Antique Brass Outer Ring */}
      <motion.div
        style={{
          x: ringX,
          y: ringY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          opacity: visible ? 1 : 0,
          scale: ringScale,
          borderColor: isHoveringInteractive
            ? 'rgba(140, 86, 13, 0.85)'
            : 'rgba(198, 146, 58, 0.65)',
          backgroundColor: isHoveringInteractive
            ? 'rgba(198, 146, 58, 0.08)'
            : 'rgba(198, 146, 58, 0)',
        }}
        transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
        className="fixed top-0 left-0 w-8 h-8 rounded-full border-[1.5px] will-change-transform"
      />

      {/* Crisp Center Pinpoint Follower */}
      <motion.div
        style={{
          x: mouseX,
          y: mouseY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          opacity: visible ? 1 : 0,
          scale: isPressed ? 1.35 : isHoveringInteractive ? 0.6 : 1,
        }}
        transition={{ duration: 0.12 }}
        className="fixed top-0 left-0 w-1.5 h-1.5 rounded-full bg-[#0F3224] ring-1 ring-[#E6C47B]/70 will-change-transform"
      />
    </div>
  );
}
