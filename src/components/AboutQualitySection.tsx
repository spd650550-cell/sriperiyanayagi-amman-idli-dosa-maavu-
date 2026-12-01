import { SafeImage } from './SafeImage';

const QUALITY_STANDARDS = [
  {
    index: '01.',
    title: 'Handpicked Aged Rice & Whole Urad Dal',
    detail:
      'We source single-origin Salem parboiled idli rice and first-grade polished white urad dal—never broken mill rice or adulterated grain blends.',
  },
  {
    index: '02.',
    title: 'Traditional Granite Stone Wet-Grinding',
    detail:
      'Low-RPM granite rollers keep grinding temperatures cool, preserving natural starch aeration so your idlis rise soft and feathery without baking soda.',
  },
  {
    index: '03.',
    title: 'RO Purified Water & Zero Preservatives',
    detail:
      'Every soaking and grinding cycle uses triple-stage RO water in food-grade stainless steel vessels. No citric acid, no Eno, and no chemical thickeners.',
  },
  {
    index: '04.',
    title: 'Daily Dawn Batches & Hygienic Sealing',
    detail:
      'Batters are naturally fermented overnight under controlled hygiene and sealed fresh in leak-proof food-grade pouches ready for morning and evening delivery.',
  },
];

export function AboutQualitySection() {
  return (
    <section id="about" className="py-16 lg:py-24 bg-[#F4F0E8] border-y border-[#E7E1D5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          {/* Devotional Blessing & Craft Photography Gallery */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {/* Sri Periyanayagi Amman Framed Portrait + Shrine */}
            <div className="grid grid-cols-12 gap-4 items-stretch">
              <div className="col-span-5 rounded-xl overflow-hidden border border-[#C6923A]/60 bg-white shadow-sm">
                <SafeImage
                  src="/src/assets/images/sri_periyanayagi_amman_portrait_1796137912408.jpg"
                  alt="Traditional devotional portrait of Goddess Sri Periyanayagi Amman"
                  fallbackTitle="Sri Periyanayagi Amman"
                  className="w-full h-full object-cover aspect-[3/4]"
                />
              </div>
              <div className="col-span-7 rounded-xl overflow-hidden border border-[#C6923A]/45 bg-white flex flex-col shadow-sm">
                <div className="flex-1 overflow-hidden">
                  <SafeImage
                    src="/src/assets/images/sri_periyanayagi_amman_shrine_1796137911477.jpg"
                    alt="Sacred Sri Periyanayagi Amman kitchen altar adorned with jasmine garlands and lit brass lamp"
                    fallbackTitle="Sri Periyanayagi Amman Shrine"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="px-3.5 py-2.5 bg-[#FBF9F5] border-t border-[#E7E1D5]">
                  <p className="font-serif text-xs font-semibold text-[#0F3224]">
                    Sri Periyanayagi Amman Thunai
                  </p>
                  <p className="text-[11px] text-[#535852] mt-0.5">
                    Every morning batch begins with devotion &amp; purity
                  </p>
                </div>
              </div>
            </div>

            {/* Hygienic Wet Grinder Production Unit */}
            <div className="flex-1 min-h-[240px] rounded-xl overflow-hidden border border-[#E7E1D5] bg-white shadow-sm">
              <SafeImage
                src="/src/assets/images/craft_wet_grinder_1796124006169.jpg"
                alt="Hygienic stainless steel kitchen with granite stone wet grinder churning fresh white idli batter"
                fallbackTitle="Sri Periyanayagi Amman Hygienic Batter Kitchen"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-xs text-[#535852]">
              Our stainless-steel preparation unit · Granite stone wet-grinding in small daily batches
            </p>
          </div>

          {/* About Us, Why Choose Us & Our Quality */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs sm:text-sm font-medium text-[#8C560D] mb-2">
              About Us · With the Blessings of Sri Periyanayagi Amman
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#151C18] text-balance mb-4">
              Crafted Like Homemade, Delivered With Precision
            </h2>
            <p className="text-base text-[#535852] leading-relaxed mb-8 max-w-2xl">
              Sri Periyanayagi Amman Idli and Dosa Maavu was founded on a simple
              promise: families deserve the authentic taste and pillow-soft
              texture of home-ground batter without spending hours soaking,
              grinding, and cleaning. Every packet carries our devotion to
              purity, consistency, and honest ingredients.
            </p>

            <div className="divide-y divide-[#E2DACB] border-y border-[#E2DACB]">
              {QUALITY_STANDARDS.map((standard) => (
                <div key={standard.index} className="py-5 first:pt-4 last:pb-4">
                  <h3 className="font-serif text-lg font-semibold text-[#151C18] mb-1.5">
                    <span className="text-[#8C560D] mr-2 tabular-nums">
                      {standard.index}
                    </span>
                    {standard.title}
                  </h3>
                  <p className="text-sm text-[#535852] leading-relaxed">
                    {standard.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
