import { Clock, MessageCircle, Phone, Settings } from 'lucide-react';
import {
  buildGeneralWhatsAppUrl,
  BUSINESS_NAME,
  BUSINESS_PHONE,
  BUSINESS_TAGLINE,
  MESSAGE_ONLY_NUMBERS,
} from '../utils/whatsapp';

interface ContactFooterProps {
  onOpenOwnerPortal: (tab: 'prices' | 'notifications' | 'orders') => void;
}

export function ContactFooter({ onOpenOwnerPortal }: ContactFooterProps) {
  return (
    <footer id="contact" className="bg-[#0C291D] text-[#FBF9F5] border-t border-[#C6923A]/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Brand & Tagline */}
          <div className="lg:col-span-5">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-[#FBF9F5]">
              {BUSINESS_NAME}
            </h2>
            <p className="font-serif text-lg text-[#E6C47B] mt-2">
              “{BUSINESS_TAGLINE}”
            </p>
            <p className="mt-4 text-sm text-[#D8DFDA] leading-relaxed max-w-md">
              Fresh stone-ground Idli Maavu, Crispy Dosa Maavu, and Millet Batter
              manufactured daily in spotless stainless-steel kitchens and
              delivered directly to homes, apartments, and events.
            </p>
          </div>

          {/* Direct Contact Card */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="font-serif text-lg font-semibold text-[#FBF9F5]">
              Order &amp; Enquiry Helpline
            </h3>

            <div>
              <div className="text-xs text-[#E6C47B] font-medium mb-1">
                1st Preference · Call &amp; WhatsApp
              </div>
              <div className="text-3xl sm:text-4xl font-bold tracking-tight text-[#FBF9F5] tabular-nums">
                {BUSINESS_PHONE}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href={`tel:+91${BUSINESS_PHONE}`}
                className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-[#E6C47B] text-[#0C291D] text-sm font-semibold hover:bg-[#F1D596] transition-colors whitespace-nowrap"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                <span>Call Now</span>
              </a>

              <a
                href={buildGeneralWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-lg border border-[#E6C47B]/45 text-[#FBF9F5] text-sm font-semibold hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 text-[#E6C47B]" aria-hidden="true" />
                <span>WhatsApp Order</span>
              </a>
            </div>

            <div className="pt-3 border-t border-white/15 space-y-2">
              <div className="text-xs font-semibold text-[#E6C47B]">
                Alternate Numbers (Message / WhatsApp Only)
              </div>
              <div className="space-y-1.5 text-sm">
                {MESSAGE_ONLY_NUMBERS.map((entry) => (
                  <div
                    key={entry.phone}
                    className="flex items-center justify-between gap-3 text-[#EEF2EF]"
                  >
                    <span className="text-xs text-[#C4CFC8]">
                      {entry.preference} · Message Only
                    </span>
                    <a
                      href={buildGeneralWhatsAppUrl(undefined, entry.e164)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold text-[#FBF9F5] hover:text-[#E6C47B] underline underline-offset-4 decoration-[#E6C47B]/50 tabular-nums"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#E6C47B]" aria-hidden="true" />
                      <span>{entry.phone}</span>
                    </a>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-start gap-2 text-xs text-[#D8DFDA] pt-2">
              <Clock className="w-4 h-4 shrink-0 mt-0.5 text-[#E6C47B]" aria-hidden="true" />
              <span>
                Kitchen &amp; Delivery Hours: Daily 5:30 AM – 8:30 PM (Morning
                &amp; Evening Fresh Slots)
              </span>
            </div>
          </div>

          {/* Owner & Backend Setup Links */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-serif text-lg font-semibold text-[#FBF9F5]">
              Store Management
            </h3>
            <p className="text-xs text-[#D8DFDA] leading-relaxed">
              Business owners can update packet prices, review submitted orders,
              and configure automated notification channels.
            </p>
            <div className="flex flex-col items-start gap-2 pt-1">
              <button
                type="button"
                onClick={() => onOpenOwnerPortal('prices')}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#E6C47B] hover:text-white underline underline-offset-4 cursor-pointer"
              >
                <Settings className="w-4 h-4" aria-hidden="true" />
                <span>Owner Price &amp; Order Portal</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenOwnerPortal('notifications')}
                className="text-xs text-[#D8DFDA] hover:text-white underline underline-offset-4 cursor-pointer"
              >
                Notification &amp; Backend Setup Guide
              </button>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#B9C6BE]">
          <p>
            © {new Date().getFullYear()} {BUSINESS_NAME}. All rights reserved.
          </p>
          <p>
            Fresh Idli &amp; Dosa Batter Manufacturing &amp; Home Delivery ·{' '}
            <a
              href={`tel:+91${BUSINESS_PHONE}`}
              className="underline underline-offset-2 text-[#E6C47B] tabular-nums"
            >
              {BUSINESS_PHONE}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
