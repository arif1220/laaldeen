import { useState, useMemo } from 'react';
import {
  ArrowUpRight,
  Search,
  CheckCircle2,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { buildPhoneTel } from '../data/siteContentSchema';
import {
  TILE_SIZES,
  UnitType,
  calculateTiles,
  filterTiles,
} from '../utils/tileCalculator';
import { SafeImage } from '../components/SafeImage';
import { EnquiryForm } from '../components/EnquiryForm';
import { Reveal3D, Tilt3DCard } from '../components/Motion3D';

interface SubPageProps {
  onNavigate: (path: string) => void;
}

const ALL_COLLECTION_CATEGORIES = [
  'All',
  'Interior Floors',
  'Bathrooms',
  'Feature Walls',
  'Outdoor',
  'Marble Look Tiles',
  'Porcelain Tiles',
  'Large Format Slabs',
  'Ceramic Tiles',
  'Natural Stone',
  'Granite Tiles',
  'Bathroom Tiles',
  'Kitchen Tiles',
  'Outdoor Tiles',
  'Feature Wall Tiles',
  'Luxury Decorative Tiles',
];

export function TilesCraftsServicesPage({ onNavigate }: SubPageProps) {
  const { content } = useSiteContent();
  const { tilesServices } = content;

  return (
    <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
      <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
        Tiles Crafts · Services
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl text-[#271316] font-normal mt-2">
        Architectural Tile &amp; Slab Services
      </h1>
      <p className="mt-3 text-sm text-[#66585A] max-w-2xl">
        Precision substrate preparation, waterproofing, large-format porcelain slab installation,
        and architectural stone finishing across Pakistan.
      </p>

      {tilesServices.length === 0 ? (
        <div className="mt-10 bg-white border border-[#271316]/12 p-10 text-center text-sm text-[#66585A]">
          No services published yet. Add services in the Admin CMS.
        </div>
      ) : (
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12 perspective-1200">
          {tilesServices.map((svc, idx) => (
            <Reveal3D key={svc.slug} delayMs={(idx % 3) * 65}>
              <Tilt3DCard maxTiltDeg={5} liftPx={6} className="bg-white border border-[#271316]/10 p-4 h-full shadow-[0_12px_30px_-18px_rgba(39,19,22,0.16)]">
                <article className="group h-full flex flex-col justify-between">
                  <a
                    href={`/tiles-crafts/services/${svc.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/tiles-crafts/services/${svc.slug}`);
                    }}
                    className="block"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#ECE6DF]">
                      <SafeImage
                        src={svc.image}
                        alt={svc.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                      />
                    </div>
                    <p className="mt-4 text-[10px] uppercase tracking-[0.14em] text-[#66585A]">
                      Architectural installation / {svc.index}
                    </p>
                    <h2 className="font-serif text-2xl text-[#271316] group-hover:text-[#771926] font-normal mt-1">
                      {svc.title}
                    </h2>
                    <p className="mt-2 text-xs text-[#66585A] leading-relaxed">{svc.shortDesc}</p>
                    <span className="inline-flex items-center gap-1 mt-3 text-xs font-medium text-[#771926]">
                      <span>Learn More</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </a>
                </article>
              </Tilt3DCard>
            </Reveal3D>
          ))}
        </div>
      )}
    </div>
  );
}

export function TilesCraftsServiceDetailPage({
  slug,
  onNavigate,
}: SubPageProps & { slug: string }) {
  const { content } = useSiteContent();
  const { tilesServices, processSteps } = content;
  const service = tilesServices.find((s) => s.slug === slug) ?? tilesServices[0];

  if (!service) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 py-16 text-center text-sm text-[#66585A]">
        Service not found.
      </div>
    );
  }

  return (
    <div className="relative z-10 bg-[#FCFBF9]/86">
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
          Service
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#271316] font-normal mt-2 max-w-3xl">
          {service.title}
        </h1>
        <p className="mt-4 text-base text-[#66585A] max-w-2xl leading-relaxed">
          {service.fullDesc}
        </p>

        <div className="mt-7 flex flex-wrap gap-3">
          <a
            href="/tiles-crafts/contact"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/tiles-crafts/contact');
            }}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#681420] hover:bg-[#7A1A27] text-white text-xs font-medium"
          >
            <span>Request a Quote</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
          <a
            href="/tiles-crafts/book-survey"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/tiles-crafts/book-survey');
            }}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#271316]/25 hover:border-[#681420] text-[#271316] text-xs font-medium"
          >
            <span>Book a Site Survey</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start perspective-1200">
          <Reveal3D className="lg:col-span-8">
            <Tilt3DCard maxTiltDeg={3} liftPx={4}>
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#ECE6DF] border border-[#271316]/10 shadow-[0_24px_48px_-16px_rgba(39,19,22,0.22)]">
                <SafeImage
                  src={service.image}
                  alt={service.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </Tilt3DCard>
          </Reveal3D>
          <Reveal3D delayMs={80} className="lg:col-span-4 bg-white border border-[#271316]/12 p-6 shadow-[0_14px_34px_-18px_rgba(39,19,22,0.18)]">
            <h2 className="font-serif text-2xl text-[#271316] font-normal mb-4">
              Technical Standards
            </h2>
            <ul className="space-y-3">
              {service.specifications.map((spec) => (
                <li key={spec} className="flex items-start gap-2.5 text-xs text-[#271316]">
                  <CheckCircle2 className="w-4 h-4 text-[#771926] shrink-0 mt-0.5" />
                  <span>{spec}</span>
                </li>
              ))}
            </ul>
          </Reveal3D>
        </div>
      </section>

      <section className="border-t border-[#271316]/10 py-14 lg:py-20 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="font-serif text-3xl sm:text-4xl text-[#271316] font-normal mb-8">
          Planned. Prepared. Precisely installed.
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 perspective-1200">
          {processSteps.map((step, idx) => (
            <Reveal3D key={step.step} delayMs={(idx % 3) * 65}>
              <Tilt3DCard maxTiltDeg={4} liftPx={5} className="h-full">
                <div className="bg-white border border-[#271316]/12 p-6 h-full shadow-[0_12px_28px_-18px_rgba(39,19,22,0.15)]">
                  <span className="font-serif text-3xl text-[#771926] tabular-nums">{step.step}</span>
                  <h3 className="font-serif text-2xl text-[#271316] font-normal mt-2">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-xs text-[#66585A] leading-relaxed">{step.description}</p>
                </div>
              </Tilt3DCard>
            </Reveal3D>
          ))}
        </div>
      </section>
    </div>
  );
}

export function TilesCollectionPage({ onNavigate }: SubPageProps) {
  const { content } = useSiteContent();
  const { tileCollection } = content;
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(
    () => filterTiles(tileCollection, category, search),
    [tileCollection, category, search]
  );

  return (
    <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
      <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
        Materials &amp; Finishes
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl text-[#271316] font-normal mt-2">
        Tiles Collection
      </h1>
      <p className="mt-3 text-sm text-[#66585A]">
        Explore materials, textures and finishes for your next space.
      </p>

      <div className="mt-8 space-y-4">
        <div className="flex flex-wrap gap-2">
          {ALL_COLLECTION_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-2 text-xs font-medium rounded-[4px] border whitespace-nowrap shrink-0 transition-colors ${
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

        <div className="relative max-w-sm">
          <Search
            className="w-4 h-4 text-[#66585A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search Tiles Crafts"
            placeholder="Search collection"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-xs bg-white border border-[#271316]/15 focus:border-[#681420] focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 bg-white border border-[#271316]/10 p-10 text-center">
          <p className="text-sm text-[#66585A]">No tiles match your selected filters.</p>
          <button
            type="button"
            onClick={() => {
              setCategory('All');
              setSearch('');
            }}
            className="mt-4 px-5 py-2 rounded-full border border-[#681420] text-[#681420] text-xs font-medium"
          >
            Show All Materials
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10 perspective-1200">
          {filtered.map((tile, idx) => (
            <Reveal3D key={tile.slug} delayMs={(idx % 3) * 60}>
              <Tilt3DCard maxTiltDeg={5} liftPx={6} className="bg-white border border-[#271316]/10 p-4 h-full shadow-[0_12px_30px_-18px_rgba(39,19,22,0.16)]">
                <article className="group h-full flex flex-col justify-between">
                  <a
                    href={`/tiles-crafts/tiles/${tile.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/tiles-crafts/tiles/${tile.slug}`);
                    }}
                    className="block"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#ECE6DF]">
                      <SafeImage
                        src={tile.image}
                        alt={tile.title}
                        fallbackGradient={tile.swatchGradient}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                      />
                    </div>
                    <p className="mt-3 text-[10px] uppercase tracking-[0.14em] text-[#66585A]">
                      {tile.category}
                    </p>
                    <h2 className="font-serif text-2xl text-[#271316] group-hover:text-[#771926] font-normal mt-0.5">
                      {tile.title}
                    </h2>
                    <p className="mt-1.5 text-xs text-[#66585A]">{tile.description}</p>
                    <span className="inline-flex items-center gap-1 mt-3 text-xs font-medium text-[#771926]">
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
    </div>
  );
}

export function TileDetailPage({
  slug,
  onNavigate,
}: SubPageProps & { slug: string }) {
  const { content } = useSiteContent();
  const { tileCollection } = content;
  const tile = tileCollection.find((t) => t.slug === slug) ?? tileCollection[0];

  if (!tile) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 py-16 text-center text-sm text-[#66585A]">
        Tile material not found.
      </div>
    );
  }

  return (
    <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
      <a
        href="/tiles-crafts/tiles"
        onClick={(e) => {
          e.preventDefault();
          onNavigate('/tiles-crafts/tiles');
        }}
        className="text-xs font-medium text-[#771926] hover:underline"
      >
        ← Back to Tiles Collection
      </a>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start perspective-1200">
        <Reveal3D className="lg:col-span-7">
          <Tilt3DCard maxTiltDeg={4} liftPx={5}>
            <div className="aspect-[4/3] overflow-hidden bg-[#ECE6DF] border border-[#271316]/10 shadow-[0_24px_48px_-16px_rgba(39,19,22,0.22)]">
              <SafeImage
                src={tile.image}
                alt={tile.title}
                fallbackGradient={tile.swatchGradient}
                className="w-full h-full object-cover"
              />
            </div>
          </Tilt3DCard>
        </Reveal3D>
        <div className="lg:col-span-5 space-y-5">
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#771926] font-medium">
            {tile.category}
          </p>
          <h1 className="font-serif text-4xl text-[#271316] font-normal">{tile.title}</h1>
          <p className="text-sm text-[#66585A] leading-relaxed">{tile.description}</p>

          <dl className="border-t border-[#271316]/10 pt-4 space-y-3 text-xs">
            <div className="flex justify-between gap-4 border-b border-[#271316]/10 pb-2.5">
              <dt className="text-[#66585A]">Dimensions</dt>
              <dd className="font-medium text-[#271316] tabular-nums">{tile.dimensions}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#271316]/10 pb-2.5">
              <dt className="text-[#66585A]">Surface Finish</dt>
              <dd className="font-medium text-[#271316]">{tile.finish}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#271316]/10 pb-2.5">
              <dt className="text-[#66585A]">Recommended Spaces</dt>
              <dd className="font-medium text-[#271316] text-right">{tile.recommendedSpaces}</dd>
            </div>
          </dl>

          <div className="pt-2 flex flex-wrap gap-3">
            <a
              href="/tiles-crafts/book-survey"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/tiles-crafts/book-survey');
              }}
              className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full bg-[#681420] text-white text-xs font-medium"
            >
              <span>Book Installation Survey</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <a
              href="/tiles-crafts/tile-calculator"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/tiles-crafts/tile-calculator');
              }}
              className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full border border-[#271316]/25 text-xs font-medium text-[#271316]"
            >
              <span>Estimate Quantity</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TilesCraftsProjectsPage({ onNavigate }: SubPageProps) {
  const { content } = useSiteContent();
  const { tilesHome } = content;

  return (
    <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
      <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
        {tilesHome.portfolioEyebrow}
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl text-[#271316] font-normal mt-2">
        {tilesHome.portfolioTitle}
      </h1>

      {tilesHome.portfolioProjects.length > 0 ? (
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 perspective-1200">
          {tilesHome.portfolioProjects.map((project, idx) => (
            <Reveal3D key={project.id} delayMs={(idx % 3) * 65}>
              <Tilt3DCard maxTiltDeg={5} liftPx={6} className="h-full">
                <article className="bg-white border border-[#271316]/12 overflow-hidden h-full shadow-[0_12px_30px_-18px_rgba(39,19,22,0.16)]">
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#ECE6DF]">
                    <SafeImage
                      src={project.image}
                      alt={project.title}
                      className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.05]"
                    />
                  </div>
                  <div className="p-6">
                    <p className="text-[10px] uppercase tracking-[0.14em] text-[#771926] font-medium">
                      {project.category}
                      {project.location ? ` · ${project.location}` : ''}
                      {project.year ? ` · ${project.year}` : ''}
                    </p>
                    <h2 className="font-serif text-2xl text-[#271316] font-normal mt-1">
                      {project.title}
                    </h2>
                    {project.summary && (
                      <p className="mt-2 text-xs text-[#66585A] leading-relaxed">
                        {project.summary}
                      </p>
                    )}
                  </div>
                </article>
              </Tilt3DCard>
            </Reveal3D>
          ))}
        </div>
      ) : (
        <div className="mt-10 bg-white border border-[#271316]/12 p-12 sm:p-16 text-center">
          <h2 className="font-serif text-3xl text-[#271316] font-normal">
            {tilesHome.portfolioEmptyTitle}
          </h2>
          <p className="mt-2.5 text-sm text-[#66585A]">
            {tilesHome.portfolioEmptySubtitle}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a
              href="/tiles-crafts/contact"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/tiles-crafts/contact');
              }}
              className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full bg-[#681420] text-white text-xs font-medium"
            >
              <span>Discuss your project</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <a
              href="/tiles-crafts/book-survey"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/tiles-crafts/book-survey');
              }}
              className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full border border-[#271316]/25 text-xs font-medium text-[#271316]"
            >
              <span>{tilesHome.primaryCtaLabel}</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

export function TilesCraftsProcessPage({ onNavigate }: SubPageProps) {
  const { content } = useSiteContent();
  const { processSteps, tilesHome } = content;

  return (
    <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
      <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
        Our Installation Process
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl text-[#271316] font-normal mt-2">
        Every detail. Every step.
      </h1>
      <p className="mt-3 text-sm text-[#66585A] max-w-2xl leading-relaxed">
        From understanding your space to the final quality inspection, a clear sequence shapes
        every installation.
      </p>

      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 perspective-1200">
        {processSteps.map((item, idx) => (
          <Reveal3D key={item.step} delayMs={(idx % 3) * 65}>
            <Tilt3DCard maxTiltDeg={5} liftPx={6} className="h-full">
              <div className="bg-white border border-[#271316]/12 p-7 h-full shadow-[0_12px_28px_-18px_rgba(39,19,22,0.16)]">
                <div className="font-serif text-4xl text-[#771926] tabular-nums">{item.step}</div>
                <h2 className="font-serif text-2xl text-[#271316] font-normal mt-3">
                  {item.title}
                </h2>
                <p className="mt-2 text-xs text-[#66585A] leading-relaxed">{item.description}</p>
              </div>
            </Tilt3DCard>
          </Reveal3D>
        ))}
      </div>

      <div className="mt-10">
        <a
          href="/tiles-crafts/book-survey"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/tiles-crafts/book-survey');
          }}
          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#681420] hover:bg-[#7A1A27] hover:-translate-y-0.5 text-white text-xs font-medium transition-all shadow-md"
        >
          <span>{tilesHome.primaryCtaLabel}</span>
          <ArrowUpRight className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
}

export function TilesCraftsAboutPage({ onNavigate }: SubPageProps) {
  const { content } = useSiteContent();
  const { tilesHome } = content;

  return (
    <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
      <Reveal3D>
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
          {tilesHome.aboutEyebrow}
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#271316] font-normal mt-2">
          {tilesHome.aboutHeadline}
        </h1>
        <p className="mt-4 text-base text-[#66585A] max-w-3xl leading-relaxed">
          {tilesHome.aboutSummary}
        </p>
      </Reveal3D>

      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6 perspective-1200">
        {tilesHome.aboutCards.map((card, idx) => (
          <Reveal3D key={card.title} delayMs={idx * 70}>
            <Tilt3DCard maxTiltDeg={4} liftPx={5} className="h-full">
              <div className="bg-white border border-[#271316]/12 p-7 h-full shadow-[0_12px_28px_-18px_rgba(39,19,22,0.16)]">
                <h2 className="font-serif text-2xl text-[#271316] font-normal">{card.title}</h2>
                <p className="mt-2.5 text-sm text-[#66585A] leading-relaxed">{card.text}</p>
              </div>
            </Tilt3DCard>
          </Reveal3D>
        ))}
      </div>

      <Reveal3D delayMs={120}>
        <div className="mt-10 bg-[#681420] text-white p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-[0_24px_48px_-18px_rgba(73,12,21,0.45)] border border-white/10">
          <div>
            <h2 className="font-serif text-3xl font-normal">{tilesHome.whyChooseUsTitle}</h2>
            <ul className="mt-3 space-y-1.5 text-sm text-white/85">
              {tilesHome.whyChooseUsPoints.map((pt) => (
                <li key={pt}>• {pt}</li>
              ))}
            </ul>
          </div>
          <a
            href="/tiles-crafts/contact"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/tiles-crafts/contact');
            }}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-[#681420] text-xs font-semibold whitespace-nowrap shrink-0 self-start md:self-auto hover:-translate-y-0.5 transition-all shadow-md"
          >
            <span>Discuss Your Project</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
      </Reveal3D>
    </div>
  );
}

export function TilesCraftsTeamPage({ onNavigate }: SubPageProps) {
  const { content } = useSiteContent();
  const { tilesHome, company } = content;

  return (
    <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
      <Reveal3D>
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
          {tilesHome.teamEyebrow}
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#271316] font-normal mt-2">
          {tilesHome.teamHeadline}
        </h1>
      </Reveal3D>

      {tilesHome.teamMembers.length > 0 ? (
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 perspective-1200">
          {tilesHome.teamMembers.map((member, idx) => (
            <Reveal3D key={member.id} delayMs={(idx % 3) * 65}>
              <Tilt3DCard maxTiltDeg={5} liftPx={6} className="h-full">
                <article className="bg-white border border-[#271316]/12 overflow-hidden flex flex-col justify-between h-full shadow-[0_12px_28px_-18px_rgba(39,19,22,0.16)]">
                  <div>
                    {member.photo && (
                      <div className="aspect-[4/3] w-full overflow-hidden bg-[#ECE6DF]">
                        <SafeImage
                          src={member.photo}
                          alt={member.name}
                          className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.05]"
                        />
                      </div>
                    )}
                    <div className="p-6">
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#771926] font-medium">
                        {member.role}
                      </p>
                      <h2 className="font-serif text-2xl text-[#271316] font-normal mt-1">
                        {member.name}
                      </h2>
                      {member.bio && (
                        <p className="mt-2 text-xs text-[#66585A] leading-relaxed">{member.bio}</p>
                      )}
                      {member.phone && (
                        <a
                          href={buildPhoneTel(member.phone)}
                          className="inline-flex items-center gap-1.5 mt-4 text-xs font-medium text-[#271316] hover:text-[#771926] tabular-nums"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>{member.phone}</span>
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              </Tilt3DCard>
            </Reveal3D>
          ))}
        </div>
      ) : (
        <div className="mt-10 bg-white border border-[#271316]/12 p-12 text-center">
          <p className="text-sm text-[#66585A]">{tilesHome.teamEmptyText}</p>
          <a
            href="/leadership"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/leadership');
            }}
            className="inline-flex items-center gap-1.5 mt-5 text-xs font-medium text-[#771926] hover:underline"
          >
            <span>View {company.parentName} Leadership</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      )}
    </div>
  );
}

export function TilesCraftsContactPage() {
  return (
    <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
      <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
        Contact Tiles Crafts
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl text-[#271316] font-normal mt-2">
        A beautiful finish starts here.
      </h1>
      <p className="mt-3 text-sm text-[#66585A] mb-10">
        Tell us about your project and our team will discuss the next steps with you.
      </p>
      <EnquiryForm submitLabel="Submit Enquiry" />
    </div>
  );
}

export function TilesCraftsBookSurveyPage() {
  return (
    <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
      <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
        Start with a Site Survey
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl text-[#271316] font-normal mt-2">
        Let&rsquo;s understand your space.
      </h1>
      <p className="mt-3 text-sm text-[#66585A] mb-10">
        Tell us about your project and our team will discuss the next steps with you.
      </p>
      <EnquiryForm submitLabel="Request Site Survey" />
    </div>
  );
}

export function TileCalculatorPage({ onNavigate }: SubPageProps) {
  const [unit, setUnit] = useState<UnitType>('feet');
  const [length, setLength] = useState<number>(12);
  const [width, setWidth] = useState<number>(10);
  const [tileSizeId, setTileSizeId] = useState<string>('60x60');
  const [wastagePercent, setWastagePercent] = useState<number>(10);
  const [tilesPerBox, setTilesPerBox] = useState<number>(4);

  const estimate = useMemo(
    () =>
      calculateTiles({
        length,
        width,
        unit,
        tileSizeId,
        wastagePercent,
        tilesPerBox,
      }),
    [length, width, unit, tileSizeId, wastagePercent, tilesPerBox]
  );

  return (
    <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
      <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
        Tiles Crafts · Project Planning
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl text-[#271316] font-normal mt-2">
        Tile Calculator
      </h1>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start perspective-1200">
        <Reveal3D className="lg:col-span-6 bg-white border border-[#271316]/12 p-7 space-y-5 shadow-[0_14px_34px_-18px_rgba(39,19,22,0.16)]">
          <h2 className="font-serif text-2xl text-[#271316] font-normal">Room dimensions</h2>

          <div>
            <label htmlFor="calc-units" className="block text-xs font-medium text-[#271316] mb-1.5">
              Units
            </label>
            <select
              id="calc-units"
              aria-label="Units"
              value={unit}
              onChange={(e) => setUnit(e.target.value as UnitType)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF9] border border-[#271316]/15 focus:border-[#681420] focus:outline-none"
            >
              <option value="feet">Feet</option>
              <option value="metres">Metres</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="calc-length" className="block text-xs font-medium text-[#271316] mb-1.5">
                Length
              </label>
              <input
                id="calc-length"
                aria-label="Room length"
                type="number"
                min="0"
                step="0.1"
                value={length}
                onChange={(e) => setLength(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF9] border border-[#271316]/15 tabular-nums focus:border-[#681420] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="calc-width" className="block text-xs font-medium text-[#271316] mb-1.5">
                Width
              </label>
              <input
                id="calc-width"
                aria-label="Room width"
                type="number"
                min="0"
                step="0.1"
                value={width}
                onChange={(e) => setWidth(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF9] border border-[#271316]/15 tabular-nums focus:border-[#681420] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="calc-size" className="block text-xs font-medium text-[#271316] mb-1.5">
              Tile size
            </label>
            <select
              id="calc-size"
              aria-label="Tile size"
              value={tileSizeId}
              onChange={(e) => setTileSizeId(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF9] border border-[#271316]/15 focus:border-[#681420] focus:outline-none"
            >
              {TILE_SIZES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="calc-wastage" className="block text-xs font-medium text-[#271316] mb-1.5">
              Wastage: <span className="tabular-nums font-semibold">{wastagePercent}%</span>
            </label>
            <input
              id="calc-wastage"
              aria-label="Wastage percentage"
              type="range"
              min="0"
              max="30"
              step="1"
              value={wastagePercent}
              onChange={(e) => setWastagePercent(Number(e.target.value))}
              className="w-full accent-[#681420]"
            />
          </div>

          <div>
            <label htmlFor="calc-per-box" className="block text-xs font-medium text-[#271316] mb-1.5">
              Tiles per box
            </label>
            <input
              id="calc-per-box"
              aria-label="Tiles per box"
              type="number"
              min="1"
              max="50"
              value={tilesPerBox}
              onChange={(e) => setTilesPerBox(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF9] border border-[#271316]/15 tabular-nums focus:border-[#681420] focus:outline-none"
            />
          </div>
        </Reveal3D>

        <Reveal3D delayMs={80} className="lg:col-span-6">
          <Tilt3DCard maxTiltDeg={4} liftPx={5}>
            <div className="bg-[#681420] text-white p-7 sm:p-8 space-y-6 shadow-[0_28px_56px_-18px_rgba(73,12,21,0.5)] border border-white/10">
              <h2 className="font-serif text-3xl font-normal">Your estimate</h2>

              <dl className="divide-y divide-white/15 text-sm">
                <div className="py-3 flex items-center justify-between">
                  <dt className="text-white/80">Room area</dt>
                  <dd className="font-medium tabular-nums">
                    {estimate.areaSqFt.toFixed(2)} sq ft / {estimate.areaSqM.toFixed(2)} m²
                  </dd>
                </div>
                <div className="py-3 flex items-center justify-between">
                  <dt className="text-white/80">Tiles before wastage</dt>
                  <dd className="font-medium tabular-nums">{estimate.tilesBeforeWastage}</dd>
                </div>
                <div className="py-3 flex items-center justify-between">
                  <dt className="text-white/80">Extra tiles</dt>
                  <dd className="font-medium tabular-nums">{estimate.extraTiles}</dd>
                </div>
                <div className="py-3 flex items-center justify-between">
                  <dt className="text-white/80">Total tiles</dt>
                  <dd className="text-xl font-semibold tabular-nums">{estimate.totalTiles}</dd>
                </div>
                <div className="py-3 flex items-center justify-between">
                  <dt className="text-white/80">Total boxes</dt>
                  <dd className="text-xl font-semibold tabular-nums">{estimate.totalBoxes}</dd>
                </div>
              </dl>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={estimate.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-[#681420] text-xs font-semibold hover:bg-white/95 hover:-translate-y-0.5 transition-all shadow-md"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Request installation quote</span>
                </a>
                <a
                  href="/tiles-crafts/book-survey"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/tiles-crafts/book-survey');
                  }}
                  className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full border border-white/35 text-white text-xs font-medium hover:bg-white/10 transition-colors"
                >
                  <span>Book survey</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>

              <p className="text-[11px] text-white/75 leading-relaxed">
                Quantity estimate only. Final quantities and installation pricing are confirmed after
                site assessment.
              </p>
            </div>
          </Tilt3DCard>
        </Reveal3D>
      </div>
    </div>
  );
}

export function TileFixingRatesPage() {
  const { content } = useSiteContent();
  const { tilesHome } = content;

  return (
    <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
      <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
        {tilesHome.ratesEyebrow}
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl text-[#271316] font-normal mt-2">
        {tilesHome.ratesHeadline}
      </h1>
      <p className="mt-3 text-sm text-[#66585A] max-w-3xl leading-relaxed mb-10">
        {tilesHome.ratesSummary}
      </p>

      <EnquiryForm submitLabel="Submit Enquiry" />
    </div>
  );
}

export function ForProfessionalsPage() {
  const { content } = useSiteContent();
  const { tilesHome } = content;

  return (
    <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
      <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
        {tilesHome.professionalsEyebrow}
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl text-[#271316] font-normal mt-2">
        {tilesHome.professionalsHeadline}
      </h1>
      <p className="mt-3 text-sm text-[#66585A] mb-10">
        {tilesHome.professionalsSummary}
      </p>

      <EnquiryForm submitLabel="Submit Enquiry" />
    </div>
  );
}

export function CityTileFixingPage({ citySlug }: { citySlug: string }) {
  const { content } = useSiteContent();
  const { cities } = content;
  const city = cities.find((c) => c.slug === citySlug) ?? cities[0];

  if (!city) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 py-16 text-center text-sm text-[#66585A]">
        City page not found.
      </div>
    );
  }

  return (
    <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
      <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
        Tiles Crafts · Service Enquiries
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl text-[#271316] font-normal mt-2">
        {city.headline}
      </h1>
      <p className="mt-3 text-sm text-[#66585A] max-w-3xl leading-relaxed">
        {city.summary}
      </p>

      <div className="mt-6 mb-10 flex flex-wrap gap-3">
        {city.areasServed.map((area) => (
          <span
            key={area}
            className="text-xs text-[#271316] border border-[#271316]/15 bg-white px-3 py-1.5"
          >
            {area}
          </span>
        ))}
      </div>

      <EnquiryForm submitLabel="Submit Enquiry" defaultLocation={city.city} />
    </div>
  );
}
