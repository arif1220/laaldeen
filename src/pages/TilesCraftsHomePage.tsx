import { useState, useMemo } from 'react';
import {
  ArrowUpRight,
  Search,
  Play,
  X,
  CheckCircle2,
  Ruler,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { DEFAULT_IMAGES, type ShowcaseMediaItem } from '../data/siteContentSchema';
import { filterTiles, filterMediaItems } from '../utils/tileCalculator';
import { SafeImage } from '../components/SafeImage';
import {
  Reveal3D,
  Tilt3DCard,
  ArchitecturalHero3DShowcase,
} from '../components/Motion3D';

interface TilesCraftsHomePageProps {
  onNavigate: (path: string) => void;
}

const TILE_HOME_CATEGORIES = [
  'All',
  'Interior Floors',
  'Bathrooms',
  'Feature Walls',
  'Outdoor',
] as const;

const MEDIA_CATEGORIES = [
  'All Media',
  'On-Site Videos',
  'Laser & Substrate Audit',
  'Precision Cutting & Slope',
  'Luxury Bath & Feature Walls',
] as const;

export function TilesCraftsHomePage({ onNavigate }: TilesCraftsHomePageProps) {
  const { content } = useSiteContent();
  const { tilesHome, tilesServices, cities, tileCollection, showcaseMedia } = content;

  const [tileCategory, setTileCategory] = useState<string>('All');
  const [tileSearch, setTileSearch] = useState<string>('');
  const [showAllTiles, setShowAllTiles] = useState<boolean>(false);

  const [mediaCategory, setMediaCategory] = useState<string>('All Media');
  const [activeMediaModal, setActiveMediaModal] = useState<ShowcaseMediaItem | null>(null);

  const handleLink = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  const pakistanServices = useMemo(
    () => tilesServices.filter((s) => s.featuredInPakistanGrid),
    [tilesServices]
  );

  const leadPakistanService = pakistanServices[0] ?? null;
  const secondaryPakistanServices = pakistanServices.slice(1);

  const leadService = tilesServices[0] ?? null;
  const galleryServices = tilesServices.slice(1);

  const filteredTiles = useMemo(
    () => filterTiles(tileCollection, tileCategory, tileSearch),
    [tileCollection, tileCategory, tileSearch]
  );

  const visibleTiles = showAllTiles ? filteredTiles : filteredTiles.slice(0, 6);
  const remainingTilesCount = Math.max(0, filteredTiles.length - visibleTiles.length);

  const filteredMedia = useMemo(
    () => filterMediaItems(showcaseMedia, mediaCategory),
    [showcaseMedia, mediaCategory]
  );

  return (
    <div className="bg-[#FCFBF9] text-[#271316]">
      {/* 1. Full-Bleed Architectural Hero with Interactive 3D Canvas & Framed Slab Showcase */}
      <section className="relative min-h-[660px] lg:min-h-[750px] flex items-center overflow-hidden bg-[#1D0509]">
        <SafeImage
          src={tilesHome.heroImage || DEFAULT_IMAGES.heroInterior}
          alt={tilesHome.heroTitle}
          loading="eager"
          className="absolute inset-0 z-0 w-full h-full object-cover object-center animate-hero-depth opacity-50"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1] bg-gradient-to-r from-[#1A0508]/90 via-[#2E070D]/68 to-[#1A0508]/35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-full lg:w-[62%] z-[7] bg-gradient-to-r from-[#180408]/88 via-[#180408]/62 to-transparent pointer-events-none"
        />

        <div className="relative z-10 w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7">
            <Reveal3D>
              <div className="flex items-center gap-3 mb-5">
                <span className="w-8 h-px bg-[#C8A878]" aria-hidden="true" />
                <p className="text-[11px] uppercase tracking-[0.24em] text-[#E6CFA8] font-medium">
                  {tilesHome.heroEyebrow}
                </p>
              </div>
              <h1 className="font-serif text-[38px] sm:text-[54px] lg:text-[64px] leading-[1.04] text-white font-normal tracking-[-0.015em]">
                {tilesHome.heroTitle}
              </h1>
              <p className="mt-5 text-[15px] sm:text-[17px] text-white/85 leading-relaxed max-w-xl">
                {tilesHome.heroSubtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="/tiles-crafts/book-survey"
                  onClick={(e) => handleLink(e, '/tiles-crafts/book-survey')}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#771926] hover:bg-[#8E202F] hover:-translate-y-0.5 text-white text-[13px] font-medium whitespace-nowrap shrink-0 transition-all shadow-[0_16px_34px_-10px_rgba(0,0,0,0.65)] border border-[#C8A878]/40"
                >
                  <span>{tilesHome.primaryCtaLabel}</span>
                  <ArrowUpRight className="w-4 h-4 text-[#E6CFA8]" aria-hidden="true" />
                </a>
                <a
                  href="/tiles-crafts/projects"
                  onClick={(e) => handleLink(e, '/tiles-crafts/projects')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-white/35 hover:border-[#C8A878] hover:bg-white/10 hover:-translate-y-0.5 text-white text-[13px] font-medium whitespace-nowrap shrink-0 transition-all"
                >
                  <span>{tilesHome.secondaryCtaLabel}</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>

              {/* Architectural specification datum strip */}
              <div className="mt-10 pt-6 border-t border-[#C8A878]/25 grid grid-cols-3 gap-4 sm:gap-8 max-w-xl">
                <div>
                  <div className="font-serif text-xl sm:text-2xl text-white tabular-nums">
                    &le; 0.5 mm
                  </div>
                  <div className="text-[11px] text-white/70 mt-0.5">
                    Laser plane tolerance
                  </div>
                </div>
                <div>
                  <div className="font-serif text-xl sm:text-2xl text-white tabular-nums">
                    3200 &times; 1600
                  </div>
                  <div className="text-[11px] text-white/70 mt-0.5">
                    Large-format slab scale
                  </div>
                </div>
                <div>
                  <div className="font-serif text-xl sm:text-2xl text-white tabular-nums">
                    {cities.length > 0 ? cities.length : 4} Cities
                  </div>
                  <div className="text-[11px] text-white/70 mt-0.5">
                    Dedicated field teams
                  </div>
                </div>
              </div>
            </Reveal3D>
          </div>

          <div className="hidden lg:block lg:col-span-5">
            <ArchitecturalHero3DShowcase
              primaryImage={tilesHome.heroImage || DEFAULT_IMAGES.heroInterior}
              secondaryImage={tilesHome.bannerImage || DEFAULT_IMAGES.bookmatchedWall}
              primaryAlt={tilesHome.heroTitle}
              secondaryAlt={tilesHome.bannerTitle}
              eyebrow="TILES CRAFTS · PRECISION SURFACES"
              captionTitle="Monolithic &amp; Bookmatched Slabs"
              captionSubtitle="Laser-levelled porcelain &amp; architectural stone across Pakistan"
            />
          </div>
        </div>
      </section>

      {/* 2. Capabilities Datum Strip */}
      <section className="border-b border-[#271316]/12 bg-[#FCFBF9]/95 shadow-[0_14px_34px_-24px_rgba(39,19,22,0.3)] relative z-10">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-1 sm:grid-cols-3 gap-5 text-xs sm:text-[13px] font-medium text-[#271316]">
          <Reveal3D delayMs={40} className="flex items-center gap-3">
            <span className="font-serif text-base text-[#8B6B43] tabular-nums">01</span>
            <ShieldCheck className="w-4 h-4 text-[#771926] shrink-0" aria-hidden="true" />
            <span>{tilesHome.capabilities[0] ?? 'Professional Tile Installation'}</span>
          </Reveal3D>
          <Reveal3D delayMs={110} className="flex items-center gap-3 sm:justify-center">
            <span className="font-serif text-base text-[#8B6B43] tabular-nums">02</span>
            <Layers className="w-4 h-4 text-[#771926] shrink-0" aria-hidden="true" />
            <span>{tilesHome.capabilities[1] ?? 'Large Format Porcelain Slabs'}</span>
          </Reveal3D>
          <Reveal3D delayMs={180} className="flex items-center gap-3 sm:justify-end">
            <span className="font-serif text-base text-[#8B6B43] tabular-nums">03</span>
            <Ruler className="w-4 h-4 text-[#771926] shrink-0" aria-hidden="true" />
            <span>{tilesHome.capabilities[2] ?? 'Precision Laser Levelling'}</span>
          </Reveal3D>
        </div>
      </section>

      {/* 3. Asymmetric Architectural Bento Grid — Core Disciplines + Regional Monolith */}
      <section className="relative z-10 py-16 lg:py-24 max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-8">
            <Reveal3D className="inline-block bg-[#FCFBF9]/92 pr-6 py-1 rounded-[2px]">
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-mono text-[#8B6B43] tabular-nums">01</span>
                <span className="w-6 h-px bg-[#C8A878]" aria-hidden="true" />
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#771926] font-medium">
                  {tilesHome.servicesSectionEyebrow}
                </p>
              </div>
              <h2 className="font-serif text-3xl sm:text-[42px] leading-[1.1] text-[#271316] font-normal mt-2.5 mb-7">
                {tilesHome.servicesSectionTitle}
              </h2>
            </Reveal3D>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 perspective-1200">
              {leadPakistanService && (
                <Reveal3D delayMs={40} className="sm:col-span-2">
                  <Tilt3DCard maxTiltDeg={4} liftPx={6}>
                    <a
                      href={`/tiles-crafts/services/${leadPakistanService.slug}`}
                      onClick={(e) =>
                        handleLink(e, `/tiles-crafts/services/${leadPakistanService.slug}`)
                      }
                      className="group bg-white border border-[#271316]/12 hover:border-[#C8A878] grid grid-cols-1 sm:grid-cols-12 overflow-hidden transition-colors shadow-[0_18px_40px_-22px_rgba(39,19,22,0.2)]"
                    >
                      <div className="sm:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.18em] text-[#8B6B43] font-medium mb-3">
                            <span>Signature Discipline · {leadPakistanService.index}</span>
                            <ArrowUpRight
                              className="w-4 h-4 text-[#771926] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              aria-hidden="true"
                            />
                          </div>
                          <h3 className="font-serif text-2xl sm:text-[28px] leading-snug text-[#271316] group-hover:text-[#771926] transition-colors font-normal">
                            {leadPakistanService.title}
                          </h3>
                          <p className="mt-3 text-[13px] text-[#66585A] leading-relaxed">
                            {leadPakistanService.shortDesc}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 mt-6 text-xs font-medium text-[#771926]">
                          <span>Explore Specification</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                      </div>
                      <div className="sm:col-span-5 aspect-[16/10] sm:aspect-auto min-h-[190px] bg-[#ECE6DF] overflow-hidden">
                        <SafeImage
                          src={leadPakistanService.image}
                          alt={leadPakistanService.title}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                        />
                      </div>
                    </a>
                  </Tilt3DCard>
                </Reveal3D>
              )}

              {secondaryPakistanServices.map((svc, idx) => (
                <Reveal3D key={svc.slug} delayMs={(idx + 1) * 60}>
                  <Tilt3DCard maxTiltDeg={5} liftPx={6} className="h-full">
                    <a
                      href={`/tiles-crafts/services/${svc.slug}`}
                      onClick={(e) => handleLink(e, `/tiles-crafts/services/${svc.slug}`)}
                      className="group bg-white border border-[#271316]/12 hover:border-[#C8A878] p-6 flex flex-col justify-between min-h-[178px] h-full transition-colors shadow-[0_12px_30px_-20px_rgba(39,19,22,0.18)]"
                    >
                      <div>
                        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-[#8B6B43] font-medium mb-2">
                          <span className="tabular-nums">Discipline · {svc.index}</span>
                          <ArrowUpRight
                            className="w-4 h-4 text-[#771926] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </div>
                        <h3 className="font-serif text-[22px] leading-snug text-[#271316] group-hover:text-[#771926] transition-colors font-normal">
                          {svc.title}
                        </h3>
                        <p className="mt-2.5 text-[13px] text-[#66585A] leading-relaxed">
                          {svc.shortDesc}
                        </p>
                      </div>
                    </a>
                  </Tilt3DCard>
                </Reveal3D>
              ))}
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-3 lg:mt-16 perspective-1200">
            <Reveal3D delayMs={100}>
              <Tilt3DCard maxTiltDeg={4} liftPx={5}>
                <div className="bg-[#490C15] text-white p-7 shadow-[0_28px_56px_-18px_rgba(58,10,17,0.52)] border border-[#C8A878]/35 relative">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#E6CFA8] font-medium mb-2">
                    Regional Deployment
                  </p>
                  <h3 className="font-serif text-2xl font-normal mb-5">
                    Tile fixing by city
                  </h3>
                  <div className="divide-y divide-[#C8A878]/20">
                    {cities.map((city) => (
                      <a
                        key={city.slug}
                        href={`/tiles-crafts/tile-fixing/${city.slug}`}
                        onClick={(e) => handleLink(e, `/tiles-crafts/tile-fixing/${city.slug}`)}
                        className="flex items-center justify-between py-3.5 text-[13px] text-white/90 hover:text-white group"
                      >
                        <span>Tile fixing in {city.city}</span>
                        <ArrowUpRight
                          className="w-3.5 h-3.5 text-[#E6CFA8] group-hover:translate-x-0.5 transition-transform"
                          aria-hidden="true"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              </Tilt3DCard>
            </Reveal3D>

            <Reveal3D delayMs={150}>
              <a
                href="/tiles-crafts/tile-calculator"
                onClick={(e) => handleLink(e, '/tiles-crafts/tile-calculator')}
                className="flex items-center justify-between bg-white border border-[#271316]/12 hover:border-[#C8A878] px-5 py-4 text-[13px] font-medium text-[#271316] transition-all hover:-translate-y-0.5 shadow-sm"
              >
                <span className="flex items-center gap-2.5">
                  <span className="text-[10px] font-mono text-[#8B6B43]">T-01</span>
                  <span>Tile Calculator</span>
                </span>
                <ArrowUpRight className="w-4 h-4 text-[#771926]" aria-hidden="true" />
              </a>
            </Reveal3D>

            <Reveal3D delayMs={200}>
              <a
                href="/tiles-crafts/tile-fixing-rates"
                onClick={(e) => handleLink(e, '/tiles-crafts/tile-fixing-rates')}
                className="flex items-center justify-between bg-white border border-[#271316]/12 hover:border-[#C8A878] px-5 py-4 text-[13px] font-medium text-[#271316] transition-all hover:-translate-y-0.5 shadow-sm"
              >
                <span className="flex items-center gap-2.5">
                  <span className="text-[10px] font-mono text-[#8B6B43]">T-02</span>
                  <span>Tile Fixing Rates in Pakistan</span>
                </span>
                <ArrowUpRight className="w-4 h-4 text-[#771926]" aria-hidden="true" />
              </a>
            </Reveal3D>

            <Reveal3D delayMs={250}>
              <a
                href="/tiles-crafts/for-professionals"
                onClick={(e) => handleLink(e, '/tiles-crafts/for-professionals')}
                className="flex items-center justify-between bg-white border border-[#271316]/12 hover:border-[#C8A878] px-5 py-4 text-[13px] font-medium text-[#271316] transition-all hover:-translate-y-0.5 shadow-sm"
              >
                <span className="flex items-center gap-2.5">
                  <span className="text-[10px] font-mono text-[#8B6B43]">T-03</span>
                  <span>Architects &amp; Developers</span>
                </span>
                <ArrowUpRight className="w-4 h-4 text-[#771926]" aria-hidden="true" />
              </a>
            </Reveal3D>
          </aside>
        </div>
      </section>

      {/* 4. Crafted with Intention — Architectural Exhibition Spread */}
      <section className="relative z-10 py-16 lg:py-24 border-t border-[#271316]/12 bg-[#FCFBF9]/86 max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal3D className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-mono text-[#8B6B43] tabular-nums">02</span>
              <span className="w-6 h-px bg-[#C8A878]" aria-hidden="true" />
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#771926] font-medium">
                Crafted with intention
              </p>
            </div>
            <h2 className="font-serif text-3xl sm:text-[44px] leading-[1.08] text-[#271316] font-normal mt-2.5">
              Beautiful materials. Exceptional installation.
            </h2>
          </div>
          <a
            href="/tiles-crafts/services"
            onClick={(e) => handleLink(e, '/tiles-crafts/services')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#771926] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            <span>All Services</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </Reveal3D>

        {leadService && (
          <Reveal3D className="mb-10 perspective-1200">
            <Tilt3DCard maxTiltDeg={4} liftPx={6} className="bg-white border border-[#271316]/12 shadow-[0_20px_48px_-22px_rgba(39,19,22,0.2)]">
              <a
                href={`/tiles-crafts/services/${leadService.slug}`}
                onClick={(e) => handleLink(e, `/tiles-crafts/services/${leadService.slug}`)}
                className="group grid grid-cols-1 lg:grid-cols-12 items-stretch"
              >
                <div className="lg:col-span-7 aspect-[16/10] w-full overflow-hidden bg-[#ECE6DF]">
                  <SafeImage
                    src={leadService.image}
                    alt={leadService.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-between">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#8B6B43] font-medium">
                      Featured Installation · {leadService.index}
                    </p>
                    <h3 className="font-serif text-3xl leading-snug text-[#271316] group-hover:text-[#771926] transition-colors font-normal mt-2">
                      {leadService.title}
                    </h3>
                    <p className="mt-3 text-sm text-[#66585A] leading-relaxed">
                      {leadService.shortDesc}
                    </p>
                  </div>
                  <div className="mt-6 pt-5 border-t border-[#271316]/10 flex items-center justify-between text-xs font-medium text-[#771926]">
                    <span>Learn More</span>
                    <ArrowUpRight
                      className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </a>
            </Tilt3DCard>
          </Reveal3D>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 perspective-1200">
          {galleryServices.map((svc, idx) => (
            <Reveal3D key={svc.slug} delayMs={(idx % 3) * 70}>
              <Tilt3DCard maxTiltDeg={5} liftPx={6} className="bg-white border border-[#271316]/10 hover:border-[#C8A878] h-full shadow-[0_14px_34px_-20px_rgba(39,19,22,0.16)]">
                <article className="group h-full flex flex-col justify-between">
                  <a
                    href={`/tiles-crafts/services/${svc.slug}`}
                    onClick={(e) => handleLink(e, `/tiles-crafts/services/${svc.slug}`)}
                    className="flex flex-col h-full justify-between"
                  >
                    <div>
                      <div className="aspect-[4/3] w-full overflow-hidden bg-[#ECE6DF]">
                        <SafeImage
                          src={svc.image}
                          alt={svc.title}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                        />
                      </div>
                      <div className="p-5 pb-0">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-[10px] uppercase tracking-[0.16em] text-[#8B6B43] font-medium">
                              Architectural installation · {svc.index}
                            </p>
                            <h3 className="font-serif text-[23px] leading-snug text-[#271316] group-hover:text-[#771926] transition-colors font-normal mt-1">
                              {svc.title}
                            </h3>
                          </div>
                          <ArrowUpRight
                            className="w-4 h-4 text-[#271316]/65 group-hover:text-[#771926] shrink-0 mt-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </div>
                        <p className="mt-2.5 text-[13px] text-[#66585A] leading-relaxed">
                          {svc.shortDesc}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 p-5 pt-4 text-xs font-medium text-[#771926]">
                      <span>Learn More</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </a>
                </article>
              </Tilt3DCard>
            </Reveal3D>
          ))}
        </div>
      </section>

      {/* 5. Mid-Page Architectural Feature Banner */}
      <section className="relative min-h-[460px] flex items-center overflow-hidden bg-[#1D060A]">
        <SafeImage
          src={tilesHome.bannerImage || DEFAULT_IMAGES.bookmatchedWall}
          alt={tilesHome.bannerTitle}
          className="absolute inset-0 z-0 w-full h-full object-cover animate-hero-depth opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1] bg-gradient-to-r from-[#1A0508]/90 via-[#2E070D]/68 to-[#1A0508]/38"
        />
        <div className="relative z-10 max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
          <Reveal3D className="max-w-xl bg-[#1D060A]/75 border border-[#C8A878]/35 p-8 sm:p-10 shadow-2xl">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#E6CFA8] font-medium">
              {tilesHome.bannerEyebrow}
            </p>
            <h2 className="font-serif text-3xl sm:text-[42px] leading-[1.1] text-white font-normal mt-3">
              {tilesHome.bannerTitle}
            </h2>
            <p className="mt-4 text-sm sm:text-[15px] text-white/85 leading-relaxed">
              {tilesHome.bannerDescription}
            </p>
            <a
              href="/tiles-crafts/services/large-format-slabs"
              onClick={(e) => handleLink(e, '/tiles-crafts/services/large-format-slabs')}
              className="inline-flex items-center gap-2 mt-7 px-6 py-3 rounded-full bg-[#771926] hover:bg-[#8E202F] hover:-translate-y-0.5 text-white text-xs font-medium transition-all shadow-lg border border-[#C8A878]/40"
            >
              <span>{tilesHome.bannerCtaLabel}</span>
              <ArrowUpRight className="w-4 h-4 text-[#E6CFA8]" aria-hidden="true" />
            </a>
          </Reveal3D>
        </div>
      </section>

      {/* 6. Our Portfolio */}
      <section className="relative z-10 py-16 lg:py-24 max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal3D className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-mono text-[#8B6B43] tabular-nums">03</span>
              <span className="w-6 h-px bg-[#C8A878]" aria-hidden="true" />
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#771926] font-medium">
                {tilesHome.portfolioEyebrow}
              </p>
            </div>
            <h2 className="font-serif text-3xl sm:text-[40px] leading-[1.12] text-[#271316] font-normal mt-2.5">
              {tilesHome.portfolioTitle}
            </h2>
          </div>
          <a
            href="/tiles-crafts/projects"
            onClick={(e) => handleLink(e, '/tiles-crafts/projects')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#771926] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            <span>View Projects</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </Reveal3D>

        {tilesHome.portfolioProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 perspective-1200">
            {tilesHome.portfolioProjects.slice(0, 6).map((project, idx) => (
              <Reveal3D key={project.id} delayMs={(idx % 3) * 70}>
                <Tilt3DCard maxTiltDeg={5} liftPx={6} className="h-full">
                  <article className="bg-white border border-[#271316]/12 hover:border-[#C8A878] overflow-hidden flex flex-col justify-between h-full shadow-[0_14px_34px_-20px_rgba(39,19,22,0.18)]">
                    <div>
                      <div className="aspect-[4/3] w-full overflow-hidden bg-[#ECE6DF]">
                        <SafeImage
                          src={project.image}
                          alt={project.title}
                          className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.05]"
                        />
                      </div>
                      <div className="p-5">
                        <p className="text-[10px] uppercase tracking-[0.14em] text-[#8B6B43] font-medium">
                          {project.category}
                          {project.location ? ` · ${project.location}` : ''}
                          {project.year ? ` · ${project.year}` : ''}
                        </p>
                        <h3 className="font-serif text-2xl text-[#271316] font-normal mt-1">
                          {project.title}
                        </h3>
                        {project.summary && (
                          <p className="mt-2 text-xs text-[#66585A] leading-relaxed">
                            {project.summary}
                          </p>
                        )}
                      </div>
                    </div>
                  </article>
                </Tilt3DCard>
              </Reveal3D>
            ))}
          </div>
        ) : (
          <Reveal3D>
            <div className="bg-white border border-[#C8A878]/45 p-10 sm:p-14 text-center shadow-[0_16px_38px_-22px_rgba(39,19,22,0.18)]">
              <h3 className="font-serif text-2xl sm:text-3xl text-[#271316] font-normal">
                {tilesHome.portfolioEmptyTitle}
              </h3>
              <p className="mt-2 text-sm text-[#66585A]">
                {tilesHome.portfolioEmptySubtitle}
              </p>
              <a
                href="/tiles-crafts/contact"
                onClick={(e) => handleLink(e, '/tiles-crafts/contact')}
                className="inline-flex items-center gap-1.5 mt-6 px-6 py-2.5 rounded-full border border-[#771926] text-[#771926] hover:bg-[#771926] hover:text-white hover:-translate-y-0.5 text-xs font-medium transition-all"
              >
                <span>Discuss your project</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </Reveal3D>
        )}
      </section>

      {/* 7. Curated Surfaces — Tiles Organised by Space */}
      <section className="relative z-10 py-16 lg:py-24 border-t border-[#271316]/12 bg-[#FCFBF9]/86 max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <span className="text-[11px] font-mono text-[#8B6B43] tabular-nums">04</span>
          <span className="w-6 h-px bg-[#C8A878]" aria-hidden="true" />
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#771926] font-medium">
            Curated surfaces
          </p>
        </div>
        <h2 className="font-serif text-3xl sm:text-[40px] leading-[1.12] text-[#271316] font-normal mt-2.5 max-w-2xl">
          Tiles Organised by Space: Floors, Bathrooms &amp; Accent Walls
        </h2>

        <div className="mt-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Tile categories">
            {TILE_HOME_CATEGORIES.map((cat) => {
              const active = tileCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setTileCategory(cat);
                    setShowAllTiles(false);
                  }}
                  className={`px-4 py-2 text-xs font-medium rounded-[2px] whitespace-nowrap shrink-0 transition-colors border ${
                    active
                      ? 'bg-[#681420] text-white border-[#681420]'
                      : 'bg-white text-[#271316] border-[#271316]/12 hover:border-[#C8A878]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search
              className="w-4 h-4 text-[#66585A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search surfaces"
              placeholder="Search surfaces"
              value={tileSearch}
              onChange={(e) => setTileSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-xs bg-white border border-[#271316]/15 focus:border-[#681420] focus:outline-none"
            />
          </div>
        </div>

        {visibleTiles.length === 0 ? (
          <div className="mt-10 bg-white border border-[#271316]/10 p-10 text-center">
            <p className="text-sm text-[#66585A]">
              No matching surfaces found{tileSearch ? ` for "${tileSearch}"` : ''}.
            </p>
            <button
              type="button"
              onClick={() => {
                setTileCategory('All');
                setTileSearch('');
              }}
              className="mt-4 px-5 py-2 rounded-full border border-[#681420] text-[#681420] text-xs font-medium"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 perspective-1200">
            {visibleTiles.map((tile, idx) => (
              <Reveal3D key={tile.slug} delayMs={(idx % 3) * 60}>
                <Tilt3DCard maxTiltDeg={5} liftPx={6} className="bg-white border border-[#271316]/10 hover:border-[#C8A878] h-full shadow-[0_14px_34px_-20px_rgba(39,19,22,0.16)]">
                  <article className="group h-full flex flex-col justify-between">
                    <a
                      href={`/tiles-crafts/tiles/${tile.slug}`}
                      onClick={(e) => handleLink(e, `/tiles-crafts/tiles/${tile.slug}`)}
                      className="flex flex-col h-full justify-between"
                    >
                      <div>
                        <div className="aspect-[4/3] w-full overflow-hidden bg-[#ECE6DF]">
                          <SafeImage
                            src={tile.image}
                            alt={tile.title}
                            fallbackGradient={tile.swatchGradient}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                          />
                        </div>
                        <div className="p-5 pb-0">
                          <p className="text-[10px] uppercase tracking-[0.16em] text-[#8B6B43] font-medium">
                            {tile.category}
                          </p>
                          <h3 className="font-serif text-[22px] leading-snug text-[#271316] group-hover:text-[#771926] transition-colors font-normal mt-0.5">
                            {tile.title}
                          </h3>
                          <p className="mt-1.5 text-[13px] text-[#66585A] leading-relaxed">
                            {tile.description}
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 p-5 pt-4 text-xs font-medium text-[#771926]">
                        <span>View Material</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </a>
                  </article>
                </Tilt3DCard>
              </Reveal3D>
            ))}
          </div>
        )}

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          {remainingTilesCount > 0 && (
            <button
              type="button"
              onClick={() => setShowAllTiles(true)}
              className="px-6 py-2.5 rounded-full border border-[#271316]/25 hover:border-[#681420] bg-white text-xs font-medium text-[#271316] transition-colors"
            >
              Load More ({remainingTilesCount} remaining)
            </button>
          )}
          <a
            href="/tiles-crafts/tiles"
            onClick={(e) => handleLink(e, '/tiles-crafts/tiles')}
            className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-[#681420] hover:bg-[#7A1A27] text-white text-xs font-medium transition-colors"
          >
            <span>Explore All Tiles &amp; Slabs</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* 8. On-Site Video Showcase */}
      <section className="relative z-10 py-16 lg:py-24 border-t border-[#271316]/12 bg-[#FCFBF9]/86 max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <span className="text-[11px] font-mono text-[#8B6B43] tabular-nums">05</span>
          <span className="w-6 h-px bg-[#C8A878]" aria-hidden="true" />
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#771926] font-medium">
            The work behind the finish
          </p>
        </div>
        <h2 className="font-serif text-3xl sm:text-[40px] leading-[1.12] text-[#271316] font-normal mt-2.5">
          On-Site Video Showcase
        </h2>

        <div
          className="mt-7 flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="On-site media categories"
        >
          {MEDIA_CATEGORIES.map((cat) => {
            const active = mediaCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMediaCategory(cat)}
                className={`px-4 py-2 text-xs font-medium rounded-[2px] border whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#681420] text-white border-[#681420]'
                    : 'bg-white text-[#271316] border-[#271316]/12 hover:border-[#C8A878]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 perspective-1200">
          {filteredMedia.map((item, idx) => (
            <Reveal3D key={item.id} delayMs={(idx % 3) * 65}>
              <Tilt3DCard maxTiltDeg={5} liftPx={6} className="h-full">
                <article className="bg-white border border-[#271316]/12 hover:border-[#C8A878] p-5 flex flex-col justify-between h-full shadow-[0_14px_34px_-20px_rgba(39,19,22,0.16)]">
                  <div>
                    {item.isVideo ? (
                      <div className="aspect-[4/3] w-full bg-[#1E090D] relative overflow-hidden flex flex-col items-center justify-center p-6 text-center text-white">
                        <SafeImage
                          src={item.image || DEFAULT_IMAGES.laserInstall}
                          alt={item.title}
                          className="absolute inset-0 w-full h-full object-cover opacity-45"
                        />
                        <button
                          type="button"
                          onClick={() => setActiveMediaModal(item)}
                          aria-label={`Play ${item.title}`}
                          className="relative z-10 w-14 h-14 rounded-full bg-[#771926] hover:bg-[#8E202F] border border-[#C8A878]/55 flex items-center justify-center transition-transform hover:scale-110 shadow-lg"
                        >
                          <Play className="w-5 h-5 fill-white text-white ml-0.5" aria-hidden="true" />
                        </button>
                        <span className="relative z-10 mt-3 text-[11px] uppercase tracking-[0.16em] text-white/90">
                          {item.title}
                        </span>
                      </div>
                    ) : (
                      <div className="aspect-[4/3] w-full overflow-hidden bg-[#ECE6DF]">
                        <SafeImage
                          src={item.image || DEFAULT_IMAGES.laserInstall}
                          alt={item.title}
                          className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.05]"
                        />
                      </div>
                    )}

                    <p className="mt-4 text-[10px] uppercase tracking-[0.14em] text-[#8B6B43] font-medium">
                      {item.category}
                    </p>
                    <h3 className="font-serif text-[21px] leading-snug text-[#271316] font-normal mt-1">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[12px] text-[#66585A] leading-relaxed">
                      {item.summary}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveMediaModal(item)}
                    className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-[#771926] hover:underline underline-offset-4 self-start"
                  >
                    <span>{item.actionLabel}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </article>
              </Tilt3DCard>
            </Reveal3D>
          ))}
        </div>
      </section>

      {/* 9. VIP Pre-Footer CTA Band */}
      <section className="relative z-10 bg-[#EDEBE6] border-t border-[#C8A878]/35">
        <Reveal3D className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#8B6B43] font-medium mb-2">
              Schedule Architectural Survey
            </p>
            <h2 className="font-serif text-3xl sm:text-[42px] leading-tight text-[#271316] font-normal">
              {tilesHome.preFooterHeadline}
            </h2>
          </div>
          <a
            href="/tiles-crafts/book-survey"
            onClick={(e) => handleLink(e, '/tiles-crafts/book-survey')}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#681420] hover:bg-[#7A1A27] hover:-translate-y-0.5 text-white text-xs font-medium whitespace-nowrap shrink-0 transition-all shadow-md border border-[#C8A878]/35 self-start sm:self-auto"
          >
            <span>{tilesHome.preFooterButtonLabel}</span>
            <ArrowUpRight className="w-4 h-4 text-[#E6CFA8]" aria-hidden="true" />
          </a>
        </Reveal3D>
      </section>

      {/* Media & Technical Inspection Modal (No backdrop-blur over WebGL) */}
      {activeMediaModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="media-modal-title"
          className="fixed inset-0 z-50 bg-[#160408]/82 flex items-center justify-center p-4"
          onClick={() => setActiveMediaModal(null)}
        >
          <div
            className="bg-white max-w-2xl w-full border border-[#C8A878]/45 overflow-hidden shadow-2xl animate-modal-3d"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#271316]/10">
              <div>
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#771926] font-medium">
                  {activeMediaModal.category}
                </p>
                <h3
                  id="media-modal-title"
                  className="font-serif text-2xl text-[#271316] font-normal"
                >
                  {activeMediaModal.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveMediaModal(null)}
                aria-label="Close inspection dialog"
                className="w-9 h-9 inline-flex items-center justify-center border border-[#271316]/15 text-[#271316] hover:bg-[#FCFBF9]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="aspect-video w-full bg-[#1E090D] relative">
              <SafeImage
                src={activeMediaModal.image || DEFAULT_IMAGES.laserInstall}
                alt={activeMediaModal.title}
                className="w-full h-full object-cover"
              />
              {activeMediaModal.isVideo && (
                <div className="absolute inset-0 bg-black/45 flex flex-col items-center justify-center text-white p-6 text-center">
                  <p className="font-serif text-2xl">{activeMediaModal.title}</p>
                  <p className="text-xs text-white/80 mt-2 max-w-md">
                    {activeMediaModal.summary}
                  </p>
                </div>
              )}
            </div>

            <div className="p-6 space-y-4">
              <p className="text-sm text-[#66585A]">{activeMediaModal.summary}</p>
              <ul className="space-y-2">
                {activeMediaModal.technicalNotes.map((note) => (
                  <li key={note} className="flex items-start gap-2.5 text-xs text-[#271316]">
                    <CheckCircle2 className="w-4 h-4 text-[#771926] shrink-0 mt-0.5" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-3 flex justify-end gap-3">
                <a
                  href="/tiles-crafts/book-survey"
                  onClick={(e) => {
                    setActiveMediaModal(null);
                    handleLink(e, '/tiles-crafts/book-survey');
                  }}
                  className="px-5 py-2.5 rounded-full bg-[#681420] text-white text-xs font-medium"
                >
                  {tilesHome.primaryCtaLabel}
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
