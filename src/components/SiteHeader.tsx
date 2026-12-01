import { useState, useEffect } from 'react';
import {
  Phone,
  MessageCircle,
  User,
  ArrowUpRight,
  Menu,
  X,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { buildPhoneTel, buildWhatsAppUrl } from '../data/siteContentSchema';
import { resolveMediaUrl } from '../utils/apiClient';

interface SiteHeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  showSubBrandBar?: boolean;
  overlayParentHeader?: boolean;
}

function LaaldeenCrest({ logoUrl, brandName }: { logoUrl?: string; brandName: string }) {
  const safeLogo = resolveMediaUrl(logoUrl);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [safeLogo]);

  if (safeLogo && !imgError) {
    return (
      <div className="h-9 sm:h-10 min-w-[36px] max-w-[140px] border border-white/25 bg-[#630B1A] flex items-center justify-center shrink-0 rounded-[2px] overflow-hidden p-0 transition-transform duration-300 group-hover:scale-[1.04] shadow-sm">
        <img
          src={safeLogo}
          alt={`${brandName} logo`}
          onError={() => setImgError(true)}
          className="h-full w-auto max-w-full object-contain"
        />
      </div>
    );
  }

  return (
    <div className="w-9 h-9 border border-white/25 bg-[#6E1722] flex flex-col items-center justify-center shrink-0 rounded-[2px] transition-transform duration-300 group-hover:scale-[1.04] shadow-sm">
      <svg
        viewBox="0 0 32 24"
        className="w-5 h-4 text-white"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        aria-hidden="true"
      >
        <path d="M5 18V7l5-3v14M10 18V9l6-4v13M16 18V6l6 3v9M22 18V10l5 2v6" />
        <path d="M3 19h26" strokeWidth="1.4" />
      </svg>
      <span className="text-[7px] font-semibold tracking-[0.14em] text-white/95 leading-none mt-0.5">
        LAAL
      </span>
    </div>
  );
}

const PARENT_NAV = [
  { label: 'Home', path: '/laaldeen' },
  { label: 'About', path: '/about' },
  { label: 'Services', path: '/services' },
  { label: 'Projects', path: '/projects' },
  { label: 'Gallery', path: '/gallery' },
  { label: 'Tiles Crafts', path: '/' },
  { label: 'Leadership', path: '/leadership' },
  { label: 'News', path: '/blog' },
  { label: 'Contact', path: '/contact' },
];

const SUB_BRAND_NAV = [
  { label: 'Home', path: '/' },
  { label: 'Services', path: '/tiles-crafts/services' },
  { label: 'Tiles Collection', path: '/tiles-crafts/tiles' },
  { label: 'Projects', path: '/tiles-crafts/projects' },
  { label: 'Our Process', path: '/tiles-crafts/process' },
  { label: 'About Us', path: '/tiles-crafts/about' },
  { label: 'Team', path: '/tiles-crafts/team' },
  { label: 'Contact Us', path: '/tiles-crafts/contact' },
];

