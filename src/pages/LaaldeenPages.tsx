import { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Phone,
  MessageCircle,
  CheckCircle2,
  Award,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import {
  DEFAULT_IMAGES,
  buildPhoneTel,
  buildWhatsAppUrl,
} from '../data/siteContentSchema';
import { SafeImage } from '../components/SafeImage';
import { EnquiryForm } from '../components/EnquiryForm';
import {
  Reveal3D,
  Tilt3DCard,
  ArchitecturalHero3DShowcase,
} from '../components/Motion3D';
import {
  fetchAuthStatus,
  registerAccount,
  loginClient,
  requestPasswordReset,
  resetPasswordWithCode,
  type UserRole,
} from '../utils/apiClient';

interface LaaldeenPageProps {
  onNavigate: (path: string) => void;
}

export function LaaldeenHomePage({ onNavigate }: LaaldeenPageProps) {
  const { content } = useSiteContent();
  const { laaldeen, company, tilesHome } = content;
  const slides = laaldeen.heroSlides.length > 0
    ? laaldeen.heroSlides
    : [
        {
          id: 'default',
          headline: 'BUILDING EXCELLENCE.\nCREATING LEGACIES.',
          subtitle: company.parentTagline,
          image: DEFAULT_IMAGES.heroVilla,
        },
      ];

  const [slideIndex, setSlideIndex] = useState(0);
  const safeSlideIndex = slideIndex % slides.length;
  const currentSlide = slides[safeSlideIndex];

  const whatsappLaaldeen = buildWhatsAppUrl(
    company.whatsappDigits,
    `Assalam o Alaikum, I would like to discuss a project with ${company.parentName}.`
  );

  const handleLink = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  const prevSlide = () => {
    setSlideIndex((i) => (i - 1 + slides.length) % slides.length);
  };

  const nextSlide = () => {
    setSlideIndex((i) => (i + 1) % slides.length);
  };

  const projectThumbnails =
    tilesHome.portfolioProjects.length > 0
      ? tilesHome.portfolioProjects.slice(0, 3).map((p) => p.image || DEFAULT_IMAGES.heroVilla)
      : laaldeen.gallery.slice(0, 3).map((g) => g.src);

  return (
    <div className="bg-[#FCFBF9] text-[#271316]">
      {/* Hero Slider */}
      <section className="relative min-h-[680px] lg:min-h-[760px] flex items-center overflow-hidden bg-[#26060B]">
        <SafeImage
          src={currentSlide.image}
          alt={`${company.parentName} architectural construction`}
          loading="eager"
          className="absolute inset-0 z-0 w-full h-full object-cover animate-hero-depth opacity-52"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1] bg-gradient-to-r from-[#24060A]/92 via-[#3C0A12]/66 to-[#1E0509]/38"
        />
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-full lg:w-[62%] z-[7] bg-gradient-to-r from-[#1D0509]/88 via-[#1D0509]/60 to-transparent pointer-events-none"
        />

        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous slide"
              className="hidden sm:inline-flex absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full border border-[#C8A878]/45 text-white hover:bg-white/15 items-center justify-center transition-all hover:scale-105"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next slide"
              className="hidden sm:inline-flex absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full border border-[#C8A878]/45 text-white hover:bg-white/15 items-center justify-center transition-all hover:scale-105"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        <div className="relative z-10 w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-12 pt-28 pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 max-w-2xl">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-8 h-px bg-[#C8A878]" aria-hidden="true" />
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#E6CFA8] font-medium">
                  {company.parentName}
                </p>
              </div>
              <h1 className="font-serif text-[38px] sm:text-[52px] lg:text-[62px] leading-[1.06] text-white/95 font-normal uppercase whitespace-pre-line tracking-[0.02em]">
                {currentSlide.headline}
              </h1>
              <p className="mt-5 font-serif italic text-lg sm:text-xl text-white/85 max-w-xl">
                {currentSlide.subtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="/projects"
                  onClick={(e) => handleLink(e, '/projects')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#C8A878]/45 bg-[#4A0D16]/90 hover:bg-[#5E141E] text-white text-xs font-medium whitespace-nowrap shrink-0 transition-all hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <span>Explore Our Projects</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#E6CFA8]" aria-hidden="true" />
                </a>
                <a
                  href="/services"
                  onClick={(e) => handleLink(e, '/services')}
                  className="inline-flex items-center px-5 py-2.5 rounded-full border border-white/35 hover:border-[#C8A878] hover:bg-white/10 text-white text-xs font-medium whitespace-nowrap shrink-0 transition-all hover:-translate-y-0.5"
                >
                  Discover Our Services
                </a>
                <a
                  href="/estimate"
                  onClick={(e) => handleLink(e, '/estimate')}
                  className="inline-flex items-center px-5 py-2.5 rounded-full bg-gradient-to-b from-[#F4F4F6] to-[#D1D3D8] text-[#271316] text-xs font-semibold hover:from-white whitespace-nowrap shrink-0 transition-all hover:-translate-y-0.5 hover:shadow-lg"
                >
                  Get Free Consultation
                </a>
                <a
                  href="/contact"
                  onClick={(e) => handleLink(e, '/contact')}
                  className="inline-flex items-center px-5 py-2.5 rounded-full border border-white/35 hover:border-[#C8A878] hover:bg-white/10 text-white text-xs font-medium whitespace-nowrap shrink-0 transition-all hover:-translate-y-0.5"
                >
                  Contact Us
                </a>
              </div>
            </div>

            <div className="hidden lg:block lg:col-span-5">
              <ArchitecturalHero3DShowcase
                primaryImage={currentSlide.image || DEFAULT_IMAGES.heroVilla}
                secondaryImage={
                  (laaldeen.aboutImage && laaldeen.aboutImage !== currentSlide.image
                    ? laaldeen.aboutImage
                    : null) ||
                  (currentSlide.image !== DEFAULT_IMAGES.heroInterior
                    ? DEFAULT_IMAGES.heroInterior
                    : DEFAULT_IMAGES.bookmatchedWall)
                }
                primaryAlt={company.parentName}
                secondaryAlt="Architectural Execution"
                eyebrow={company.parentName}
                captionTitle="Engineering & Construction"
                captionSubtitle={company.parentTagline}
              />
            </div>
          </div>
        </div>

        {/* Slide Indicators */}
        {slides.length > 1 && (
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Show slide ${idx + 1}`}
                onClick={() => setSlideIndex(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === safeSlideIndex ? 'w-7 bg-[#E6CFA8]' : 'w-2 border border-white/60 bg-transparent'
                }`}
              />
            ))}
          </div>
        )}
      </section>

      {/* Value Pillars Bar */}
      <section className="relative z-10 bg-[#4A0D16] text-white py-5 border-t border-b border-[#C8A878]/25 shadow-md">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          {[
            { icon: Award, text: laaldeen.valuePillars[0] ?? 'Architectural Excellence' },
            { icon: ShieldCheck, text: laaldeen.valuePillars[1] ?? 'Superior Craftsmanship' },
            { icon: Clock, text: laaldeen.valuePillars[2] ?? 'On-Time Delivery' },
            { icon: CheckCircle2, text: laaldeen.valuePillars[3] ?? 'Dedicated Support' },
          ].map(({ icon: Icon, text }) => (
            <div
              key={text}
              className="flex items-center gap-2.5 py-1 transition-transform duration-300 hover:-translate-y-0.5"
            >
              <span className="w-7 h-7 bg-white/10 border border-[#C8A878]/35 flex items-center justify-center shrink-0">
                <Icon className="w-3.5 h-3.5 text-[#E6CFA8] shrink-0" />
              </span>
              <span>{text}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Asymmetric Architectural Credentials + Projects + Testimonials Spread */}
      <section className="relative z-10 py-16 lg:py-22 max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Reveal3D delayMs={0} className="lg:col-span-5">
            <Tilt3DCard className="h-full bg-white border border-[#271316]/12 hover:border-[#C8A878] p-7">
              <div className="flex items-center gap-2.5 mb-2">
                <span className="text-[11px] font-mono text-[#8B6B43] tabular-nums">01</span>
                <span className="w-5 h-px bg-[#C8A878]" aria-hidden="true" />
                <span className="text-[10px] uppercase tracking-[0.18em] text-[#771926] font-medium">
                  Track Record
                </span>
              </div>
              <h2 className="font-serif text-3xl text-[#271316] font-normal">
                {laaldeen.achievementsTitle}
              </h2>
              <p className="mt-1.5 text-xs text-[#66585A]">{laaldeen.achievementsSubtitle}</p>
              <div className="mt-6 grid grid-cols-3 gap-3 text-center">
                {laaldeen.achievements.map((metric) => (
                  <div
                    key={metric.label}
                    className="p-3 bg-[#FCFBF9] border border-[#271316]/10 transition-transform duration-300 hover:-translate-y-1 hover:border-[#C8A878]"
                  >
                    <div className="font-serif text-2xl text-[#681420] tabular-nums">
                      {metric.value}
                    </div>
                    <div className="text-[11px] text-[#66585A] mt-1">{metric.label}</div>
                  </div>
                ))}
              </div>
            </Tilt3DCard>
          </Reveal3D>

          <Reveal3D delayMs={90} className="lg:col-span-4">
            <Tilt3DCard className="h-full bg-white border border-[#271316]/12 hover:border-[#C8A878] p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-2">
                  <span className="text-[11px] font-mono text-[#8B6B43] tabular-nums">02</span>
                  <span className="w-5 h-px bg-[#C8A878]" aria-hidden="true" />
                  <span className="text-[10px] uppercase tracking-[0.18em] text-[#771926] font-medium">
                    Built Works
                  </span>
                </div>
                <h2 className="font-serif text-3xl text-[#271316] font-normal">Our Projects</h2>
                <p className="mt-1.5 text-xs text-[#66585A]">
                  Explore our finest architectural work.
                </p>
                <div className="mt-5 grid grid-cols-3 gap-2">
                  {projectThumbnails.map((img, i) => (
                    <div key={i} className="aspect-square overflow-hidden bg-[#ECE6DF] group">
                      <SafeImage
                        src={img}
                        alt="Project showcase"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>
                  ))}
                </div>
              </div>
              <a
                href="/projects"
                onClick={(e) => handleLink(e, '/projects')}
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-[#771926] hover:underline group"
              >
                <span>View Projects</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </a>
            </Tilt3DCard>
          </Reveal3D>

          <Reveal3D delayMs={180} className="lg:col-span-3">
            <Tilt3DCard className="h-full bg-white border border-[#271316]/12 hover:border-[#C8A878] p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-2">
                  <span className="text-[11px] font-mono text-[#8B6B43] tabular-nums">03</span>
                  <span className="w-5 h-px bg-[#C8A878]" aria-hidden="true" />
                  <span className="text-[10px] uppercase tracking-[0.18em] text-[#771926] font-medium">
                    Reviews
                  </span>
                </div>
                <h2 className="font-serif text-3xl text-[#271316] font-normal">
                  {laaldeen.testimonialsTitle}
                </h2>
                {laaldeen.testimonials.length > 0 ? (
                  <div className="mt-3 space-y-3">
                    {laaldeen.testimonials.slice(0, 2).map((t) => (
                      <blockquote
                        key={t.id}
                        className="text-xs text-[#271316] bg-[#FCFBF9] border border-[#271316]/10 p-3 leading-relaxed"
                      >
                        &ldquo;{t.quote}&rdquo;
                        <footer className="mt-1.5 text-[11px] font-medium text-[#771926]">
                          {t.clientName}
                          {t.roleOrProject ? ` · ${t.roleOrProject}` : ''}
                        </footer>
                      </blockquote>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-[#66585A] leading-relaxed">
                    {laaldeen.testimonialsEmptyText}
                  </p>
                )}
              </div>
              <a
                href="/contact"
                onClick={(e) => handleLink(e, '/contact')}
                className="mt-6 inline-flex items-center justify-center px-5 py-2.5 rounded-full border border-[#681420] text-[#681420] hover:bg-[#681420] hover:text-white text-xs font-medium self-start transition-colors"
              >
                Share feedback
              </a>
            </Tilt3DCard>
          </Reveal3D>
        </div>
      </section>

      {/* Plan Your Project Strip */}
      <section className="relative z-10 bg-[#5C121D] text-white py-14 border-t border-b border-[#C8A878]/30 shadow-inner">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal3D>
            <div className="flex items-center gap-3 mb-2">
              <span className="w-6 h-px bg-[#C8A878]" aria-hidden="true" />
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#E6CFA8] font-medium">
                Project Planning Suite
              </p>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal mb-6">Plan Your Project</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Tile Calculator', path: '/tiles-crafts/tile-calculator' },
                { label: 'Tile & Surface Gallery', path: '/tiles-crafts/tiles' },
                { label: 'Book a Site Survey', path: '/estimate' },
                { label: 'For Architects & Builders', path: '/tiles-crafts/for-professionals' },
              ].map((item, idx) => (
                <Tilt3DCard key={item.path} maxTiltDeg={5} liftPx={4}>
                  <a
                    href={item.path}
                    onClick={(e) => handleLink(e, item.path)}
                    className="group flex items-center justify-between px-5 py-4 bg-white/10 hover:bg-white/20 border border-[#C8A878]/35 text-sm font-medium transition-colors"
                  >
                    <span>{item.label}</span>
                    <ArrowRight
                      className="w-4 h-4 text-[#E6CFA8] transition-transform duration-300 group-hover:translate-x-1"
                      style={{ transitionDelay: `${idx * 20}ms` }}
                    />
                  </a>
                </Tilt3DCard>
              ))}
            </div>
          </Reveal3D>
        </div>
      </section>

      {/* About Our Company */}
      <section className="relative z-10 py-16 lg:py-24 bg-[#FCFBF9]/86 max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal3D>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-mono text-[#8B6B43] tabular-nums">04</span>
                <span className="w-6 h-px bg-[#C8A878]" aria-hidden="true" />
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#771926] font-medium">
                  Heritage &amp; Engineering
                </span>
              </div>
              <h2 className="font-serif text-4xl text-[#271316] font-normal">
                {laaldeen.aboutHeadline}
              </h2>
              <p className="text-sm sm:text-base text-[#66585A] leading-relaxed">
                {laaldeen.aboutSummary}
              </p>
              <a
                href="/about"
                onClick={(e) => handleLink(e, '/about')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#681420] hover:bg-[#7A1A27] text-white text-xs font-medium transition-all hover:-translate-y-0.5 hover:shadow-lg"
              >
                <span>Learn More</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
            <div className="lg:col-span-6 perspective-1200">
              <Tilt3DCard maxTiltDeg={5} liftPx={6} className="relative">
                <div
                  aria-hidden="true"
                  className="hidden sm:block absolute -inset-2 translate-x-3 translate-y-3 border border-[#C8A878]/55 bg-[#681420]/5 pointer-events-none"
                />
                <div className="relative aspect-[4/3] overflow-hidden bg-[#ECE6DF] border border-[#271316]/12 shadow-[0_24px_55px_-20px_rgba(39,19,22,0.22)]">
                  <SafeImage
                    src={laaldeen.aboutImage || DEFAULT_IMAGES.heroVilla}
                    alt={laaldeen.aboutHeadline}
                    className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                  />
                </div>
              </Tilt3DCard>
            </div>
          </div>
        </Reveal3D>
      </section>

      {/* Our Leadership */}
      <section className="relative z-10 py-16 border-t border-[#271316]/12 bg-[#FCFBF9]/86 max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal3D>
          <div className="flex items-center gap-3 mb-2">
            <span className="text-[11px] font-mono text-[#8B6B43] tabular-nums">05</span>
            <span className="w-6 h-px bg-[#C8A878]" aria-hidden="true" />
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#771926] font-medium">
              Executive Principalship
            </span>
          </div>
          <h2 className="font-serif text-4xl text-[#271316] font-normal mb-8">Our Leadership</h2>
        </Reveal3D>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {laaldeen.leadership.map((leader, idx) => (
            <Reveal3D key={leader.id} delayMs={idx * 90}>
              <Tilt3DCard className="h-full bg-white border border-[#271316]/12 hover:border-[#C8A878] p-7">
                {leader.photo && (
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#ECE6DF] mb-4 group">
                    <SafeImage
                      src={leader.photo}
                      alt={leader.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                  </div>
                )}
                <p className="text-xs uppercase tracking-[0.14em] text-[#8B6B43] font-medium">
                  {leader.role}
                </p>
                <h3 className="font-serif text-3xl text-[#271316] font-normal mt-1">
                  {leader.name}
                </h3>
                <p className="mt-2 text-sm text-[#66585A]">{leader.bio}</p>
                <p className="mt-3 text-sm font-medium text-[#271316] tabular-nums">{leader.phone}</p>
                <div className="mt-5 flex gap-3">
                  <a
                    href={buildPhoneTel(leader.phone)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#271316]/20 text-xs font-medium text-[#271316] hover:border-[#681420] transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call</span>
                  </a>
                  <a
                    href={whatsappLaaldeen}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#681420] hover:bg-[#7A1A27] text-white text-xs font-medium transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </Tilt3DCard>
            </Reveal3D>
          ))}
        </div>
      </section>
    </div>
  );
}

export function LaaldeenAboutPage({ onNavigate }: LaaldeenPageProps) {
  const { content } = useSiteContent();
  const { company, laaldeen } = content;

  return (
    <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <Reveal3D>
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
          {company.parentName}
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#271316] font-normal mt-2">
          {company.parentTagline}
        </h1>
        <p className="mt-4 text-base text-[#66585A] max-w-3xl leading-relaxed">
          {laaldeen.aboutExtendedSummary}
        </p>
      </Reveal3D>
      <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-6">
        {laaldeen.achievements.map((metric, idx) => (
          <Reveal3D key={metric.label} delayMs={idx * 80}>
            <Tilt3DCard className="bg-white border border-[#271316]/12 p-6 h-full">
              <div className="font-serif text-4xl text-[#681420] tabular-nums">{metric.value}</div>
              <p className="text-xs text-[#66585A] mt-1">{metric.aboutDetail || metric.label}</p>
            </Tilt3DCard>
          </Reveal3D>
        ))}
      </div>
      <div className="mt-10">
        <a
          href="/contact"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/contact');
          }}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#681420] hover:bg-[#7A1A27] text-white text-xs font-medium transition-all hover:-translate-y-0.5 hover:shadow-lg"
        >
          <span>Start a Conversation</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}

export function LaaldeenServicesPage({ onNavigate }: LaaldeenPageProps) {
  const { content } = useSiteContent();
  const { company, laaldeen } = content;

  return (
    <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <Reveal3D>
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
          {company.parentName} · Services
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#271316] font-normal mt-2">
          Architecture, Construction &amp; Interior Execution
        </h1>
      </Reveal3D>
      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        {laaldeen.services.map((svc, idx) => (
          <Reveal3D key={svc.slug} delayMs={(idx % 3) * 80}>
            <Tilt3DCard className="h-full bg-white border border-[#271316]/12 overflow-hidden group">
              <div className="aspect-[4/3] overflow-hidden bg-[#ECE6DF]">
                <SafeImage
                  src={svc.image}
                  alt={svc.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="p-6">
                <h2 className="font-serif text-2xl text-[#271316] font-normal">{svc.title}</h2>
                <p className="mt-2 text-xs text-[#66585A] leading-relaxed">{svc.description}</p>
                <a
                  href="/estimate"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/estimate');
                  }}
                  className="inline-flex items-center gap-1 mt-4 text-xs font-medium text-[#771926] hover:underline"
                >
                  <span>Request Consultation</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </a>
              </div>
            </Tilt3DCard>
          </Reveal3D>
        ))}
      </div>
    </div>
  );
}

export function LaaldeenGalleryPage() {
  const { content } = useSiteContent();
  const { laaldeen } = content;

  return (
    <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <Reveal3D>
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
          Visual Showcase
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#271316] font-normal mt-2">
          Architectural &amp; Surface Gallery
        </h1>
      </Reveal3D>
      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {laaldeen.gallery.map((item, idx) => (
          <Reveal3D key={item.id} delayMs={(idx % 3) * 80}>
            <Tilt3DCard className="bg-white border border-[#271316]/12 overflow-hidden group">
              <div className="aspect-[4/3] overflow-hidden">
                <SafeImage
                  src={item.src}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <figcaption className="p-4 text-xs font-medium text-[#271316]">
                {item.title}
              </figcaption>
            </Tilt3DCard>
          </Reveal3D>
        ))}
      </div>
    </div>
  );
}

export function LaaldeenLeadershipPage() {
  const { content } = useSiteContent();
  const { company, laaldeen } = content;
  const whatsappLaaldeen = buildWhatsAppUrl(
    company.whatsappDigits,
    `Assalam o Alaikum, I would like to discuss a project with ${company.parentName}.`
  );

  return (
    <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <Reveal3D>
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
          Leadership
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#271316] font-normal mt-2">
          Guided by Accountability &amp; Craft
        </h1>
      </Reveal3D>
      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
        {laaldeen.leadership.map((leader, idx) => (
          <Reveal3D key={leader.id} delayMs={idx * 90}>
            <Tilt3DCard className="h-full bg-white border border-[#271316]/12 p-8">
              {leader.photo && (
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#ECE6DF] mb-4 group">
                  <SafeImage
                    src={leader.photo}
                    alt={leader.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
              )}
              <p className="text-xs uppercase tracking-[0.14em] text-[#771926] font-medium">
                {leader.role}
              </p>
              <h2 className="font-serif text-3xl text-[#271316] font-normal mt-1">{leader.name}</h2>
              <p className="mt-3 text-sm text-[#66585A] leading-relaxed">{leader.bio}</p>
              <div className="mt-5 flex items-center gap-3">
                <a
                  href={buildPhoneTel(leader.phone)}
                  className="px-4 py-2 rounded-full border border-[#271316]/20 text-xs font-medium tabular-nums hover:border-[#681420] transition-colors"
                >
                  {leader.phone}
                </a>
                <a
                  href={whatsappLaaldeen}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-full bg-[#681420] hover:bg-[#7A1A27] text-white text-xs font-medium transition-colors"
                >
                  WhatsApp
                </a>
              </div>
            </Tilt3DCard>
          </Reveal3D>
        ))}
      </div>
    </div>
  );
}

export function LaaldeenNewsPage() {
  const { content } = useSiteContent();
  const { laaldeen } = content;

  return (
    <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <Reveal3D>
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
          News &amp; Field Notes
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#271316] font-normal mt-2">
          Engineering Insights &amp; Updates
        </h1>
      </Reveal3D>
      <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
        {laaldeen.news.map((post, idx) => (
          <Reveal3D key={post.id} delayMs={(idx % 3) * 80}>
            <Tilt3DCard className="h-full bg-white border border-[#271316]/12 overflow-hidden group">
              {post.image && (
                <div className="aspect-[16/10] overflow-hidden bg-[#ECE6DF]">
                  <SafeImage
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
              )}
              <div className="p-6">
                <p className="text-[11px] text-[#66585A]">
                  {post.category} · {post.date}
                </p>
                <h2 className="font-serif text-2xl text-[#271316] font-normal mt-2">{post.title}</h2>
                <p className="mt-3 text-xs text-[#66585A] leading-relaxed">{post.excerpt}</p>
              </div>
            </Tilt3DCard>
          </Reveal3D>
        ))}
      </div>
    </div>
  );
}

export function LaaldeenContactPage({ title = "Contact LAALDEEN & SON'S" }: { title?: string }) {
  const { content } = useSiteContent();
  return (
    <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
        {content.company.parentName}
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl text-[#271316] font-normal mt-2 mb-8">
        {title}
      </h1>
      <EnquiryForm submitLabel="Submit Request" />
    </div>
  );
}

export function SignInPage({
  onNavigate,
  adminToken,
  authRole,
  onAuthSuccess,
}: LaaldeenPageProps & {
  adminToken: string | null;
  authRole?: UserRole | null;
  onAuthSuccess: (token: string, email: string, role: UserRole) => void;
}) {
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [issuedRecovery, setIssuedRecovery] = useState<{
    code: string;
    token: string;
    email: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    if (adminToken && authRole === 'client') {
      onNavigate('/portal');
      return () => {
        active = false;
      };
    }
    fetchAuthStatus(authRole === 'client' ? adminToken : null)
      .then((res) => {
        if (!active) return;
        if (res.authenticated && res.role === 'client') {
          onNavigate('/portal');
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? `Portal service unavailable (${err.message}).`
            : 'Portal service unavailable.'
        );
      })
      .finally(() => {
        if (active) setLoadingStatus(false);
      });
    return () => {
      active = false;
    };
  }, [adminToken, authRole, onNavigate]);

  const switchMode = (nextMode: 'signin' | 'signup' | 'forgot') => {
    setMode(nextMode);
    setError(null);
    setNotice(null);
  };

  const handleSendResetCode = async () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter your registered email address first.');
      return;
    }
    setError(null);
    setNotice(null);
    setSendingReset(true);
    try {
      const res = await requestPasswordReset(email.trim());
      setNotice(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send reset request.');
    } finally {
      setSendingReset(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setError(null);
    setNotice(null);

    if (mode === 'forgot') {
      if (!resetCode.trim()) {
        setError('Please enter your Recovery Code or Reset Code.');
        return;
      }
      if (password.length < 8) {
        setError('New password must be at least 8 characters.');
        return;
      }
      setSubmitting(true);
      try {
        const res = await resetPasswordWithCode(email.trim(), resetCode.trim(), password);
        setPassword('');
        setResetCode('');
        setMode('signin');
        setNotice(res.message);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to reset password.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === 'signup') {
      if (fullName.trim().length < 2) {
        setError('Please enter your full name.');
        return;
      }
      if (password.length < 8) {
        setError('Password must be at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      setSubmitting(true);
      try {
        const res = await registerAccount(fullName.trim(), email.trim(), password);
        if (res.recoveryCode) {
          setIssuedRecovery({
            code: res.recoveryCode,
            token: res.token,
            email: res.email,
          });
        } else {
          onAuthSuccess(res.token, res.email, 'client');
          onNavigate('/portal');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to create account.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (password.length < 1) {
      setError('Please enter your password.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await loginClient(email.trim(), password);
      onAuthSuccess(res.token, res.email, 'client');
      onNavigate('/portal');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (issuedRecovery) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <Reveal3D>
          <div className="bg-white border border-[#271316]/12 shadow-[0_20px_50px_-20px_rgba(39,19,22,0.16)] p-8 space-y-5">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
              Client Account Created
            </p>
            <h1 className="font-serif text-3xl text-[#271316] font-normal">
              Save Your Recovery Code
            </h1>
            <p className="text-xs text-[#66585A] leading-relaxed">
              Store this one-time personal recovery code safely. You can use it in{' '}
              <strong>Forgot password</strong> anytime to reset access for{' '}
              <strong>{issuedRecovery.email}</strong>.
            </p>
            <div className="p-4 bg-[#FCFBF9] border border-[#681420]/30 text-center">
              <span className="font-mono text-lg tracking-widest font-semibold text-[#681420]">
                {issuedRecovery.code}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                onAuthSuccess(issuedRecovery.token, issuedRecovery.email, 'client');
                onNavigate('/portal');
              }}
              className="w-full py-3 rounded-full bg-[#681420] hover:bg-[#7A1A27] text-white text-xs font-medium"
            >
              Continue to Client Portal
            </button>
          </div>
        </Reveal3D>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <Reveal3D>
        <div className="bg-white border border-[#271316]/12 shadow-[0_20px_50px_-20px_rgba(39,19,22,0.16)] p-8">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
            Client Portal
          </p>
          <h1 className="font-serif text-3xl text-[#271316] font-normal mt-2">
            {mode === 'signup'
              ? 'Create Account'
              : mode === 'forgot'
                ? 'Reset Password'
                : 'Sign in'}
          </h1>

          <div className="mt-4 flex flex-wrap gap-2 border-b border-[#271316]/10 pb-3 text-xs">
            <button
              type="button"
              onClick={() => switchMode('signin')}
              className={`px-3 py-1 rounded-[3px] ${
                mode === 'signin'
                  ? 'bg-[#681420] text-white font-medium'
                  : 'text-[#66585A] hover:text-[#271316]'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className={`px-3 py-1 rounded-[3px] ${
                mode === 'signup'
                  ? 'bg-[#681420] text-white font-medium'
                  : 'text-[#66585A] hover:text-[#271316]'
              }`}
            >
              Create Account
            </button>
            <button
              type="button"
              onClick={() => switchMode('forgot')}
              className={`px-3 py-1 rounded-[3px] ${
                mode === 'forgot'
                  ? 'bg-[#681420] text-white font-medium'
                  : 'text-[#66585A] hover:text-[#271316]'
              }`}
            >
              Forgot Password
            </button>
          </div>

          {mode === 'signup' && !loadingStatus && (
            <p className="mt-3 text-xs text-[#66585A] bg-[#FCFBF9] border border-[#271316]/10 p-3 leading-relaxed">
              Create your personal Client Portal account to track site survey bookings, installation
              updates, and project requests.
            </p>
          )}

          {mode === 'forgot' && !loadingStatus && (
            <p className="mt-3 text-xs text-[#66585A] bg-[#FCFBF9] border border-[#271316]/10 p-3 leading-relaxed">
              Reset your account password below using your saved <strong>Recovery Code</strong> or{' '}
              <strong>Email Reset Code</strong>.
            </p>
          )}

          {loadingStatus ? (
            <p className="mt-6 text-xs text-[#66585A]">Checking portal status...</p>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
              {mode === 'signup' && (
                <div>
                  <label htmlFor="signup-name" className="block text-xs font-medium mb-1">
                    Full Name
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF9] border border-[#271316]/15"
                  />
                </div>
              )}

              <div>
                <label htmlFor="signin-email" className="block text-xs font-medium mb-1">
                  Email Address
                </label>
                <input
                  id="signin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF9] border border-[#271316]/15"
                />
              </div>

              {mode === 'forgot' && (
                <>
                  <button
                    type="button"
                    onClick={handleSendResetCode}
                    disabled={sendingReset}
                    className="w-full py-2.5 rounded-full border border-[#681420] text-[#681420] hover:bg-[#681420]/5 disabled:opacity-60 text-xs font-medium"
                  >
                    {sendingReset ? 'Sending Request...' : 'Send Reset Code to Email'}
                  </button>
                  <div>
                    <label htmlFor="reset-code" className="block text-xs font-medium mb-1">
                      Recovery Code or Email Reset Code
                    </label>
                    <input
                      id="reset-code"
                      type="text"
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value)}
                      placeholder="e.g. A1B2-C3D4"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF9] border border-[#271316]/15 uppercase"
                    />
                  </div>
                </>
              )}

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="signin-password" className="block text-xs font-medium">
                    {mode === 'forgot'
                      ? 'New Password (min 8 chars)'
                      : mode === 'signup'
                        ? 'Choose Password (min 8 chars)'
                        : 'Password'}
                  </label>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="text-[11px] text-[#771926] hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <input
                  id="signin-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF9] border border-[#271316]/15"
                />
              </div>

              {mode === 'signup' && (
                <div>
                  <label htmlFor="signup-confirm" className="block text-xs font-medium mb-1">
                    Confirm Password
                  </label>
                  <input
                    id="signup-confirm"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF9] border border-[#271316]/15"
                  />
                </div>
              )}

              {notice && (
                <p className="text-xs text-[#271316] bg-[#FCFBF9] border border-[#271316]/15 p-3">
                  {notice}
                </p>
              )}
              {error && <p className="text-xs text-[#9E1B2B]">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-full bg-[#681420] hover:bg-[#7A1A27] disabled:opacity-60 text-white text-xs font-medium"
              >
                {submitting
                  ? 'Please wait...'
                  : mode === 'forgot'
                    ? 'Reset Password'
                    : mode === 'signup'
                      ? 'Create Account'
                      : 'Sign in'}
              </button>

              {mode === 'signin' && (
                <div className="space-y-2 pt-1 text-center text-xs text-[#66585A]">
                  <p>
                    Don&apos;t have an account?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('signup')}
                      className="text-[#771926] font-medium hover:underline"
                    >
                      Sign up
                    </button>
                  </p>
                  <p className="pt-1 border-t border-[#271316]/10 text-[11px]">
                    Site Administrator?{' '}
                    <a
                      href="/admin"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('/admin');
                      }}
                      className="text-[#771926] font-medium hover:underline"
                    >
                      Sign in via Dedicated Admin Portal
                    </a>
                  </p>
                </div>
              )}
            </form>
          )}
        </div>
      </Reveal3D>
    </div>
  );
}

export function LegalPage({ mode }: { mode: 'privacy' | 'terms' }) {
  const { content } = useSiteContent();
  const { company, legal } = content;

  return (
    <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-4">
      <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
        {company.parentName} · {company.subBrandName}
      </p>
      <h1 className="font-serif text-4xl text-[#271316] font-normal">
        {mode === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
      </h1>
      <p className="text-sm text-[#66585A] leading-relaxed whitespace-pre-line">
        {mode === 'privacy' ? legal.privacyText : legal.termsText}
      </p>
    </div>
  );
}
