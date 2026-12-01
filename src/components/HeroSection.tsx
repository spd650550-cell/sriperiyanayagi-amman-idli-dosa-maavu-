import type { MouseEvent as ReactMouseEvent } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { ArrowRight, MessageCircle, Phone } from 'lucide-react';
import { SafeImage } from './SafeImage';
import {
  buildGeneralWhatsAppUrl,
  BUSINESS_NAME,
  BUSINESS_PHONE,
  BUSINESS_TAGLINE,
  MESSAGE_ONLY_NUMBERS,
} from '../utils/whatsapp';

interface HeroSectionProps {
  onOrderNowClick: () => void;
}

const QUALITY_PILLARS = [
  {
    value: '100% Pure',
    label: 'Zero Baking Soda or Preservatives',
  },
  {
    value: 'Granite Stone',
    label: 'Slow Wet-Ground Daily for Airy Loft',
  },
  {
    value: 'RO Water',
    label: 'Triple-Filtered Kitchen Hygiene',
  },
  {
    value: '6:00 AM',
    label: 'Fresh Morning Doorstep Delivery',
  },
];

export function HeroSection({ onOrderNowClick }: HeroSectionProps) {
  const relX = useMotionValue(0);
  const relY = useMotionValue(0);
  const smoothX = useSpring(relX, { stiffness: 180, damping: 24 });
  const smoothY = useSpring(relY, { stiffness: 180, damping: 24 });
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-2.5, 2.5]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [2.5, -2.5]);

  const handleHeroMediaMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    relX.set((e.clientX - rect.left) / rect.width - 0.5);
    relY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleHeroMediaLeave = () => {
    relX.set(0);
    relY.set(0);
  };

  return (
    <section
      id="top"
      className="border-b border-[#E7E1D5] bg-gradient-to-b from-[#FBF9F5] via-[#FBF9F5] to-[#F4F0E8]/60"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Editorial Column */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-center"
          >
            <div className="flex items-center gap-3.5 mb-5">
              <div className="w-12 h-16 rounded-lg overflow-hidden border border-[#C6923A]/60 bg-white shadow-sm shrink-0">
                <SafeImage
                  src="/src/assets/images/sri_periyanayagi_amman_portrait_1796137912408.jpg"
                  alt="Sri Periyanayagi Amman"
                  fallbackTitle="Sri Periyanayagi Amman"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <p className="font-serif text-sm font-semibold text-[#8C560D]">
                  Sri Periyanayagi Amman Thunai
                </p>
                <p className="text-xs sm:text-sm font-medium text-[#0F3224] tracking-wide mt-0.5">
                  Fresh Idli &amp; Dosa Batter Manufacturing · Daily Home Delivery
                </p>
              </div>
            </div>

            <h1 className="font-serif text-[clamp(1.9rem,3.1vw,2.85rem)] leading-[1.12] font-bold tracking-tight text-[#151C18] text-balance mb-4">
              {BUSINESS_NAME}
            </h1>

            <p className="font-serif text-xl sm:text-2xl font-medium text-[#8C560D] text-balance mb-5">
              “{BUSINESS_TAGLINE}”
            </p>

            <p className="text-base text-[#535852] leading-relaxed max-w-xl mb-8">
              Stone-ground every dawn from aged Salem parboiled rice, whole white
              urad dal, and RO purified water. Naturally fermented with zero
              chemicals, soda, or artificial thickeners—delivered chilled and
              ready to steam straight to your kitchen.
            </p>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4 mb-5">
              <button
                type="button"
                onClick={onOrderNowClick}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] rounded-lg bg-[#0F3224] text-[#FBF9F5] border border-[#0F3224] hover:bg-[#0A2218] hover:border-[#C6923A]/70 text-sm sm:text-base font-semibold active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F3224]"
              >
                <span>Order Now</span>
                <ArrowRight className="w-4 h-4 text-[#E6C47B]" aria-hidden="true" />
              </button>

              <a
                href={`tel:+91${BUSINESS_PHONE}`}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] rounded-lg border border-[#C6923A]/60 bg-white text-[#0F3224] text-sm sm:text-base font-semibold hover:bg-[#F4F0E8] hover:border-[#8C560D] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F3224]"
              >
                <Phone className="w-4 h-4 text-[#8C560D]" aria-hidden="true" />
                <span className="tabular-nums">Call Now · {BUSINESS_PHONE}</span>
              </a>
            </div>

            <div className="space-y-1.5 text-sm text-[#535852]">
              <div className="flex flex-wrap items-center gap-2">
                <MessageCircle className="w-4 h-4 text-[#0F3224] shrink-0" aria-hidden="true" />
                <a
                  href={buildGeneralWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[#0F3224] underline underline-offset-4 decoration-[#C6923A]/60 hover:decoration-[#0F3224] transition-colors"
                >
                  Quick order via WhatsApp ({BUSINESS_PHONE})
                </a>
              </div>
              <p className="text-xs text-[#535852] pl-6">
                Message only:{' '}
                {MESSAGE_ONLY_NUMBERS.map((entry, idx) => (
                  <span key={entry.phone}>
                    {idx > 0 && <span aria-hidden="true"> · </span>}
                    <a
                      href={buildGeneralWhatsAppUrl(undefined, entry.e164)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-[#151C18] hover:text-[#8C560D] underline underline-offset-2 decoration-[#C6923A]/50 tabular-nums"
                    >
                      {entry.phone} ({entry.preference})
                    </a>
                  </span>
                ))}
              </p>
            </div>
          </motion.div>

          {/* Right Media Column with gentle cursor-move depth */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            onMouseMove={handleHeroMediaMove}
            onMouseLeave={handleHeroMediaLeave}
            style={{ perspective: 900 }}
            className="lg:col-span-6"
          >
            <motion.div
              style={{ rotateX, rotateY }}
              className="relative h-full min-h-[280px] sm:min-h-[360px] lg:min-h-[440px] rounded-xl overflow-hidden border border-[#C6923A]/45 bg-[#F4F0E8] shadow-sm will-change-transform"
            >
              <SafeImage
                src="/src/assets/images/hero_steaming_idli_1796124004041.jpg"
                alt="Steaming soft white South Indian idlis served on a fresh green banana leaf with coconut chutney and sambar"
                fallbackTitle="Sri Periyanayagi Amman Idli and Dosa Maavu"
                className="w-full h-full lg:h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#081A12]/90 via-[#081A12]/45 to-transparent p-5 sm:p-6">
                <p className="text-[#FBF9F5] text-sm sm:text-base font-medium">
                  Fresh morning batch ground daily at 4:00 AM
                </p>
                <p className="text-[#E6C47B] text-xs sm:text-sm mt-0.5">
                  Soft, spongy hotel-grade idlis and crisp golden dosas at home
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Full-Width 4-Column Quality Proof Strip */}
        <div className="mt-10 pt-8 border-t border-[#E7E1D5] grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {QUALITY_PILLARS.map((item) => (
            <div key={item.value} className="space-y-1">
              <div className="font-serif text-lg sm:text-xl font-bold text-[#0F3224] tabular-nums">
                {item.value}
              </div>
              <p className="text-xs sm:text-sm text-[#535852] leading-snug">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
