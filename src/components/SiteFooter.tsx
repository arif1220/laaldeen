import { useState, useEffect } from 'react';
import { ArrowUp, MessageCircle, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { buildPhoneTel, buildWhatsAppUrl } from '../data/siteContentSchema';
import { resolveMediaUrl, subscribeNewsletter } from '../utils/apiClient';

interface SiteFooterProps {
  variant?: 'tiles-crafts' | 'laaldeen';
  onNavigate: (path: string) => void;
}

export function SiteFooter({
  variant = 'tiles-crafts',
  onNavigate,
}: SiteFooterProps) {
  const { content } = useSiteContent();
  const { company, laaldeen } = content;
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<string | null>(null);
  const [subscribing, setSubscribing] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const logoSrc = resolveMediaUrl(company.logoUrl);

  useEffect(() => {
    setLogoError(false);
  }, [logoSrc]);
  const phonePrimaryTel = buildPhoneTel(company.phonePrimary);
  const phoneSecondaryTel = buildPhoneTel(company.phoneSecondary);
  const whatsappTilesCrafts = buildWhatsAppUrl(
    company.whatsappDigits,
    `Hello ${company.subBrandName}, I am interested in your tile installation services. Please provide more information.`
  );

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 320);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLink = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newsletterEmail.trim())) {
      setNewsletterStatus('Please enter a valid email address.');
      return;
    }
    setSubscribing(true);
    try {
      const res = await subscribeNewsletter(newsletterEmail.trim());
      setNewsletterStatus(
        res.alreadySubscribed
          ? 'You are already subscribed to updates.'
          : 'Subscribed to project updates and architectural insights.'
      );
      setNewsletterEmail('');
    } catch (err) {
      setNewsletterStatus(err instanceof Error ? err.message : 'Subscription failed.');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <>
      {variant === 'tiles-crafts' ? (
        <footer className="relative z-20 bg-[#490C15] text-white border-t border-[#C8A878]/25">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-12 border-b border-white/15">
              <div>
                <div className="flex items-center gap-3">
                  {logoSrc && !logoError && (
                    <div className="h-10 min-w-[40px] max-w-[150px] border border-white/25 bg-[#630B1A] rounded-[2px] p-0 flex items-center justify-center shrink-0 overflow-hidden">
                      <img
                        src={logoSrc}
                        alt={`${company.subBrandName} logo`}
                        onError={() => setLogoError(true)}
                        className="h-full w-auto max-w-full object-contain"
                      />
                    </div>
                  )}
                  <h2 className="font-serif text-2xl tracking-[0.06em] font-normal text-white">
                    {company.subBrandName}
                  </h2>
                </div>
                <p className="mt-3 text-sm text-white/75 leading-relaxed max-w-xs">
                  {company.footerTaglineTilesCrafts}
                </p>
                <a
                  href="/laaldeen"
                  onClick={(e) => handleLink(e, '/laaldeen')}
                  className="inline-block mt-6 text-xs uppercase tracking-[0.14em] text-white/85 underline underline-offset-4 hover:text-white"
                >
                  {company.parentName}
                </a>
              </div>

              <div>
                <ul className="space-y-2.5 text-sm text-white/85">
                  <li>
                    <a
                      href="/tiles-crafts/services"
                      onClick={(e) => handleLink(e, '/tiles-crafts/services')}
                      className="hover:text-white transition-colors"
                    >
                      Services
                    </a>
                  </li>
                  <li>
                    <a
                      href="/tiles-crafts/tiles"
                      onClick={(e) => handleLink(e, '/tiles-crafts/tiles')}
                      className="hover:text-white transition-colors"
                    >
                      Tiles Collection
                    </a>
                  </li>
                  <li>
                    <a
                      href="/tiles-crafts/projects"
                      onClick={(e) => handleLink(e, '/tiles-crafts/projects')}
                      className="hover:text-white transition-colors"
                    >
                      Projects
                    </a>
                  </li>
                  <li>
                    <a
                      href="/tiles-crafts/process"
                      onClick={(e) => handleLink(e, '/tiles-crafts/process')}
                      className="hover:text-white transition-colors"
                    >
                      Our Process
                    </a>
                  </li>
                  <li>
                    <a
                      href="/tiles-crafts/about"
                      onClick={(e) => handleLink(e, '/tiles-crafts/about')}
                      className="hover:text-white transition-colors"
                    >
                      About Us
                    </a>
                  </li>
                  <li>
                    <a
                      href="/tiles-crafts/team"
                      onClick={(e) => handleLink(e, '/tiles-crafts/team')}
                      className="hover:text-white transition-colors"
                    >
                      Team
                    </a>
                  </li>
                  <li>
                    <a
                      href="/tiles-crafts/contact"
                      onClick={(e) => handleLink(e, '/tiles-crafts/contact')}
                      className="hover:text-white transition-colors"
                    >
                      Contact Us
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-serif text-xl font-normal text-white">
                  Let&rsquo;s discuss your space.
                </h3>
                <a
                  href={phonePrimaryTel}
                  className="inline-block mt-3 text-sm font-medium text-white/90 hover:text-white tabular-nums"
                >
                  {company.phonePrimary}
                </a>
                <p className="mt-3 text-xs text-white/70 leading-relaxed max-w-sm">
                  {company.address}
                </p>
                <div className="mt-5 flex flex-wrap gap-3 text-xs text-white/80">
                  <a
                    href="/tiles-crafts/tile-calculator"
                    onClick={(e) => handleLink(e, '/tiles-crafts/tile-calculator')}
                    className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-white"
                  >
                    Tile Calculator <ArrowUpRight className="w-3 h-3" />
                  </a>
                  <a
                    href="/tiles-crafts/tile-fixing-rates"
                    onClick={(e) => handleLink(e, '/tiles-crafts/tile-fixing-rates')}
                    className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-white"
                  >
                    Fixing Rates <ArrowUpRight className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>

            <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/70">
              <span>{company.copyrightTilesCrafts}</span>
              <div className="flex items-center gap-6">
                <a
                  href="/privacy"
                  onClick={(e) => handleLink(e, '/privacy')}
                  className="hover:text-white transition-colors"
                >
                  Privacy
                </a>
                <a
                  href="/terms"
                  onClick={(e) => handleLink(e, '/terms')}
                  className="hover:text-white transition-colors"
                >
                  Terms
                </a>
                <a
                  href="/admin"
                  onClick={(e) => handleLink(e, '/admin')}
                  className="hover:text-white transition-colors"
                >
                  Admin
                </a>
              </div>
            </div>
          </div>
        </footer>
      ) : (
        <footer className="relative z-20 bg-[#3B0A11] text-white border-t border-[#C8A878]/25">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 pb-12 border-b border-white/15">
              <div>
                <a
                  href="/"
                  onClick={(e) => handleLink(e, '/')}
                  className="inline-block"
                >
                  {logoSrc && !logoError && (
                    <div className="inline-flex h-11 min-w-[44px] max-w-[160px] border border-white/25 bg-[#630B1A] rounded-[2px] p-0 mb-3 items-center justify-center overflow-hidden">
                      <img
                        src={logoSrc}
                        alt={`${company.parentName} logo`}
                        onError={() => setLogoError(true)}
                        className="h-full w-auto max-w-full object-contain"
                      />
                    </div>
                  )}
                  <div className="font-serif text-lg tracking-[0.12em] font-semibold">
                    {company.parentName}
                  </div>
                  <div className="text-[11px] text-white/75 mt-1">
                    {company.parentTagline}
                  </div>
                </a>
                <div className="mt-4">
                  <a
                    href="/"
                    onClick={(e) => handleLink(e, '/')}
                    className="text-xs underline underline-offset-4 text-white/80 hover:text-white"
                  >
                    Visit {company.subBrandName} Division
                  </a>
                </div>
              </div>

              <div>
                <h4 className="font-serif text-lg mb-3">Quick Links</h4>
                <ul className="space-y-2 text-xs text-white/80">
                  {[
                    { label: 'Home', path: '/laaldeen' },
                    { label: 'About Us', path: '/about' },
                    { label: 'Our Services', path: '/services' },
                    { label: 'Our Projects', path: '/projects' },
                    { label: 'Contact Us', path: '/contact' },
                  ].map((item) => (
                    <li key={item.path}>
                      <a
                        href={item.path}
                        onClick={(e) => handleLink(e, item.path)}
                        className="hover:text-white"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-serif text-lg mb-3">Our Services</h4>
                <ul className="space-y-2 text-xs text-white/80">
                  {laaldeen.services.map((svc) => (
                    <li key={svc.slug}>
                      <a
                        href={`/services/${svc.slug}`}
                        onClick={(e) => handleLink(e, `/services/${svc.slug}`)}
                        className="hover:text-white"
                      >
                        {svc.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-serif text-lg mb-3">Contact Information</h4>
                <p className="text-xs text-white/75 leading-relaxed">
                  {company.address}
                </p>
                <p className="mt-3 text-xs text-white/90 tabular-nums">
                  <a href={phoneSecondaryTel} className="hover:underline">
                    {company.phoneSecondary}
                  </a>{' '}
                  |{' '}
                  <a href={phonePrimaryTel} className="hover:underline">
                    {company.phonePrimary}
                  </a>
                </p>
              </div>

              <div>
                <h4 className="font-serif text-lg mb-3">Working Hours</h4>
                <ul className="space-y-1 text-xs text-white/75 mb-5">
                  {company.workingHoursLines.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
                <h4 className="font-serif text-base mb-2">Subscribe to our Newsletter</h4>
                <form onSubmit={handleNewsletterSubmit} className="flex gap-1.5">
                  <input
                    type="email"
                    aria-label="Email address"
                    placeholder="Your Email Address"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white/10 border border-white/20 text-white placeholder:text-white/50 rounded-[2px]"
                  />
                  <button
                    type="submit"
                    disabled={subscribing}
                    className="px-3 py-2 text-xs font-medium bg-white text-[#3B0A11] hover:bg-white/90 rounded-[2px] whitespace-nowrap shrink-0"
                  >
                    Subscribe
                  </button>
                </form>
                {newsletterStatus && (
                  <p className="mt-2 text-[11px] text-white/85 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{newsletterStatus}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/70">
              <span>{company.copyrightLaaldeen}</span>
              <div className="flex items-center gap-3">
                <a href="/privacy" onClick={(e) => handleLink(e, '/privacy')} className="hover:text-white">
                  Privacy Policy
                </a>
                <span aria-hidden="true">|</span>
                <a href="/terms" onClick={(e) => handleLink(e, '/terms')} className="hover:text-white">
                  Terms &amp; Conditions
                </a>
                <span aria-hidden="true">|</span>
                <a href="/admin" onClick={(e) => handleLink(e, '/admin')} className="hover:text-white">
                  Admin
                </a>
              </div>
            </div>
          </div>
        </footer>
      )}

      {/* Floating Scroll to Top & WhatsApp Button */}
      {showScrollTop && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll back to top"
          className="fixed bottom-5 left-5 z-30 w-10 h-10 bg-white/95 hover:bg-white text-[#490C15] border border-[#271316]/15 shadow-lg hover:-translate-y-0.5 flex items-center justify-center rounded-[2px] transition-all"
        >
          <ArrowUp className="w-4 h-4" aria-hidden="true" />
        </button>
      )}

      <a
        href={whatsappTilesCrafts}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Chat with ${company.subBrandName} on WhatsApp`}
        title={`Chat with ${company.subBrandName} on WhatsApp`}
        className="fixed bottom-5 right-5 z-30 w-12 h-12 rounded-full bg-[#681420] hover:bg-[#7D1A28] text-white shadow-[0_14px_30px_-8px_rgba(39,19,22,0.55)] border border-white/25 flex items-center justify-center transition-transform hover:scale-105 hover:-translate-y-0.5"
      >
        <MessageCircle className="w-5 h-5" aria-hidden="true" />
      </a>
    </>
  );
}
