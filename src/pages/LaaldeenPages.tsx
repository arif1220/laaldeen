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
  fetchAuthStatus,
  setupInitialAdmin,
  registerAccount,
  loginAdmin,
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
      <section className="relative min-h-[680px] lg:min-h-[760px] flex items-center overflow-hidden bg-[#3B0A11]">
        <SafeImage
          src={currentSlide.image}
          alt={`${company.parentName} architectural construction`}
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#4A0D16]/90 via-[#4A0D16]/55 to-transparent"
        />

        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous slide"
              className="hidden sm:inline-flex absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full border border-white/35 text-white hover:bg-white/15 items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next slide"
              className="hidden sm:inline-flex absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full border border-white/35 text-white hover:bg-white/15 items-center justify-center transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        <div className="relative z-10 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-12 pt-28 pb-20">
          <div className="max-w-4xl">
            <h1 className="font-serif text-[38px] sm:text-[52px] lg:text-[62px] leading-[1.06] text-white/90 font-normal uppercase whitespace-pre-line tracking-[0.02em]">
              {currentSlide.headline}
            </h1>
            <p className="mt-5 font-serif italic text-lg sm:text-xl text-white/85 max-w-xl">
              {currentSlide.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="/projects"
                onClick={(e) => handleLink(e, '/projects')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/40 bg-[#4A0D16]/80 hover:bg-[#5E141E] text-white text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
              >
                <span>Explore Our Projects</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <a
                href="/services"
                onClick={(e) => handleLink(e, '/services')}
                className="inline-flex items-center px-5 py-2.5 rounded-full border border-white/35 hover:bg-white/10 text-white text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
              >
                Discover Our Services
              </a>
              <a
                href="/estimate"
                onClick={(e) => handleLink(e, '/estimate')}
                className="inline-flex items-center px-5 py-2.5 rounded-full bg-gradient-to-b from-[#F4F4F6] to-[#D1D3D8] text-[#271316] text-xs font-semibold hover:from-white whitespace-nowrap shrink-0 transition-all"
              >
                Get Free Consultation
              </a>
              <a
                href="/contact"
                onClick={(e) => handleLink(e, '/contact')}
                className="inline-flex items-center px-5 py-2.5 rounded-full border border-white/35 hover:bg-white/10 text-white text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
              >
                Contact Us
              </a>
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
                  idx === safeSlideIndex ? 'w-7 bg-white' : 'w-2 border border-white/60 bg-transparent'
                }`}
              />
            ))}
          </div>
        )}
      </section>

      {/* Value Pillars Bar */}
      <section className="bg-[#4A0D16] text-white py-5 border-t border-white/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="flex items-center gap-2.5">
            <Award className="w-4 h-4 text-white/80 shrink-0" />
            <span>{laaldeen.valuePillars[0] ?? 'Architectural Excellence'}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-white/80 shrink-0" />
            <span>{laaldeen.valuePillars[1] ?? 'Superior Craftsmanship'}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-white/80 shrink-0" />
            <span>{laaldeen.valuePillars[2] ?? 'On-Time Delivery'}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-white/80 shrink-0" />
            <span>{laaldeen.valuePillars[3] ?? 'Dedicated Support'}</span>
          </div>
        </div>
      </section>

      {/* Achievements + Projects + Testimonials Triad */}
      <section className="py-16 lg:py-20 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white border border-[#271316]/12 p-7">
            <h2 className="font-serif text-3xl text-[#271316] font-normal">
              {laaldeen.achievementsTitle}
            </h2>
            <p className="mt-1.5 text-xs text-[#66585A]">{laaldeen.achievementsSubtitle}</p>
            <div className="mt-6 grid grid-cols-3 gap-3 text-center">
              {laaldeen.achievements.map((metric) => (
                <div key={metric.label} className="p-3 bg-[#FCFBF9] border border-[#271316]/10">
                  <div className="font-serif text-2xl text-[#681420] tabular-nums">
                    {metric.value}
                  </div>
                  <div className="text-[11px] text-[#66585A] mt-1">{metric.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#271316]/12 p-7 flex flex-col justify-between">
            <div>
              <h2 className="font-serif text-3xl text-[#271316] font-normal">Our Projects</h2>
              <p className="mt-1.5 text-xs text-[#66585A]">
                Explore our finest architectural work.
              </p>
              <div className="mt-5 grid grid-cols-3 gap-2">
                {projectThumbnails.map((img, i) => (
                  <div key={i} className="aspect-square overflow-hidden bg-[#ECE6DF]">
                    <SafeImage src={img} alt="Project showcase" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
            <a
              href="/projects"
              onClick={(e) => handleLink(e, '/projects')}
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-[#771926] hover:underline"
            >
              <span>View Projects</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="bg-white border border-[#271316]/12 p-7 flex flex-col justify-between">
            <div>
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
          </div>
        </div>
      </section>

      {/* Plan Your Project Strip */}
      <section className="bg-[#681420] text-white py-14">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl sm:text-4xl font-normal mb-6">Plan Your Project</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Tile Calculator', path: '/tiles-crafts/tile-calculator' },
              { label: 'Tile & Surface Gallery', path: '/tiles-crafts/tiles' },
              { label: 'Book a Site Survey', path: '/estimate' },
              { label: 'For Architects & Builders', path: '/tiles-crafts/for-professionals' },
            ].map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleLink(e, item.path)}
                className="flex items-center justify-between px-5 py-4 bg-white/10 hover:bg-white/20 border border-white/20 text-sm font-medium transition-colors"
              >
                <span>{item.label}</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* About Our Company */}
      <section className="py-16 lg:py-24 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <h2 className="font-serif text-4xl text-[#271316] font-normal">
              {laaldeen.aboutHeadline}
            </h2>
            <p className="text-sm sm:text-base text-[#66585A] leading-relaxed">
              {laaldeen.aboutSummary}
            </p>
            <a
              href="/about"
              onClick={(e) => handleLink(e, '/about')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#681420] text-white text-xs font-medium"
            >
              <span>Learn More</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
          <div className="lg:col-span-6 aspect-[4/3] overflow-hidden bg-[#ECE6DF]">
            <SafeImage
              src={laaldeen.aboutImage || DEFAULT_IMAGES.heroVilla}
              alt={laaldeen.aboutHeadline}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Our Leadership */}
      <section className="py-16 border-t border-[#271316]/10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="font-serif text-4xl text-[#271316] font-normal mb-8">Our Leadership</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {laaldeen.leadership.map((leader) => (
            <div key={leader.id} className="bg-white border border-[#271316]/12 p-7">
              {leader.photo && (
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#ECE6DF] mb-4">
                  <SafeImage
                    src={leader.photo}
                    alt={leader.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <p className="text-xs uppercase tracking-[0.14em] text-[#771926] font-medium">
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
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#271316]/20 text-xs font-medium text-[#271316] hover:border-[#681420]"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call</span>
                </a>
                <a
                  href={whatsappLaaldeen}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#681420] text-white text-xs font-medium"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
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
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
        {company.parentName}
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl text-[#271316] font-normal mt-2">
        {company.parentTagline}
      </h1>
      <p className="mt-4 text-base text-[#66585A] max-w-3xl leading-relaxed">
        {laaldeen.aboutExtendedSummary}
      </p>
      <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-6">
        {laaldeen.achievements.map((metric) => (
          <div key={metric.label} className="bg-white border border-[#271316]/12 p-6">
            <div className="font-serif text-4xl text-[#681420] tabular-nums">{metric.value}</div>
            <p className="text-xs text-[#66585A] mt-1">{metric.aboutDetail || metric.label}</p>
          </div>
        ))}
      </div>
      <div className="mt-10">
        <a
          href="/contact"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/contact');
          }}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#681420] text-white text-xs font-medium"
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
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
        {company.parentName} · Services
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl text-[#271316] font-normal mt-2">
        Architecture, Construction &amp; Interior Execution
      </h1>
      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        {laaldeen.services.map((svc) => (
          <article key={svc.slug} className="bg-white border border-[#271316]/12 overflow-hidden">
            <div className="aspect-[4/3] overflow-hidden bg-[#ECE6DF]">
              <SafeImage src={svc.image} alt={svc.title} className="w-full h-full object-cover" />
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
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function LaaldeenGalleryPage() {
  const { content } = useSiteContent();
  const { laaldeen } = content;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
        Visual Showcase
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl text-[#271316] font-normal mt-2">
        Architectural &amp; Surface Gallery
      </h1>
      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {laaldeen.gallery.map((item) => (
          <figure key={item.id} className="bg-white border border-[#271316]/12 overflow-hidden">
            <div className="aspect-[4/3] overflow-hidden">
              <SafeImage src={item.src} alt={item.title} className="w-full h-full object-cover" />
            </div>
            <figcaption className="p-4 text-xs font-medium text-[#271316]">
              {item.title}
            </figcaption>
          </figure>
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
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
        Leadership
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl text-[#271316] font-normal mt-2">
        Guided by Accountability &amp; Craft
      </h1>
      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
        {laaldeen.leadership.map((leader) => (
          <div key={leader.id} className="bg-white border border-[#271316]/12 p-8">
            {leader.photo && (
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#ECE6DF] mb-4">
                <SafeImage
                  src={leader.photo}
                  alt={leader.name}
                  className="w-full h-full object-cover"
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
                className="px-4 py-2 rounded-full border border-[#271316]/20 text-xs font-medium tabular-nums"
              >
                {leader.phone}
              </a>
              <a
                href={whatsappLaaldeen}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-full bg-[#681420] text-white text-xs font-medium"
              >
                WhatsApp
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function LaaldeenNewsPage() {
  const { content } = useSiteContent();
  const { laaldeen } = content;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
        News &amp; Field Notes
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl text-[#271316] font-normal mt-2">
        Engineering Insights &amp; Updates
      </h1>
      <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
        {laaldeen.news.map((post) => (
          <article key={post.id} className="bg-white border border-[#271316]/12 overflow-hidden">
            {post.image && (
              <div className="aspect-[16/10] overflow-hidden bg-[#ECE6DF]">
                <SafeImage src={post.image} alt={post.title} className="w-full h-full object-cover" />
              </div>
            )}
            <div className="p-6">
              <p className="text-[11px] text-[#66585A]">
                {post.category} · {post.date}
              </p>
              <h2 className="font-serif text-2xl text-[#271316] font-normal mt-2">{post.title}</h2>
              <p className="mt-3 text-xs text-[#66585A] leading-relaxed">{post.excerpt}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function LaaldeenContactPage({ title = "Contact LAALDEEN & SON'S" }: { title?: string }) {
  const { content } = useSiteContent();
  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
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
  onAuthSuccess,
}: LaaldeenPageProps & {
  adminToken: string | null;
  onAuthSuccess: (token: string, email: string, role: UserRole) => void;
}) {
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [needsSetup, setNeedsSetup] = useState(false);
  const [configuredByEnv, setConfiguredByEnv] = useState(false);
  const [adminEmailHint, setAdminEmailHint] = useState<string | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [issuedRecovery, setIssuedRecovery] = useState<{
    code: string;
    token: string;
    email: string;
    role: UserRole;
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetchAuthStatus(adminToken)
      .then((res) => {
        if (!active) return;
        setNeedsSetup(res.needsSetup);
        setConfiguredByEnv(res.configuredByEnv);
        setAdminEmailHint(res.adminEmailHint ?? null);
        if (res.needsSetup) {
          setMode('signup');
        }
        if (res.authenticated) {
          onNavigate(res.role === 'admin' ? '/admin' : '/portal');
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? `Backend API unavailable (${err.message}). Ensure the server is running and redeployed.`
            : 'Backend API unavailable.'
        );
      })
      .finally(() => {
        if (active) setLoadingStatus(false);
      });
    return () => {
      active = false;
    };
  }, [adminToken, onNavigate]);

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
      if (!needsSetup && fullName.trim().length < 2) {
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
        const res = needsSetup
          ? await setupInitialAdmin(email.trim(), password)
          : await registerAccount(fullName.trim(), email.trim(), password);
        if (res.recoveryCode) {
          setIssuedRecovery({
            code: res.recoveryCode,
            token: res.token,
            email: res.email,
            role: res.role,
          });
        } else {
          onAuthSuccess(res.token, res.email, res.role);
          onNavigate(res.role === 'admin' ? '/admin' : '/portal');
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
      const res = await loginAdmin(email.trim(), password);
      onAuthSuccess(res.token, res.email, res.role);
      onNavigate(res.role === 'admin' ? '/admin' : '/portal');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (issuedRecovery) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white border border-[#271316]/12 p-8 space-y-5">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
            Account Created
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
              onAuthSuccess(issuedRecovery.token, issuedRecovery.email, issuedRecovery.role);
              onNavigate(issuedRecovery.role === 'admin' ? '/admin' : '/portal');
            }}
            className="w-full py-3 rounded-full bg-[#681420] hover:bg-[#7A1A27] text-white text-xs font-medium"
          >
            Continue to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-white border border-[#271316]/12 p-8">
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
          Client &amp; Admin Portal
        </p>
        <h1 className="font-serif text-3xl text-[#271316] font-normal mt-2">
          {mode === 'signup'
            ? needsSetup
              ? 'Claim Admin Access'
              : 'Create Account'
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
            {needsSetup ? 'Claim Admin' : 'Create Account'}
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

        {mode === 'signup' && needsSetup && !loadingStatus && (
          <p className="mt-3 text-xs text-[#66585A] leading-relaxed">
            First-run setup: create your owner admin credentials to manage site survey enquiries,
            newsletter subscribers, and website content.
          </p>
        )}

        {mode === 'signup' && !needsSetup && !loadingStatus && (
          <p className="mt-3 text-xs text-[#66585A] bg-[#FCFBF9] border border-[#271316]/10 p-3 leading-relaxed">
            Create Account registers a <strong>Client Portal</strong> account for tracking your own
            surveys. For full <strong>Admin &amp; Website CMS</strong> access, use{' '}
            <strong>Sign in</strong> with your Admin Email
            {adminEmailHint ? (
              <>
                {' '}
                (<span className="font-mono text-[#271316]">{adminEmailHint}</span>)
              </>
            ) : (
              ''
            )}{' '}
            &amp; Admin Password
            {configuredByEnv ? ' (ADMIN_PASSCODE)' : ''}.
          </p>
        )}

        {mode === 'forgot' && !loadingStatus && (
          <div className="mt-3 text-xs text-[#66585A] bg-[#FCFBF9] border border-[#271316]/10 p-3 leading-relaxed space-y-1.5">
            {needsSetup ? (
              <p>
                No Admin account is claimed on this server yet. Switch to{' '}
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className="text-[#771926] font-medium underline"
                >
                  Claim Admin
                </button>{' '}
                to set a brand new Admin Email and Password immediately.
              </p>
            ) : configuredByEnv ? (
              <p>
                <strong>Admin password is managed by server environment:</strong> To set a new Admin
                password
                {adminEmailHint ? (
                  <>
                    {' '}
                    for <span className="font-mono text-[#271316]">{adminEmailHint}</span>
                  </>
                ) : (
                  ''
                )}
                , update <code>ADMIN_PASSCODE</code> (and <code>ADMIN_EMAIL</code>) in Hostinger
                Environment Variables and redeploy. Client accounts can still reset below using a
                Recovery Code.
              </p>
            ) : (
              <>
                <p>
                  Reset your password below using your saved <strong>Recovery Code</strong> or{' '}
                  <strong>Email Reset Code</strong>
                  {adminEmailHint ? (
                    <>
                      {' '}
                      (Current Admin: <span className="font-mono text-[#271316]">{adminEmailHint}</span>)
                    </>
                  ) : (
                    ''
                  )}
                  .
                </p>
                <p>
                  Forgot both Admin password &amp; Recovery Code? Set{' '}
                  <code>ADMIN_EMAIL=your-email</code> and <code>ADMIN_PASSCODE=NewPassword</code> in
                  Hostinger Environment Variables and redeploy to assign a new Admin password
                  immediately.
                </p>
              </>
            )}
          </div>
        )}

        {loadingStatus ? (
          <p className="mt-6 text-xs text-[#66585A]">Checking portal status...</p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            {mode === 'signup' && !needsSetup && (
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
                {mode === 'signup' && needsSetup ? 'Admin Email Address' : 'Email Address'}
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
                    ? needsSetup
                      ? 'Create Admin Account'
                      : 'Create Account'
                    : 'Sign in'}
            </button>

            {mode === 'signin' && (
              <p className="text-center text-xs text-[#66585A] pt-1">
                Don&apos;t have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className="text-[#771926] font-medium hover:underline"
                >
                  Sign up
                </button>
              </p>
            )}
          </form>
        )}
      </div>
    </div>
  );
}

export function LegalPage({ mode }: { mode: 'privacy' | 'terms' }) {
  const { content } = useSiteContent();
  const { company, legal } = content;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-4">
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
