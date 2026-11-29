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
      {/* 1. Full-Bleed Architectural Hero */}
      <section className="relative min-h-[600px] lg:min-h-[680px] flex items-center overflow-hidden bg-[#2A090E]">
        <SafeImage
          src={tilesHome.heroImage || DEFAULT_IMAGES.heroInterior}
          alt={tilesHome.heroTitle}
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#28070C]/88 via-[#3B0A11]/65 to-[#28070C]/35"
        />

        <div className="relative z-10 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-3xl">
            <p className="text-[11px] uppercase tracking-[0.2em] text-white/80 font-medium mb-4">
              {tilesHome.heroEyebrow}
            </p>
            <h1 className="font-serif text-[38px] sm:text-[54px] lg:text-[60px] leading-[1.06] text-white font-normal tracking-[-0.01em]">
              {tilesHome.heroTitle}
            </h1>
            <p className="mt-5 text-[15px] sm:text-base text-white/85 leading-relaxed max-w-lg">
              {tilesHome.heroSubtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="/tiles-crafts/book-survey"
                onClick={(e) => handleLink(e, '/tiles-crafts/book-survey')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#771926] hover:bg-[#8E202F] text-white text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors"
              >
                <span>{tilesHome.primaryCtaLabel}</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href="/tiles-crafts/projects"
                onClick={(e) => handleLink(e, '/tiles-crafts/projects')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-white/40 hover:border-white hover:bg-white/10 text-white text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors"
              >
                <span>{tilesHome.secondaryCtaLabel}</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Capabilities Strip */}
      <section className="border-b border-[#271316]/10 bg-[#FCFBF9]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-[13px] font-medium text-[#271316]">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#771926] shrink-0" aria-hidden="true" />
            <span>{tilesHome.capabilities[0] ?? 'Professional Tile Installation'}</span>
          </div>
          <div className="flex items-center gap-2.5 sm:justify-center">
            <Layers className="w-4 h-4 text-[#771926] shrink-0" aria-hidden="true" />
            <span>{tilesHome.capabilities[1] ?? 'Large Format Porcelain Slabs'}</span>
          </div>
          <div className="flex items-center gap-2.5 sm:justify-end">
            <Ruler className="w-4 h-4 text-[#771926] shrink-0" aria-hidden="true" />
            <span>{tilesHome.capabilities[2] ?? 'Precision Laser Levelling'}</span>
          </div>
        </div>
      </section>

      {/* 3. Tile Fixing Services in Pakistan + City Sidebar */}
      <section className="py-16 lg:py-24 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-8">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
              {tilesHome.servicesSectionEyebrow}
            </p>
            <h2 className="font-serif text-3xl sm:text-[40px] leading-[1.12] text-[#271316] font-normal mt-2 mb-8">
              {tilesHome.servicesSectionTitle}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {pakistanServices.map((svc) => (
                <a
                  key={svc.slug}
                  href={`/tiles-crafts/services/${svc.slug}`}
                  onClick={(e) => handleLink(e, `/tiles-crafts/services/${svc.slug}`)}
                  className="group bg-white border border-[#271316]/12 hover:border-[#771926]/50 p-6 flex flex-col justify-between min-h-[172px] transition-colors"
                >
                  <div>
                    <h3 className="font-serif text-[21px] leading-snug text-[#271316] group-hover:text-[#771926] transition-colors font-normal">
                      {svc.title}
                    </h3>
                    <p className="mt-2.5 text-[13px] text-[#66585A] leading-relaxed">
                      {svc.shortDesc}
                    </p>
                  </div>
                  <div className="mt-5">
                    <ArrowUpRight
                      className="w-4 h-4 text-[#771926] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </a>
              ))}
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-3 lg:mt-16">
            <div className="bg-[#681420] text-white p-7">
              <h3 className="font-serif text-2xl font-normal mb-5">
                Tile fixing by city
              </h3>
              <div className="divide-y divide-white/15">
                {cities.map((city) => (
                  <a
                    key={city.slug}
                    href={`/tiles-crafts/tile-fixing/${city.slug}`}
                    onClick={(e) => handleLink(e, `/tiles-crafts/tile-fixing/${city.slug}`)}
                    className="flex items-center justify-between py-3.5 text-[13px] text-white/90 hover:text-white group"
                  >
                    <span>Tile fixing in {city.city}</span>
                    <ArrowUpRight
                      className="w-3.5 h-3.5 text-white/75 group-hover:translate-x-0.5 transition-transform"
                      aria-hidden="true"
                    />
                  </a>
                ))}
              </div>
            </div>

            <a
              href="/tiles-crafts/tile-calculator"
              onClick={(e) => handleLink(e, '/tiles-crafts/tile-calculator')}
              className="flex items-center justify-between bg-white border border-[#271316]/12 hover:border-[#771926]/50 px-5 py-4 text-[13px] font-medium text-[#271316] transition-colors"
            >
              <span>Tile Calculator</span>
              <ArrowUpRight className="w-4 h-4 text-[#271316]/70" aria-hidden="true" />
            </a>

            <a
              href="/tiles-crafts/tile-fixing-rates"
              onClick={(e) => handleLink(e, '/tiles-crafts/tile-fixing-rates')}
              className="flex items-center justify-between bg-white border border-[#271316]/12 hover:border-[#771926]/50 px-5 py-4 text-[13px] font-medium text-[#271316] transition-colors"
            >
              <span>Tile Fixing Rates in Pakistan</span>
              <ArrowUpRight className="w-4 h-4 text-[#271316]/70" aria-hidden="true" />
            </a>

            <a
              href="/tiles-crafts/for-professionals"
              onClick={(e) => handleLink(e, '/tiles-crafts/for-professionals')}
              className="flex items-center justify-between bg-white border border-[#271316]/12 hover:border-[#771926]/50 px-5 py-4 text-[13px] font-medium text-[#271316] transition-colors"
            >
              <span>Architects &amp; Developers</span>
              <ArrowUpRight className="w-4 h-4 text-[#271316]/70" aria-hidden="true" />
            </a>
          </aside>
        </div>
      </section>

      {/* 4. Crafted with Intention — Architectural Installation Services */}
      <section className="py-16 lg:py-24 border-t border-[#271316]/10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
              Crafted with intention
            </p>
            <h2 className="font-serif text-3xl sm:text-[42px] leading-[1.1] text-[#271316] font-normal mt-2">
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
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12">
          {tilesServices.map((svc) => (
            <article key={svc.slug} className="group">
              <a
                href={`/tiles-crafts/services/${svc.slug}`}
                onClick={(e) => handleLink(e, `/tiles-crafts/services/${svc.slug}`)}
                className="block"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#ECE6DF]">
                  <SafeImage
                    src={svc.image}
                    alt={svc.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="mt-4 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.14em] text-[#66585A]">
                      Architectural installation / {svc.index}
                    </p>
                    <h3 className="font-serif text-[23px] leading-snug text-[#271316] group-hover:text-[#771926] transition-colors font-normal mt-1">
                      {svc.title}
                    </h3>
                  </div>
                  <ArrowUpRight
                    className="w-4 h-4 text-[#271316]/70 group-hover:text-[#771926] shrink-0 mt-5"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-2.5 text-[13px] text-[#66585A] leading-relaxed">
                  {svc.shortDesc}
                </p>
                <span className="inline-flex items-center gap-1 mt-4 text-xs font-medium text-[#771926]">
                  <span>Learn More</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </a>
            </article>
          ))}
        </div>
      </section>

      {/* 5. Feature Banner */}
      <section className="relative min-h-[460px] flex items-center overflow-hidden bg-[#241315]">
        <SafeImage
          src={tilesHome.bannerImage || DEFAULT_IMAGES.bookmatchedWall}
          alt={tilesHome.bannerTitle}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#1D0B0E]/85 via-[#2C0B10]/65 to-[#1D0B0E]/35"
        />
        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
          <div className="max-w-xl">
            <p className="text-[11px] uppercase tracking-[0.18em] text-white/80 font-medium">
              {tilesHome.bannerEyebrow}
            </p>
            <h2 className="font-serif text-3xl sm:text-[44px] leading-[1.1] text-white font-normal mt-3">
              {tilesHome.bannerTitle}
            </h2>
            <p className="mt-4 text-sm sm:text-[15px] text-white/85 leading-relaxed">
              {tilesHome.bannerDescription}
            </p>
            <a
              href="/tiles-crafts/services/large-format-slabs"
              onClick={(e) => handleLink(e, '/tiles-crafts/services/large-format-slabs')}
              className="inline-flex items-center gap-2 mt-7 px-6 py-3 rounded-full bg-[#771926] hover:bg-[#8E202F] text-white text-xs font-medium transition-colors"
            >
              <span>{tilesHome.bannerCtaLabel}</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* 6. Our Portfolio */}
      <section className="py-16 lg:py-24 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
              {tilesHome.portfolioEyebrow}
            </p>
            <h2 className="font-serif text-3xl sm:text-[40px] leading-[1.12] text-[#271316] font-normal mt-2">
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
        </div>

        {tilesHome.portfolioProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tilesHome.portfolioProjects.slice(0, 6).map((project) => (
              <article
                key={project.id}
                className="bg-white border border-[#271316]/12 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#ECE6DF]">
                    <SafeImage
                      src={project.image}
                      alt={project.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <p className="text-[10px] uppercase tracking-[0.14em] text-[#771926] font-medium">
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
            ))}
          </div>
        ) : (
          <div className="bg-white border border-[#271316]/12 p-10 sm:p-14 text-center">
            <h3 className="font-serif text-2xl sm:text-3xl text-[#271316] font-normal">
              {tilesHome.portfolioEmptyTitle}
            </h3>
            <p className="mt-2 text-sm text-[#66585A]">
              {tilesHome.portfolioEmptySubtitle}
            </p>
            <a
              href="/tiles-crafts/contact"
              onClick={(e) => handleLink(e, '/tiles-crafts/contact')}
              className="inline-flex items-center gap-1.5 mt-6 px-6 py-2.5 rounded-full border border-[#771926] text-[#771926] hover:bg-[#771926] hover:text-white text-xs font-medium transition-colors"
            >
              <span>Discuss your project</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        )}
      </section>

      {/* 7. Curated Surfaces — Tiles Organised by Space */}
      <section className="py-16 lg:py-24 border-t border-[#271316]/10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
          Curated surfaces
        </p>
        <h2 className="font-serif text-3xl sm:text-[40px] leading-[1.12] text-[#271316] font-normal mt-2 max-w-2xl">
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
                  className={`px-4 py-2 text-xs font-medium rounded-[4px] whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#681420] text-white'
                      : 'bg-transparent text-[#271316] hover:bg-[#271316]/5'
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
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">
            {visibleTiles.map((tile) => (
              <article key={tile.slug} className="group">
                <a
                  href={`/tiles-crafts/tiles/${tile.slug}`}
                  onClick={(e) => handleLink(e, `/tiles-crafts/tiles/${tile.slug}`)}
                  className="block"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#ECE6DF]">
                    <SafeImage
                      src={tile.image}
                      alt={tile.title}
                      fallbackGradient={tile.swatchGradient}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="mt-3.5">
                    <p className="text-[10px] uppercase tracking-[0.14em] text-[#66585A]">
                      {tile.category}
                    </p>
                    <h3 className="font-serif text-[22px] leading-snug text-[#271316] group-hover:text-[#771926] transition-colors font-normal mt-0.5">
                      {tile.title}
                    </h3>
                  </div>
                  <p className="mt-1.5 text-[13px] text-[#66585A] leading-relaxed">
                    {tile.description}
                  </p>
                  <span className="inline-flex items-center gap-1 mt-3 text-xs font-medium text-[#771926]">
                    <span>View Material</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </a>
              </article>
            ))}
          </div>
        )}

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          {remainingTilesCount > 0 && (
            <button
              type="button"
              onClick={() => setShowAllTiles(true)}
              className="px-6 py-2.5 rounded-full border border-[#271316]/25 hover:border-[#681420] text-xs font-medium text-[#271316] transition-colors"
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
      <section className="py-16 lg:py-24 border-t border-[#271316]/10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
          The work behind the finish
        </p>
        <h2 className="font-serif text-3xl sm:text-[40px] leading-[1.12] text-[#271316] font-normal mt-2">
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
                className={`px-4 py-2 text-xs font-medium rounded-[4px] border whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#681420] text-white border-[#681420]'
                    : 'bg-white text-[#271316] border-[#271316]/12 hover:border-[#681420]/50'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMedia.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-[#271316]/12 p-5 flex flex-col justify-between"
            >
              <div>
                {item.isVideo ? (
                  <div className="aspect-[4/3] w-full bg-[#1E090D] relative overflow-hidden flex flex-col items-center justify-center p-6 text-center text-white">
                    <SafeImage
                      src={item.image || DEFAULT_IMAGES.laserInstall}
                      alt={item.title}
                      className="absolute inset-0 w-full h-full object-cover opacity-40"
                    />
                    <button
                      type="button"
                      onClick={() => setActiveMediaModal(item)}
                      aria-label={`Play ${item.title}`}
                      className="relative z-10 w-14 h-14 rounded-full bg-[#771926] hover:bg-[#8E202F] border border-white/30 flex items-center justify-center transition-transform hover:scale-105"
                    >
                      <Play className="w-5 h-5 fill-white text-white ml-0.5" aria-hidden="true" />
                    </button>
                    <span className="relative z-10 mt-3 text-[11px] uppercase tracking-[0.16em] text-white/85">
                      {item.title}
                    </span>
                  </div>
                ) : (
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#ECE6DF]">
                    <SafeImage
                      src={item.image || DEFAULT_IMAGES.laserInstall}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <p className="mt-4 text-[11px] text-[#66585A] font-medium">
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
          ))}
        </div>
      </section>

      {/* 9. Pre-Footer CTA Band */}
      <section className="bg-[#E8E9EE] border-t border-[#271316]/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <h2 className="font-serif text-3xl sm:text-[42px] leading-tight text-[#271316] font-normal">
            {tilesHome.preFooterHeadline}
          </h2>
          <a
            href="/tiles-crafts/book-survey"
            onClick={(e) => handleLink(e, '/tiles-crafts/book-survey')}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#681420] hover:bg-[#7A1A27] text-white text-xs font-medium whitespace-nowrap shrink-0 transition-colors self-start sm:self-auto"
          >
            <span>{tilesHome.preFooterButtonLabel}</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* Media & Technical Inspection Modal */}
      {activeMediaModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="media-modal-title"
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setActiveMediaModal(null)}
        >
          <div
            className="bg-white max-w-2xl w-full border border-[#271316]/15 overflow-hidden shadow-2xl"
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
