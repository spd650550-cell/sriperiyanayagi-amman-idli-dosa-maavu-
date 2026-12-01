import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';

interface NavbarProps {
  totalItemsCount: number;
  onOpenOrderDrawer: () => void;
}

const NAV_LINKS = [
  { label: 'Products', href: '#products' },
  { label: 'Our Craft', href: '#about' },
  { label: 'Delivery', href: '#delivery' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar({ totalItemsCount, onOpenOrderDrawer }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-md border-b border-[#E7E1D5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          title="SRI PERIYANAYAGI AMMAN IDLI AND DOSA MAAVU"
          className="font-serif text-xs sm:text-sm xl:text-base font-bold tracking-tight text-[#0F3224] whitespace-nowrap truncate max-w-[210px] sm:max-w-[360px] lg:max-w-none shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F3224] rounded"
        >
          SRI PERIYANAYAGI AMMAN IDLI AND DOSA MAAVU
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#3C423E]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 py-1 hover:text-[#0F3224] border-b-2 border-transparent hover:border-[#C6923A] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F3224]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenOrderDrawer}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] rounded-lg bg-[#0F3224] text-[#FBF9F5] border border-[#0F3224] hover:bg-[#0A2218] hover:border-[#C6923A]/70 active:scale-[0.98] transition-all duration-150 text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F3224]"
          >
            <ShoppingBag className="w-4 h-4 shrink-0 text-[#E6C47B]" aria-hidden="true" />
            <span>
              Order Now{totalItemsCount > 0 ? ` (${totalItemsCount})` : ''}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#3C423E] hover:bg-[#F4F0E8] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="lg:hidden border-t border-[#E7E1D5] bg-[#FBF9F5] px-4 py-3 flex flex-col gap-1"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="py-2.5 px-3 rounded-lg text-sm font-medium text-[#151C18] hover:bg-[#F4F0E8] hover:text-[#0F3224] transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
