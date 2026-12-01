import { Clock, PackageCheck, Phone, Truck } from 'lucide-react';
import { BUSINESS_PHONE, formatINR } from '../utils/whatsapp';

interface DeliveryReviewsSectionProps {
  freeDeliveryThreshold: number;
  deliveryFee: number;
}

const REVIEWS = [
  {
    name: 'Meenakshi Sundaram',
    role: 'Homemaker · Regular Morning Subscriber',
    rating: '5.0 / 5',
    quote:
      'Before switching to Sri Periyanayagi Amman Idli and Dosa Maavu, store-bought packets always turned sour by day two or needed baking soda. Their idlis steam up snowy white and soft enough to cut with a spoon, even on the third day in the fridge.',
  },
  {
    name: 'Karthikeyan Rajagopal',
    role: 'Software Engineer · Family of Four',
    rating: '5.0 / 5',
    quote:
      'Consistent 7:00 AM doorstep delivery and zero artificial smell. The Crispy Dosa Maavu gives that exact golden-brown hotel roast colour with minimal oil, which has cut our weekday breakfast prep down to ten minutes.',
  },
  {
    name: 'Lakshmi Narayanan',
    role: 'Catering Coordinator · Temple & Family Events',
    rating: '5.0 / 5',
    quote:
      'We ordered 25 kg of Idli Maavu for a family function after calling 9360011560. Every single tub arrived sealed, chilled, and uniformly fermented at 5:30 AM sharp.',
  },
];

export function DeliveryReviewsSection({
  freeDeliveryThreshold,
  deliveryFee,
}: DeliveryReviewsSectionProps) {
  const deliveryDetails = [
    {
      icon: Clock,
      title: 'Two Daily Fresh Slots',
      description:
        'Morning dispatch runs 6:00 AM – 9:00 AM for hot breakfast idlis. Evening dispatch runs 4:30 PM – 7:30 PM for crispy dinner dosas.',
    },
    {
      icon: Truck,
      title: 'Zero-Cost Doorstep Delivery',
      description: `Enjoy free home delivery on all orders of ${formatINR(freeDeliveryThreshold)} or above. Orders below ${formatINR(freeDeliveryThreshold)} carry a flat ${formatINR(deliveryFee)} delivery charge.`,
    },
    {
      icon: PackageCheck,
      title: 'Bulk, Hotel & Function Supply',
      description:
        'Need 5 kg, 20 kg, or 50+ kg for weddings, housewarmings, hostels, or tiffin centres? Book 12 hours ahead for wholesale pricing.',
    },
  ];
  return (
    <div className="bg-[#FBF9F5]">
      {/* Delivery Information Section */}
      <section id="delivery" className="py-16 lg:py-20 border-b border-[#E7E1D5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs sm:text-sm font-medium text-[#8C560D] mb-2">
                Delivery Information
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#151C18] text-balance">
                Delivered Fresh From Grinder to Kitchen
              </h2>
            </div>
            <a
              href={`tel:+91${BUSINESS_PHONE}`}
              className="self-start lg:self-auto inline-flex items-center gap-2 text-sm font-semibold text-[#0F3224] hover:text-[#8C560D] underline underline-offset-4 decoration-[#C6923A]/60 transition-colors"
            >
              <Phone className="w-4 h-4 text-[#8C560D]" aria-hidden="true" />
              <span className="tabular-nums">
                Bulk &amp; Express Dispatch: {BUSINESS_PHONE}
              </span>
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {deliveryDetails.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white border border-[#E7E1D5] rounded-xl p-6 hover:border-[#C6923A]/60 transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#F4F0E8] border border-[#C6923A]/30 text-[#0F3224] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-[#8C560D]" aria-hidden="true" />
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-[#151C18] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#535852] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Customer Reviews Section */}
      <section id="reviews" className="py-16 lg:py-20 border-b border-[#E7E1D5] bg-[#F4F0E8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs sm:text-sm font-medium text-[#8C560D] mb-2">
              Trusted by Local Families
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#151C18] text-balance">
              What Our Regular Customers Say
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {REVIEWS.map((review) => (
              <blockquote
                key={review.name}
                className="bg-white border border-[#E7E1D5] rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs font-semibold text-[#8C560D] tabular-nums mb-3">
                    Rating {review.rating} · Verified Customer
                  </p>
                  <p className="text-sm text-[#3C423E] leading-relaxed mb-6">
                    “{review.quote}”
                  </p>
                </div>
                <footer className="pt-4 border-t border-[#EFEAE0]">
                  <div className="font-semibold text-sm text-[#151C18]">
                    {review.name}
                  </div>
                  <div className="text-xs text-[#535852] mt-0.5">
                    {review.role}
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