export function SiteHeader({
  currentPath,
  onNavigate,
  showSubBrandBar = true,
  overlayParentHeader = false,
}: SiteHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { content } = useSiteContent();
  const { company, tilesHome } = content;
  const subLogo = resolveMediaUrl(company.logoUrl);
  const [subLogoError, setSubLogoError] = useState(false);

  useEffect(() => {
    setSubLogoError(false);
  }, [subLogo]);

  const phonePrimaryTel = buildPhoneTel(company.phonePrimary);
  const whatsappLaaldeen = buildWhatsAppUrl(
    company.whatsappDigits,
    `Assalam o Alaikum, I would like to discuss a project with ${company.parentName}.`
  );
  const whatsappTilesCrafts = buildWhatsAppUrl(
    company.whatsappDigits,
    `Hello ${company.subBrandName}, I am interested in your tile installation services. Please provide more information.`
  );

  const handleLinkClick = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(path);
  };

  const isParentActive = (path: string) => {
    if (path === '/') {
      return currentPath === '/' || currentPath.startsWith('/tiles-crafts');
    }
    return currentPath === path;
  };

  const isSubActive = (path: string) => {
    if (path === '/') {
      return currentPath === '/' || currentPath === '/tiles-crafts';
    }
    return currentPath === path || currentPath.startsWith(path + '/');
  };

  return (
    <>
      {/* Parent Brand Bar: LAALDEEN & SON'S */}
      <header
        className={`w-full z-40 transition-colors ${
          overlayParentHeader
            ? 'absolute top-0 left-0 right-0 bg-gradient-to-b from-[#3B0A11]/90 via-[#3B0A11]/55 to-transparent'
            : 'bg-[#410B13] border-b border-white/10'
        }`}
      >
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            aria-label={`${company.parentName} home`}
            className="flex items-center gap-3 shrink-0 group"
          >
            <LaaldeenCrest logoUrl={company.logoUrl} brandName={company.parentName} />
            <div className="flex flex-col leading-tight">
              <span className="font-serif text-[13px] sm:text-sm tracking-[0.14em] text-white font-semibold whitespace-nowrap">
                {company.parentName}
              </span>
              <span className="text-[10px] text-white/75 tracking-wide whitespace-nowrap">
                {company.parentTagline}
              </span>
            </div>
          </a>

          <nav
            aria-label={`${company.parentName} Navigation`}
            className="hidden xl:flex items-center gap-5 text-[11px] uppercase tracking-[0.14em] font-medium text-white/85"
          >
            {PARENT_NAV.map((item) => {
              const active = isParentActive(item.path);
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleLinkClick(e, item.path)}
                  className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-white ${
                    active ? 'text-white border-b border-white/80' : ''
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={phonePrimaryTel}
              aria-label="Call now"
              title={`Call ${company.phonePrimary}`}
              className="hidden sm:inline-flex w-8 h-8 items-center justify-center border border-white/25 text-white/90 hover:bg-white/10 transition-colors rounded-[2px]"
            >
              <Phone className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <a
              href={whatsappLaaldeen}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              title="Message on WhatsApp"
              className="hidden sm:inline-flex w-8 h-8 items-center justify-center border border-white/25 text-white/90 hover:bg-white/10 transition-colors rounded-[2px]"
            >
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <a
              href="/sign-in"
              onClick={(e) => handleLinkClick(e, '/sign-in')}
              aria-label="Client Portal Sign In"
              title="Client Portal Sign In"
              className="hidden md:inline-flex w-8 h-8 items-center justify-center rounded-full bg-white text-[#410B13] hover:bg-white/95 hover:-translate-y-0.5 transition-all shadow-sm"
            >
              <User className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <a
              href="/estimate"
              onClick={(e) => handleLinkClick(e, '/estimate')}
              className="hidden sm:inline-flex items-center justify-center px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#271316] bg-gradient-to-b from-[#F4F4F6] to-[#D1D3D8] hover:from-white hover:to-[#E2E4E8] hover:-translate-y-0.5 transition-all whitespace-nowrap shrink-0 rounded-[2px] shadow-sm"
            >
              Book Survey
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="xl:hidden inline-flex items-center justify-center w-9 h-9 text-white border border-white/25 rounded-[2px]"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Menu className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Sub-Brand Bar: TILES CRAFTS */}
      {showSubBrandBar && (
        <div className="sticky top-0 z-30 w-full bg-[#5C131D] border-b border-white/10 shadow-sm">
          <div className="max-w-[1320px] mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-6">
            <a
              href="/"
              onClick={(e) => handleLinkClick(e, '/')}
              className="flex items-center gap-2.5 min-w-0 shrink"
            >
              {subLogo && !subLogoError && (
                <div className="h-8 sm:h-9 min-w-[32px] max-w-[110px] border border-white/25 bg-[#630B1A] flex items-center justify-center shrink-0 rounded-[2px] overflow-hidden p-0">
                  <img
                    src={subLogo}
                    alt={`${company.subBrandName} logo`}
                    onError={() => setSubLogoError(true)}
                    className="h-full w-auto max-w-full object-contain"
                  />
                </div>
              )}
              <div className="flex flex-col leading-tight min-w-0">
                <span className="font-serif text-lg sm:text-[22px] tracking-[0.06em] text-white font-normal whitespace-nowrap">
                  {company.subBrandName}
                </span>
                <span className="hidden sm:block text-[9px] uppercase tracking-[0.12em] text-white/75 whitespace-nowrap">
                  {company.subBrandSubtitle}
                </span>
              </div>
            </a>

            <nav
              aria-label={`${company.subBrandName} Navigation`}
              className="hidden lg:flex items-center gap-5 text-[13px] font-normal text-white/85"
            >
              {SUB_BRAND_NAV.map((item) => {
                const active = isSubActive(item.path);
                return (
                  <a
                    key={item.path}
                    href={item.path}
                    onClick={(e) => handleLinkClick(e, item.path)}
                    className={`whitespace-nowrap shrink-0 py-1.5 transition-colors hover:text-white ${
                      active
                        ? 'text-white border-b border-white'
                        : 'border-b border-transparent'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>

            <a
              href="/tiles-crafts/book-survey"
              onClick={(e) => handleLinkClick(e, '/tiles-crafts/book-survey')}
              className="inline-flex items-center gap-1 sm:gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-[#771926] hover:bg-[#8A1F2E] hover:-translate-y-0.5 border border-white/25 text-white text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 transition-all shadow-sm"
            >
              <span>{tilesHome.primaryCtaLabel}</span>
              <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden fixed inset-0 z-50 bg-[#3B0A11]/95 text-white overflow-y-auto p-6">
          <div className="flex items-center justify-between border-b border-white/15 pb-4 mb-6">
            <span className="font-serif text-xl tracking-[0.08em]">
              {company.parentName} · {company.subBrandName}
            </span>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="w-10 h-10 inline-flex items-center justify-center border border-white/25 rounded-[2px]"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-6">
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-white/60 mb-3">
                {company.subBrandName}
              </p>
              <div className="grid grid-cols-1 gap-2">
                {SUB_BRAND_NAV.map((item) => (
                  <a
                    key={item.path}
                    href={item.path}
                    onClick={(e) => handleLinkClick(e, item.path)}
                    className="py-2.5 px-3 rounded text-base border border-white/10 hover:bg-white/10"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-white/60 mb-3">
                {company.parentName}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {PARENT_NAV.map((item) => (
                  <a
                    key={item.path}
                    href={item.path}
                    onClick={(e) => handleLinkClick(e, item.path)}
                    className="py-2 px-3 rounded text-sm border border-white/10 hover:bg-white/10"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            </div>

            <div className="pt-4 flex flex-col gap-3">
              <a
                href="/sign-in"
                onClick={(e) => handleLinkClick(e, '/sign-in')}
                className="w-full py-3 text-center rounded-full border border-white/30 text-white text-sm"
              >
                Client Sign In
              </a>
              <a
                href="/tiles-crafts/book-survey"
                onClick={(e) => handleLinkClick(e, '/tiles-crafts/book-survey')}
                className="w-full py-3 text-center rounded-full bg-white text-[#410B13] font-semibold text-sm"
              >
                {tilesHome.primaryCtaLabel}
              </a>
              <a
                href={whatsappTilesCrafts}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 text-center rounded-full border border-white/30 text-white text-sm"
              >
                Chat on WhatsApp ({company.phonePrimary})
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
