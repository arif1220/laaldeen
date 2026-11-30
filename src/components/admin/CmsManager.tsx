import { useState, useEffect, useId } from 'react';
import {
  Plus,
  Trash2,
  Save,
  RotateCcw,
  CheckCircle2,
  ExternalLink,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import {
  DEFAULT_IMAGES,
  slugifyText,
  type SiteContent,
  type TileCategory,
  type ShowcaseCategory,
} from '../../data/siteContentSchema';
import { useSiteContent } from '../../context/SiteContentContext';
import { saveAdminSiteContent, resetAdminSiteContent } from '../../utils/apiClient';
import { MediaUploadField } from './MediaUploadField';

interface CmsManagerProps {
  token: string;
  onNavigate: (path: string) => void;
}

type CmsSectionTab =
  | 'brand'
  | 'tiles-home'
  | 'tiles-services'
  | 'tiles-collection'
  | 'media-process'
  | 'cities-legal'
  | 'laaldeen';

const CMS_TABS: { id: CmsSectionTab; label: string }[] = [
  { id: 'brand', label: 'Brand, Logo & Contact' },
  { id: 'tiles-home', label: 'Tiles Crafts Home & About' },
  { id: 'tiles-services', label: 'Services' },
  { id: 'tiles-collection', label: 'Tiles Collection' },
  { id: 'media-process', label: 'Media & Process' },
  { id: 'cities-legal', label: 'Cities & Legal' },
  { id: 'laaldeen', label: 'LAALDEEN Parent Brand' },
];

const TILE_CATEGORIES: TileCategory[] = [
  'Interior Floors',
  'Bathrooms',
  'Feature Walls',
  'Outdoor',
];

const SHOWCASE_CATEGORIES: ShowcaseCategory[] = [
  'On-Site Videos',
  'Laser & Substrate Audit',
  'Precision Cutting & Slope',
  'Luxury Bath & Feature Walls',
];

function InputField({
  label,
  value,
  onChange,
  placeholder,
  multiline = false,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  multiline?: boolean;
  rows?: number;
}) {
  const inputId = useId();
  return (
    <div>
      <label htmlFor={inputId} className="block text-xs font-medium text-[#271316] mb-1">
        {label}
      </label>
      {multiline ? (
        <textarea
          id={inputId}
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full px-3 py-2 text-xs bg-[#FCFBF9] border border-[#271316]/15 focus:border-[#681420] focus:outline-none"
        />
      ) : (
        <input
          id={inputId}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full px-3 py-2 text-xs bg-[#FCFBF9] border border-[#271316]/15 focus:border-[#681420] focus:outline-none"
        />
      )}
    </div>
  );
}

function swapItems<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  const [item] = copy.splice(index, 1);
  copy.splice(target, 0, item);
  return copy;
}

export function CmsManager({ token, onNavigate }: CmsManagerProps) {
  const { content, setContentImmediate } = useSiteContent();
  const [draft, setDraft] = useState<SiteContent>(() => structuredClone(content));
  const [section, setSection] = useState<CmsSectionTab>('brand');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [tileFilter, setTileFilter] = useState<string>('All');

  useEffect(() => {
    if (!dirty) {
      setDraft(structuredClone(content));
    }
  }, [content, dirty]);

  const mutateDraft = (updater: (prev: SiteContent) => SiteContent) => {
    setDraft((prev) => updater(prev));
    setDirty(true);
    setStatusMsg(null);
    setErrorMsg(null);
  };

  const handleSave = async () => {
    setSaving(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const saved = await saveAdminSiteContent(token, draft);
      setContentImmediate(saved);
      setDraft(structuredClone(saved));
      setDirty(false);
      setStatusMsg('All website changes saved and published live.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save website changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogoCommit = async (nextLogoUrl: string) => {
    setSaving(true);
    setErrorMsg(null);
    setStatusMsg(null);
    const nextDraft: SiteContent = {
      ...draft,
      company: {
        ...draft.company,
        logoUrl: nextLogoUrl,
      },
    };
    setDraft(nextDraft);
    try {
      const saved = await saveAdminSiteContent(token, nextDraft);
      setContentImmediate(saved);
      setDraft(structuredClone(saved));
      setDirty(false);
      setStatusMsg(
        nextLogoUrl
          ? 'Website logo uploaded and published live across Header and Footer.'
          : 'Website logo removed and default crest restored.'
      );
    } catch (err) {
      setDirty(true);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Logo uploaded, but failed to auto-publish. Click Save & Publish Changes.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setResetting(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const resetData = await resetAdminSiteContent(token);
      setContentImmediate(resetData);
      setDraft(structuredClone(resetData));
      setDirty(false);
      setConfirmReset(false);
      setStatusMsg('Website content restored to factory defaults.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reset content.');
    } finally {
      setResetting(false);
    }
  };

  const visibleTiles = draft.tileCollection
    .map((item, idx) => ({ item, idx }))
    .filter(({ item }) => tileFilter === 'All' || item.category === tileFilter);

  return (
    <div className="mt-6 space-y-5">
      {/* Top Save & Status Bar */}
      <div className="bg-white border border-[#271316]/12 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sticky top-16 z-20 shadow-sm">
        <div>
          <h2 className="font-serif text-xl text-[#271316] font-normal">
            Website Content &amp; Media Manager
          </h2>
          <p className="text-xs text-[#66585A] mt-0.5">
            {dirty
              ? 'You have unsaved edits. Click Save & Publish to update the live website.'
              : 'All frontend sections, photos, and branding are synced with the live site.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#271316]/20 text-[#271316] hover:border-[#681420] rounded-[3px]"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Live Site</span>
          </button>

          {confirmReset ? (
            <div className="inline-flex items-center gap-2 border border-[#9E1B2B]/35 bg-[#FFF5F5] px-3 py-1.5 rounded-[3px]">
              <span className="text-[11px] text-[#9E1B2B] font-medium">Reset all to default?</span>
              <button
                type="button"
                disabled={resetting}
                onClick={handleReset}
                className="text-[11px] font-semibold text-[#9E1B2B] underline"
              >
                {resetting ? 'Resetting...' : 'Yes, Reset'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-[11px] text-[#66585A] hover:underline"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#271316]/20 text-[#66585A] hover:text-[#9E1B2B] hover:border-[#9E1B2B]/40 rounded-[3px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold bg-[#681420] hover:bg-[#7A1A27] disabled:opacity-60 text-white rounded-[3px]"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save & Publish Changes'}</span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="p-3.5 bg-[#F2FBF4] border border-[#216E39]/30 text-xs text-[#216E39] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-3.5 bg-[#FFF5F5] border border-[#9E1B2B]/30 text-xs text-[#9E1B2B]">
          {errorMsg}
        </div>
      )}

      {/* Section Navigation */}
      <div className="flex flex-wrap gap-1.5 border-b border-[#271316]/12 pb-3">
        {CMS_TABS.map((tab) => {
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={`px-3.5 py-2 text-xs font-medium rounded-[3px] border transition-colors ${
                active
                  ? 'bg-[#681420] text-white border-[#681420]'
                  : 'bg-white text-[#271316] border-[#271316]/15 hover:border-[#681420]/50'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* SECTION 1: BRAND, LOGO & CONTACT */}
      {section === 'brand' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#271316]/12 p-6 space-y-5">
            <h3 className="font-serif text-2xl text-[#271316] font-normal">
              Logo &amp; Brand Identity
            </h3>
            <MediaUploadField
              label="Website Logo (Header & Footer)"
              value={draft.company.logoUrl}
              token={token}
              previewAspect="square"
              helperText="Upload PNG/JPG/WebP logo — it publishes live immediately across Header & Footer."
              onChange={(url) =>
                mutateDraft((p) => ({ ...p, company: { ...p.company, logoUrl: url } }))
              }
              onCommitted={(url) => handleLogoCommit(url)}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputField
                label="Parent Brand Name"
                value={draft.company.parentName}
                onChange={(v) =>
                  mutateDraft((p) => ({ ...p, company: { ...p.company, parentName: v } }))
                }
              />
              <InputField
                label="Parent Brand Tagline"
                value={draft.company.parentTagline}
                onChange={(v) =>
                  mutateDraft((p) => ({ ...p, company: { ...p.company, parentTagline: v } }))
                }
              />
              <InputField
                label="Sub-Brand Name"
                value={draft.company.subBrandName}
                onChange={(v) =>
                  mutateDraft((p) => ({ ...p, company: { ...p.company, subBrandName: v } }))
                }
              />
              <InputField
                label="Sub-Brand Header Subtitle"
                value={draft.company.subBrandSubtitle}
                onChange={(v) =>
                  mutateDraft((p) => ({ ...p, company: { ...p.company, subBrandSubtitle: v } }))
                }
              />
            </div>
            <InputField
              label="Tiles Crafts Footer Tagline"
              value={draft.company.footerTaglineTilesCrafts}
              onChange={(v) =>
                mutateDraft((p) => ({
                  ...p,
                  company: { ...p.company, footerTaglineTilesCrafts: v },
                }))
              }
            />
          </div>

          <div className="bg-white border border-[#271316]/12 p-6 space-y-4">
            <h3 className="font-serif text-2xl text-[#271316] font-normal">
              Contact Information &amp; Hours
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <InputField
                label="Primary Phone"
                value={draft.company.phonePrimary}
                onChange={(v) =>
                  mutateDraft((p) => ({ ...p, company: { ...p.company, phonePrimary: v } }))
                }
              />
              <InputField
                label="Secondary Phone"
                value={draft.company.phoneSecondary}
                onChange={(v) =>
                  mutateDraft((p) => ({ ...p, company: { ...p.company, phoneSecondary: v } }))
                }
              />
              <InputField
                label="WhatsApp Number (international digits e.g. 923367121712)"
                value={draft.company.whatsappDigits}
                onChange={(v) =>
                  mutateDraft((p) => ({ ...p, company: { ...p.company, whatsappDigits: v } }))
                }
              />
            </div>
            <InputField
              label="Office Address"
              value={draft.company.address}
              multiline
              rows={2}
              onChange={(v) =>
                mutateDraft((p) => ({ ...p, company: { ...p.company, address: v } }))
              }
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputField
                label="Compact Hours (Forms & Contact Sidebar)"
                value={draft.company.hours}
                onChange={(v) =>
                  mutateDraft((p) => ({ ...p, company: { ...p.company, hours: v } }))
                }
              />
              <InputField
                label="Footer Working Hours Lines (one per line)"
                value={draft.company.workingHoursLines.join('\n')}
                multiline
                rows={3}
                onChange={(v) =>
                  mutateDraft((p) => ({
                    ...p,
                    company: {
                      ...p.company,
                      workingHoursLines: v.split('\n').filter((l) => l.trim() !== ''),
                    },
                  }))
                }
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputField
                label="Tiles Crafts Copyright Line"
                value={draft.company.copyrightTilesCrafts}
                onChange={(v) =>
                  mutateDraft((p) => ({
                    ...p,
                    company: { ...p.company, copyrightTilesCrafts: v },
                  }))
                }
              />
              <InputField
                label="LAALDEEN & SON'S Copyright Line"
                value={draft.company.copyrightLaaldeen}
                onChange={(v) =>
                  mutateDraft((p) => ({
                    ...p,
                    company: { ...p.company, copyrightLaaldeen: v },
                  }))
                }
              />
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: TILES CRAFTS HOME, PORTFOLIO, ABOUT & TEAM */}
      {section === 'tiles-home' && (
        <div className="space-y-6">
          {/* Hero */}
          <div className="bg-white border border-[#271316]/12 p-6 space-y-4">
            <h3 className="font-serif text-2xl text-[#271316] font-normal">
              Tiles Crafts Hero Banner
            </h3>
            <MediaUploadField
              label="Hero Background Photo"
              value={draft.tilesHome.heroImage}
              token={token}
              allowClear={false}
              onChange={(url) =>
                mutateDraft((p) => ({ ...p, tilesHome: { ...p.tilesHome, heroImage: url } }))
              }
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputField
                label="Hero Eyebrow"
                value={draft.tilesHome.heroEyebrow}
                onChange={(v) =>
                  mutateDraft((p) => ({ ...p, tilesHome: { ...p.tilesHome, heroEyebrow: v } }))
                }
              />
              <InputField
                label="Services Section Heading"
                value={draft.tilesHome.servicesSectionTitle}
                onChange={(v) =>
                  mutateDraft((p) => ({
                    ...p,
                    tilesHome: { ...p.tilesHome, servicesSectionTitle: v },
                  }))
                }
              />
            </div>
            <InputField
              label="Hero Headline"
              value={draft.tilesHome.heroTitle}
              onChange={(v) =>
                mutateDraft((p) => ({ ...p, tilesHome: { ...p.tilesHome, heroTitle: v } }))
              }
            />
            <InputField
              label="Hero Subtitle"
              value={draft.tilesHome.heroSubtitle}
              multiline
              rows={2}
              onChange={(v) =>
                mutateDraft((p) => ({ ...p, tilesHome: { ...p.tilesHome, heroSubtitle: v } }))
              }
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputField
                label="Primary Button Label"
                value={draft.tilesHome.primaryCtaLabel}
                onChange={(v) =>
                  mutateDraft((p) => ({
                    ...p,
                    tilesHome: { ...p.tilesHome, primaryCtaLabel: v },
                  }))
                }
              />
              <InputField
                label="Secondary Button Label"
                value={draft.tilesHome.secondaryCtaLabel}
                onChange={(v) =>
                  mutateDraft((p) => ({
                    ...p,
                    tilesHome: { ...p.tilesHome, secondaryCtaLabel: v },
                  }))
                }
              />
            </div>
            <InputField
              label="3 Capability Badges (one per line)"
              value={draft.tilesHome.capabilities.join('\n')}
              multiline
              rows={3}
              onChange={(v) =>
                mutateDraft((p) => ({
                  ...p,
                  tilesHome: {
                    ...p.tilesHome,
                    capabilities: v.split('\n').filter((l) => l.trim() !== ''),
                  },
                }))
              }
            />
          </div>

          {/* Seamless Feature Banner & Pre-footer CTA */}
          <div className="bg-white border border-[#271316]/12 p-6 space-y-4">
            <h3 className="font-serif text-2xl text-[#271316] font-normal">
              Large Format Feature Banner &amp; CTA
            </h3>
            <MediaUploadField
              label="Feature Banner Background Photo"
              value={draft.tilesHome.bannerImage}
              token={token}
              allowClear={false}
              onChange={(url) =>
                mutateDraft((p) => ({ ...p, tilesHome: { ...p.tilesHome, bannerImage: url } }))
              }
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputField
                label="Banner Eyebrow"
                value={draft.tilesHome.bannerEyebrow}
                onChange={(v) =>
                  mutateDraft((p) => ({
                    ...p,
                    tilesHome: { ...p.tilesHome, bannerEyebrow: v },
                  }))
                }
              />
              <InputField
                label="Banner Button Label"
                value={draft.tilesHome.bannerCtaLabel}
                onChange={(v) =>
                  mutateDraft((p) => ({
                    ...p,
                    tilesHome: { ...p.tilesHome, bannerCtaLabel: v },
                  }))
                }
              />
            </div>
            <InputField
              label="Banner Title"
              value={draft.tilesHome.bannerTitle}
              onChange={(v) =>
                mutateDraft((p) => ({ ...p, tilesHome: { ...p.tilesHome, bannerTitle: v } }))
              }
            />
            <InputField
              label="Banner Description"
              value={draft.tilesHome.bannerDescription}
              multiline
              rows={2}
              onChange={(v) =>
                mutateDraft((p) => ({
                  ...p,
                  tilesHome: { ...p.tilesHome, bannerDescription: v },
                }))
              }
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#271316]/10">
              <InputField
                label="Pre-Footer CTA Headline"
                value={draft.tilesHome.preFooterHeadline}
                onChange={(v) =>
                  mutateDraft((p) => ({
                    ...p,
                    tilesHome: { ...p.tilesHome, preFooterHeadline: v },
                  }))
                }
              />
              <InputField
                label="Pre-Footer Button Label"
                value={draft.tilesHome.preFooterButtonLabel}
                onChange={(v) =>
                  mutateDraft((p) => ({
                    ...p,
                    tilesHome: { ...p.tilesHome, preFooterButtonLabel: v },
                  }))
                }
              />
            </div>
          </div>

          {/* Portfolio Projects CRUD */}
          <div className="bg-white border border-[#271316]/12 p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-serif text-2xl text-[#271316] font-normal">
                  Completed Projects Portfolio ({draft.tilesHome.portfolioProjects.length})
                </h3>
                <p className="text-xs text-[#66585A]">
                  Add completed project case studies with photos to display on Home &amp; Projects pages.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  mutateDraft((p) => ({
                    ...p,
                    tilesHome: {
                      ...p.tilesHome,
                      portfolioProjects: [
                        {
                          id: `proj-${Date.now()}`,
                          title: 'New Completed Residence',
                          location: 'Islamabad',
                          category: 'Porcelain Slabs',
                          year: '2026',
                          summary: 'Full floor and bathroom architectural surface finishing.',
                          image: DEFAULT_IMAGES.heroInterior,
                        },
                        ...p.tilesHome.portfolioProjects,
                      ],
                    },
                  }))
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#681420] text-white rounded-[3px] self-start"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Project</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputField
                label="Portfolio Heading"
                value={draft.tilesHome.portfolioTitle}
                onChange={(v) =>
                  mutateDraft((p) => ({
                    ...p,
                    tilesHome: { ...p.tilesHome, portfolioTitle: v },
                  }))
                }
              />
              <InputField
                label="Empty State Title (when 0 projects)"
                value={draft.tilesHome.portfolioEmptyTitle}
                onChange={(v) =>
                  mutateDraft((p) => ({
                    ...p,
                    tilesHome: { ...p.tilesHome, portfolioEmptyTitle: v },
                  }))
                }
              />
            </div>

            {draft.tilesHome.portfolioProjects.map((proj, idx) => (
              <div
                key={proj.id}
                className="border border-[#271316]/15 bg-[#FCFBF9] p-4 space-y-4"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[#271316]/10 pb-2">
                  <strong className="text-xs text-[#771926]">{proj.title || 'Untitled Project'}</strong>
                  <button
                    type="button"
                    onClick={() =>
                      mutateDraft((p) => ({
                        ...p,
                        tilesHome: {
                          ...p.tilesHome,
                          portfolioProjects: p.tilesHome.portfolioProjects.filter(
                            (_, i) => i !== idx
                          ),
                        },
                      }))
                    }
                    className="inline-flex items-center gap-1 text-xs text-[#9E1B2B] hover:underline"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
                <MediaUploadField
                  label="Project Photo"
                  value={proj.image}
                  token={token}
                  onChange={(url) =>
                    mutateDraft((p) => ({
                      ...p,
                      tilesHome: {
                        ...p.tilesHome,
                        portfolioProjects: p.tilesHome.portfolioProjects.map((item, i) =>
                          i === idx ? { ...item, image: url } : item
                        ),
                      },
                    }))
                  }
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <InputField
                    label="Title"
                    value={proj.title}
                    onChange={(v) =>
                      mutateDraft((p) => ({
                        ...p,
                        tilesHome: {
                          ...p.tilesHome,
                          portfolioProjects: p.tilesHome.portfolioProjects.map((item, i) =>
                            i === idx ? { ...item, title: v } : item
                          ),
                        },
                      }))
                    }
                  />
                  <InputField
                    label="Category"
                    value={proj.category}
                    onChange={(v) =>
                      mutateDraft((p) => ({
                        ...p,
                        tilesHome: {
                          ...p.tilesHome,
                          portfolioProjects: p.tilesHome.portfolioProjects.map((item, i) =>
                            i === idx ? { ...item, category: v } : item
                          ),
                        },
                      }))
                    }
                  />
                  <InputField
                    label="Location"
                    value={proj.location}
                    onChange={(v) =>
                      mutateDraft((p) => ({
                        ...p,
                        tilesHome: {
                          ...p.tilesHome,
                          portfolioProjects: p.tilesHome.portfolioProjects.map((item, i) =>
                            i === idx ? { ...item, location: v } : item
                          ),
                        },
                      }))
                    }
                  />
                  <InputField
                    label="Year"
                    value={proj.year}
                    onChange={(v) =>
                      mutateDraft((p) => ({
                        ...p,
                        tilesHome: {
                          ...p.tilesHome,
                          portfolioProjects: p.tilesHome.portfolioProjects.map((item, i) =>
                            i === idx ? { ...item, year: v } : item
                          ),
                        },
                      }))
                    }
                  />
                </div>
                <InputField
                  label="Project Summary"
                  value={proj.summary}
                  multiline
                  rows={2}
                  onChange={(v) =>
                    mutateDraft((p) => ({
                      ...p,
                      tilesHome: {
                        ...p.tilesHome,
                        portfolioProjects: p.tilesHome.portfolioProjects.map((item, i) =>
                          i === idx ? { ...item, summary: v } : item
                        ),
                      },
                    }))
                  }
                />
              </div>
            ))}
          </div>

          {/* About Tiles Crafts + Team Members */}
          <div className="bg-white border border-[#271316]/12 p-6 space-y-5">
            <h3 className="font-serif text-2xl text-[#271316] font-normal">
              Tiles Crafts About, Team &amp; Inquiry Pages
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputField
                label="About Page Headline"
                value={draft.tilesHome.aboutHeadline}
                onChange={(v) =>
                  mutateDraft((p) => ({
                    ...p,
                    tilesHome: { ...p.tilesHome, aboutHeadline: v },
                  }))
                }
              />
              <InputField
                label="Why Choose Us Title"
                value={draft.tilesHome.whyChooseUsTitle}
                onChange={(v) =>
                  mutateDraft((p) => ({
                    ...p,
                    tilesHome: { ...p.tilesHome, whyChooseUsTitle: v },
                  }))
                }
              />
            </div>
            <InputField
              label="About Page Summary"
              value={draft.tilesHome.aboutSummary}
              multiline
              rows={2}
              onChange={(v) =>
                mutateDraft((p) => ({
                  ...p,
                  tilesHome: { ...p.tilesHome, aboutSummary: v },
                }))
              }
            />
            <InputField
              label="Why Choose Us Bullet Points (one per line)"
              value={draft.tilesHome.whyChooseUsPoints.join('\n')}
              multiline
              rows={3}
              onChange={(v) =>
                mutateDraft((p) => ({
                  ...p,
                  tilesHome: {
                    ...p.tilesHome,
                    whyChooseUsPoints: v.split('\n').filter((l) => l.trim() !== ''),
                  },
                }))
              }
            />

            <div className="space-y-3 pt-2 border-t border-[#271316]/10">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#771926]">
                  Team Members ({draft.tilesHome.teamMembers.length})
                </h4>
                <button
                  type="button"
                  onClick={() =>
                    mutateDraft((p) => ({
                      ...p,
                      tilesHome: {
                        ...p.tilesHome,
                        teamMembers: [
                          ...p.tilesHome.teamMembers,
                          {
                            id: `member-${Date.now()}`,
                            name: 'Site Supervisor',
                            role: 'Senior Tile Technician',
                            phone: '',
                            bio: 'Specialist in laser-calibrated slab installation.',
                            photo: '',
                          },
                        ],
                      },
                    }))
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[#681420] text-white rounded-[3px]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Team Member</span>
                </button>
              </div>
              {draft.tilesHome.teamMembers.map((member, idx) => (
                <div
                  key={member.id}
                  className="border border-[#271316]/15 bg-[#FCFBF9] p-4 space-y-3"
                >
                  <div className="flex justify-between items-center">
                    <strong className="text-xs">{member.name || 'Member'}</strong>
                    <button
                      type="button"
                      onClick={() =>
                        mutateDraft((p) => ({
                          ...p,
                          tilesHome: {
                            ...p.tilesHome,
                            teamMembers: p.tilesHome.teamMembers.filter((_, i) => i !== idx),
                          },
                        }))
                      }
                      className="text-xs text-[#9E1B2B] hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                  <MediaUploadField
                    label="Photo"
                    value={member.photo}
                    token={token}
                    onChange={(url) =>
                      mutateDraft((p) => ({
                        ...p,
                        tilesHome: {
                          ...p.tilesHome,
                          teamMembers: p.tilesHome.teamMembers.map((m, i) =>
                            i === idx ? { ...m, photo: url } : m
                          ),
                        },
                      }))
                    }
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <InputField
                      label="Full Name"
                      value={member.name}
                      onChange={(v) =>
                        mutateDraft((p) => ({
                          ...p,
                          tilesHome: {
                            ...p.tilesHome,
                            teamMembers: p.tilesHome.teamMembers.map((m, i) =>
                              i === idx ? { ...m, name: v } : m
                            ),
                          },
                        }))
                      }
                    />
                    <InputField
                      label="Role"
                      value={member.role}
                      onChange={(v) =>
                        mutateDraft((p) => ({
                          ...p,
                          tilesHome: {
                            ...p.tilesHome,
                            teamMembers: p.tilesHome.teamMembers.map((m, i) =>
                              i === idx ? { ...m, role: v } : m
                            ),
                          },
                        }))
                      }
                    />
                    <InputField
                      label="Phone (Optional)"
                      value={member.phone}
                      onChange={(v) =>
                        mutateDraft((p) => ({
                          ...p,
                          tilesHome: {
                            ...p.tilesHome,
                            teamMembers: p.tilesHome.teamMembers.map((m, i) =>
                              i === idx ? { ...m, phone: v } : m
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                  <InputField
                    label="Short Bio"
                    value={member.bio}
                    multiline
                    rows={2}
                    onChange={(v) =>
                      mutateDraft((p) => ({
                        ...p,
                        tilesHome: {
                          ...p.tilesHome,
                          teamMembers: p.tilesHome.teamMembers.map((m, i) =>
                            i === idx ? { ...m, bio: v } : m
                          ),
                        },
                      }))
                    }
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[#271316]/10">
              <div className="space-y-3">
                <InputField
                  label="Tile Fixing Rates Page Headline"
                  value={draft.tilesHome.ratesHeadline}
                  onChange={(v) =>
                    mutateDraft((p) => ({
                      ...p,
                      tilesHome: { ...p.tilesHome, ratesHeadline: v },
                    }))
                  }
                />
                <InputField
                  label="Tile Fixing Rates Summary"
                  value={draft.tilesHome.ratesSummary}
                  multiline
                  rows={2}
                  onChange={(v) =>
                    mutateDraft((p) => ({
                      ...p,
                      tilesHome: { ...p.tilesHome, ratesSummary: v },
                    }))
                  }
                />
              </div>
              <div className="space-y-3">
                <InputField
                  label="For Professionals Headline"
                  value={draft.tilesHome.professionalsHeadline}
                  onChange={(v) =>
                    mutateDraft((p) => ({
                      ...p,
                      tilesHome: { ...p.tilesHome, professionalsHeadline: v },
                    }))
                  }
                />
                <InputField
                  label="For Professionals Summary"
                  value={draft.tilesHome.professionalsSummary}
                  multiline
                  rows={2}
                  onChange={(v) =>
                    mutateDraft((p) => ({
                      ...p,
                      tilesHome: { ...p.tilesHome, professionalsSummary: v },
                    }))
                  }
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: TILES CRAFTS SERVICES CRUD */}
      {section === 'tiles-services' && (
        <div className="space-y-4">
          <div className="bg-white border border-[#271316]/12 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-serif text-2xl text-[#271316] font-normal">
                Tiles Crafts Services ({draft.tilesServices.length})
              </h3>
              <p className="text-xs text-[#66585A]">
                Add, reorder, edit specifications, upload photos, or delete installation services.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                mutateDraft((p) => {
                  const nextNum = String(p.tilesServices.length + 1).padStart(2, '0');
                  return {
                    ...p,
                    tilesServices: [
                      ...p.tilesServices,
                      {
                        slug: `custom-service-${Date.now()}`,
                        index: nextNum,
                        title: 'New Tile Installation Service',
                        shortDesc: 'Precision tile & stone finishing solution.',
                        fullDesc: 'Detailed site survey, laser layout, and durable execution.',
                        image: DEFAULT_IMAGES.floorMarble,
                        featuredInPakistanGrid: false,
                        specifications: ['Laser level verification', 'Two-part epoxy finish'],
                      },
                    ],
                  };
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#681420] text-white rounded-[3px] self-start"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Service</span>
            </button>
          </div>

          {draft.tilesServices.map((svc, idx) => (
            <div key={`${svc.slug}-${idx}`} className="bg-white border border-[#271316]/12 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#271316]/10 pb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[#771926] tabular-nums">
                    #{svc.index}
                  </span>
                  <h4 className="font-serif text-xl text-[#271316] font-normal">{svc.title}</h4>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Move service up"
                    onClick={() =>
                      mutateDraft((p) => ({
                        ...p,
                        tilesServices: swapItems(p.tilesServices, idx, -1),
                      }))
                    }
                    className="p-1.5 border border-[#271316]/15 text-[#66585A] hover:text-[#271316]"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Move service down"
                    onClick={() =>
                      mutateDraft((p) => ({
                        ...p,
                        tilesServices: swapItems(p.tilesServices, idx, 1),
                      }))
                    }
                    className="p-1.5 border border-[#271316]/15 text-[#66585A] hover:text-[#271316]"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      mutateDraft((p) => ({
                        ...p,
                        tilesServices: p.tilesServices.filter((_, i) => i !== idx),
                      }))
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#271316]/15 text-xs text-[#9E1B2B] hover:border-[#9E1B2B]/40"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>

              <MediaUploadField
                label="Service Card Photo"
                value={svc.image}
                token={token}
                onChange={(url) =>
                  mutateDraft((p) => ({
                    ...p,
                    tilesServices: p.tilesServices.map((item, i) =>
                      i === idx ? { ...item, image: url } : item
                    ),
                  }))
                }
              />

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <InputField
                  label="Index No."
                  value={svc.index}
                  onChange={(v) =>
                    mutateDraft((p) => ({
                      ...p,
                      tilesServices: p.tilesServices.map((item, i) =>
                        i === idx ? { ...item, index: v } : item
                      ),
                    }))
                  }
                />
                <div className="sm:col-span-2">
                  <InputField
                    label="Service Title"
                    value={svc.title}
                    onChange={(v) =>
                      mutateDraft((p) => ({
                        ...p,
                        tilesServices: p.tilesServices.map((item, i) =>
                          i === idx ? { ...item, title: v } : item
                        ),
                      }))
                    }
                  />
                </div>
                <InputField
                  label="URL Slug"
                  value={svc.slug}
                  onChange={(v) =>
                    mutateDraft((p) => ({
                      ...p,
                      tilesServices: p.tilesServices.map((item, i) =>
                        i === idx ? { ...item, slug: slugifyText(v, item.slug) } : item
                      ),
                    }))
                  }
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-[#271316]">
                <input
                  type="checkbox"
                  checked={svc.featuredInPakistanGrid}
                  onChange={(e) =>
                    mutateDraft((p) => ({
                      ...p,
                      tilesServices: p.tilesServices.map((item, i) =>
                        i === idx ? { ...item, featuredInPakistanGrid: e.target.checked } : item
                      ),
                    }))
                  }
                  className="accent-[#681420]"
                />
                <span>Show in top &ldquo;Tile fixing services in Pakistan&rdquo; featured grid</span>
              </label>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                  label="Short Card Description"
                  value={svc.shortDesc}
                  multiline
                  rows={2}
                  onChange={(v) =>
                    mutateDraft((p) => ({
                      ...p,
                      tilesServices: p.tilesServices.map((item, i) =>
                        i === idx ? { ...item, shortDesc: v } : item
                      ),
                    }))
                  }
                />
                <InputField
                  label="Full Detail Page Description"
                  value={svc.fullDesc}
                  multiline
                  rows={2}
                  onChange={(v) =>
                    mutateDraft((p) => ({
                      ...p,
                      tilesServices: p.tilesServices.map((item, i) =>
                        i === idx ? { ...item, fullDesc: v } : item
                      ),
                    }))
                  }
                />
              </div>

              <InputField
                label="Technical Standards (one per line)"
                value={svc.specifications.join('\n')}
                multiline
                rows={3}
                onChange={(v) =>
                  mutateDraft((p) => ({
                    ...p,
                    tilesServices: p.tilesServices.map((item, i) =>
                      i === idx
                        ? {
                            ...item,
                            specifications: v.split('\n').filter((line) => line.trim() !== ''),
                          }
                        : item
                    ),
                  }))
                }
              />
            </div>
          ))}
        </div>
      )}

      {/* SECTION 4: TILES COLLECTION CRUD */}
      {section === 'tiles-collection' && (
        <div className="space-y-4">
          <div className="bg-white border border-[#271316]/12 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="font-serif text-2xl text-[#271316] font-normal">
                Tiles Collection ({draft.tileCollection.length})
              </h3>
              <p className="text-xs text-[#66585A]">
                Manage floor, bathroom, feature wall, and outdoor tile listings.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter tiles by category"
                value={tileFilter}
                onChange={(e) => setTileFilter(e.target.value)}
                className="px-3 py-2 text-xs bg-[#FCFBF9] border border-[#271316]/20"
              >
                <option value="All">All Categories</option>
                {TILE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() =>
                  mutateDraft((p) => ({
                    ...p,
                    tileCollection: [
                      {
                        slug: `tile-${Date.now()}`,
                        title: 'New Porcelain Tile',
                        category: 'Interior Floors',
                        tags: ['Porcelain Tiles'],
                        description: 'Architectural rectified porcelain surface.',
                        image: DEFAULT_IMAGES.floorMarble,
                        dimensions: '60 × 120 cm',
                        finish: 'Satin Matte Rectified',
                        recommendedSpaces: 'Lounges, Corridors',
                        swatchGradient: 'linear-gradient(135deg, #efe7da 0%, #dccbb2 100%)',
                      },
                      ...p.tileCollection,
                    ],
                  }))
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#681420] text-white rounded-[3px]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Tile Material</span>
              </button>
            </div>
          </div>

          {visibleTiles.map(({ item: tile, idx }) => (
            <div key={`${tile.slug}-${idx}`} className="bg-white border border-[#271316]/12 p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-[#271316]/10 pb-2">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#771926] font-medium">
                    {tile.category}
                  </span>
                  <h4 className="font-serif text-xl text-[#271316] font-normal">{tile.title}</h4>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    mutateDraft((p) => ({
                      ...p,
                      tileCollection: p.tileCollection.filter((_, i) => i !== idx),
                    }))
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#271316]/15 text-xs text-[#9E1B2B] hover:border-[#9E1B2B]/40"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>

              <MediaUploadField
                label="Tile Surface Photo"
                value={tile.image}
                token={token}
                onChange={(url) =>
                  mutateDraft((p) => ({
                    ...p,
                    tileCollection: p.tileCollection.map((t, i) =>
                      i === idx ? { ...t, image: url } : t
                    ),
                  }))
                }
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <InputField
                  label="Tile Name"
                  value={tile.title}
                  onChange={(v) =>
                    mutateDraft((p) => ({
                      ...p,
                      tileCollection: p.tileCollection.map((t, i) =>
                        i === idx ? { ...t, title: v } : t
                      ),
                    }))
                  }
                />
                <label className="block">
                  <span className="block text-xs font-medium text-[#271316] mb-1">
                    Space Category
                  </span>
                  <select
                    value={tile.category}
                    onChange={(e) =>
                      mutateDraft((p) => ({
                        ...p,
                        tileCollection: p.tileCollection.map((t, i) =>
                          i === idx ? { ...t, category: e.target.value as TileCategory } : t
                        ),
                      }))
                    }
                    className="w-full px-3 py-2 text-xs bg-[#FCFBF9] border border-[#271316]/15"
                  >
                    {TILE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
                <InputField
                  label="URL Slug"
                  value={tile.slug}
                  onChange={(v) =>
                    mutateDraft((p) => ({
                      ...p,
                      tileCollection: p.tileCollection.map((t, i) =>
                        i === idx ? { ...t, slug: slugifyText(v, t.slug) } : t
                      ),
                    }))
                  }
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <InputField
                  label="Dimensions"
                  value={tile.dimensions}
                  onChange={(v) =>
                    mutateDraft((p) => ({
                      ...p,
                      tileCollection: p.tileCollection.map((t, i) =>
                        i === idx ? { ...t, dimensions: v } : t
                      ),
                    }))
                  }
                />
                <InputField
                  label="Finish"
                  value={tile.finish}
                  onChange={(v) =>
                    mutateDraft((p) => ({
                      ...p,
                      tileCollection: p.tileCollection.map((t, i) =>
                        i === idx ? { ...t, finish: v } : t
                      ),
                    }))
                  }
                />
                <InputField
                  label="Recommended Spaces"
                  value={tile.recommendedSpaces}
                  onChange={(v) =>
                    mutateDraft((p) => ({
                      ...p,
                      tileCollection: p.tileCollection.map((t, i) =>
                        i === idx ? { ...t, recommendedSpaces: v } : t
                      ),
                    }))
                  }
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <InputField
                  label="Tags (comma-separated e.g. Porcelain Tiles, Marble Look Tiles)"
                  value={tile.tags.join(', ')}
                  onChange={(v) =>
                    mutateDraft((p) => ({
                      ...p,
                      tileCollection: p.tileCollection.map((t, i) =>
                        i === idx
                          ? {
                              ...t,
                              tags: v
                                .split(',')
                                .map((tag) => tag.trim())
                                .filter(Boolean),
                            }
                          : t
                      ),
                    }))
                  }
                />
                <InputField
                  label="Short Description"
                  value={tile.description}
                  onChange={(v) =>
                    mutateDraft((p) => ({
                      ...p,
                      tileCollection: p.tileCollection.map((t, i) =>
                        i === idx ? { ...t, description: v } : t
                      ),
                    }))
                  }
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SECTION 5: SHOWCASE MEDIA & PROCESS STEPS */}
      {section === 'media-process' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#271316]/12 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-serif text-2xl text-[#271316] font-normal">
                  On-Site Video &amp; Photo Showcase ({draft.showcaseMedia.length})
                </h3>
                <p className="text-xs text-[#66585A]">
                  Edit technical inspection items, video flags, and photographs.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  mutateDraft((p) => ({
                    ...p,
                    showcaseMedia: [
                      ...p.showcaseMedia,
                      {
                        id: `media-${Date.now()}`,
                        category: 'Laser & Substrate Audit',
                        title: 'New Site Inspection Media',
                        summary: 'On-site installation verification photo.',
                        image: DEFAULT_IMAGES.laserInstall,
                        isVideo: false,
                        actionLabel: 'Inspect Details',
                        technicalNotes: ['Verified laser plumb within ±1.5 mm'],
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#681420] text-white rounded-[3px] self-start"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Showcase Item</span>
              </button>
            </div>

            {draft.showcaseMedia.map((media, idx) => (
              <div key={media.id} className="border border-[#271316]/15 bg-[#FCFBF9] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <strong className="text-xs text-[#771926]">{media.title}</strong>
                  <button
                    type="button"
                    onClick={() =>
                      mutateDraft((p) => ({
                        ...p,
                        showcaseMedia: p.showcaseMedia.filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-xs text-[#9E1B2B] hover:underline"
                  >
                    Delete
                  </button>
                </div>
                <MediaUploadField
                  label="Thumbnail / Media Photo"
                  value={media.image ?? ''}
                  token={token}
                  onChange={(url) =>
                    mutateDraft((p) => ({
                      ...p,
                      showcaseMedia: p.showcaseMedia.map((m, i) =>
                        i === idx ? { ...m, image: url } : m
                      ),
                    }))
                  }
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <InputField
                    label="Title"
                    value={media.title}
                    onChange={(v) =>
                      mutateDraft((p) => ({
                        ...p,
                        showcaseMedia: p.showcaseMedia.map((m, i) =>
                          i === idx ? { ...m, title: v } : m
                        ),
                      }))
                    }
                  />
                  <label className="block">
                    <span className="block text-xs font-medium text-[#271316] mb-1">
                      Category
                    </span>
                    <select
                      value={media.category}
                      onChange={(e) =>
                        mutateDraft((p) => ({
                          ...p,
                          showcaseMedia: p.showcaseMedia.map((m, i) =>
                            i === idx
                              ? { ...m, category: e.target.value as ShowcaseCategory }
                              : m
                          ),
                        }))
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-[#271316]/15"
                    >
                      {SHOWCASE_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <label className="inline-flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={Boolean(media.isVideo)}
                    onChange={(e) =>
                      mutateDraft((p) => ({
                        ...p,
                        showcaseMedia: p.showcaseMedia.map((m, i) =>
                          i === idx
                            ? {
                                ...m,
                                isVideo: e.target.checked,
                                actionLabel: e.target.checked
                                  ? 'Watch Full Video'
                                  : 'Inspect Details',
                              }
                            : m
                        ),
                      }))
                    }
                    className="accent-[#681420]"
                  />
                  <span>Display as Video Reel card</span>
                </label>
                <InputField
                  label="Summary"
                  value={media.summary}
                  onChange={(v) =>
                    mutateDraft((p) => ({
                      ...p,
                      showcaseMedia: p.showcaseMedia.map((m, i) =>
                        i === idx ? { ...m, summary: v } : m
                      ),
                    }))
                  }
                />
                <InputField
                  label="Technical Notes (one per line)"
                  value={media.technicalNotes.join('\n')}
                  multiline
                  rows={2}
                  onChange={(v) =>
                    mutateDraft((p) => ({
                      ...p,
                      showcaseMedia: p.showcaseMedia.map((m, i) =>
                        i === idx
                          ? {
                              ...m,
                              technicalNotes: v
                                .split('\n')
                                .filter((line) => line.trim() !== ''),
                            }
                          : m
                      ),
                    }))
                  }
                />
              </div>
            ))}
          </div>

          <div className="bg-white border border-[#271316]/12 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl text-[#271316] font-normal">
                Installation Process Steps ({draft.processSteps.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  mutateDraft((p) => ({
                    ...p,
                    processSteps: [
                      ...p.processSteps,
                      {
                        step: String(p.processSteps.length + 1).padStart(2, '0'),
                        title: 'New Stage',
                        description: 'Quality verification stage.',
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#681420] text-white rounded-[3px]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Step</span>
              </button>
            </div>
            {draft.processSteps.map((step, idx) => (
              <div key={`${step.step}-${idx}`} className="border border-[#271316]/15 bg-[#FCFBF9] p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <strong className="text-xs text-[#771926]">
                    Step {step.step}: {step.title}
                  </strong>
                  <button
                    type="button"
                    onClick={() =>
                      mutateDraft((p) => ({
                        ...p,
                        processSteps: p.processSteps.filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-xs text-[#9E1B2B] hover:underline"
                  >
                    Delete
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <InputField
                    label="Step Number"
                    value={step.step}
                    onChange={(v) =>
                      mutateDraft((p) => ({
                        ...p,
                        processSteps: p.processSteps.map((s, i) =>
                          i === idx ? { ...s, step: v } : s
                        ),
                      }))
                    }
                  />
                  <div className="sm:col-span-2">
                    <InputField
                      label="Step Title"
                      value={step.title}
                      onChange={(v) =>
                        mutateDraft((p) => ({
                          ...p,
                          processSteps: p.processSteps.map((s, i) =>
                            i === idx ? { ...s, title: v } : s
                          ),
                        }))
                      }
                    />
                  </div>
                </div>
                <InputField
                  label="Step Description"
                  value={step.description}
                  onChange={(v) =>
                    mutateDraft((p) => ({
                      ...p,
                      processSteps: p.processSteps.map((s, i) =>
                        i === idx ? { ...s, description: v } : s
                      ),
                    }))
                  }
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 6: CITIES & LEGAL */}
      {section === 'cities-legal' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#271316]/12 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl text-[#271316] font-normal">
                Cities Served ({draft.cities.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  mutateDraft((p) => ({
                    ...p,
                    cities: [
                      ...p.cities,
                      {
                        slug: `city-${Date.now()}`,
                        city: 'Multan',
                        headline: 'Tile Fixing in Multan',
                        summary: 'Residential and commercial porcelain slab fixing across Multan.',
                        areasServed: ['DHA Multan', 'Model Town', 'Cantt'],
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#681420] text-white rounded-[3px]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add City</span>
              </button>
            </div>

            {draft.cities.map((city, idx) => (
              <div key={`${city.slug}-${idx}`} className="border border-[#271316]/15 bg-[#FCFBF9] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <strong className="text-xs text-[#771926]">{city.city}</strong>
                  <button
                    type="button"
                    onClick={() =>
                      mutateDraft((p) => ({
                        ...p,
                        cities: p.cities.filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-xs text-[#9E1B2B] hover:underline"
                  >
                    Delete
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <InputField
                    label="City Name"
                    value={city.city}
                    onChange={(v) =>
                      mutateDraft((p) => ({
                        ...p,
                        cities: p.cities.map((c, i) => (i === idx ? { ...c, city: v } : c)),
                      }))
                    }
                  />
                  <InputField
                    label="URL Slug"
                    value={city.slug}
                    onChange={(v) =>
                      mutateDraft((p) => ({
                        ...p,
                        cities: p.cities.map((c, i) =>
                          i === idx ? { ...c, slug: slugifyText(v, c.slug) } : c
                        ),
                      }))
                    }
                  />
                  <InputField
                    label="Page Headline"
                    value={city.headline}
                    onChange={(v) =>
                      mutateDraft((p) => ({
                        ...p,
                        cities: p.cities.map((c, i) => (i === idx ? { ...c, headline: v } : c)),
                      }))
                    }
                  />
                </div>
                <InputField
                  label="Summary"
                  value={city.summary}
                  multiline
                  rows={2}
                  onChange={(v) =>
                    mutateDraft((p) => ({
                      ...p,
                      cities: p.cities.map((c, i) => (i === idx ? { ...c, summary: v } : c)),
                    }))
                  }
                />
                <InputField
                  label="Areas Served (one per line)"
                  value={city.areasServed.join('\n')}
                  multiline
                  rows={3}
                  onChange={(v) =>
                    mutateDraft((p) => ({
                      ...p,
                      cities: p.cities.map((c, i) =>
                        i === idx
                          ? {
                              ...c,
                              areasServed: v.split('\n').filter((line) => line.trim() !== ''),
                            }
                          : c
                      ),
                    }))
                  }
                />
              </div>
            ))}
          </div>

          <div className="bg-white border border-[#271316]/12 p-6 space-y-4">
            <h3 className="font-serif text-2xl text-[#271316] font-normal">
              Legal Pages (Privacy &amp; Terms)
            </h3>
            <InputField
              label="Privacy Policy Statement"
              value={draft.legal.privacyText}
              multiline
              rows={4}
              onChange={(v) =>
                mutateDraft((p) => ({ ...p, legal: { ...p.legal, privacyText: v } }))
              }
            />
            <InputField
              label="Terms & Conditions Statement"
              value={draft.legal.termsText}
              multiline
              rows={4}
              onChange={(v) =>
                mutateDraft((p) => ({ ...p, legal: { ...p.legal, termsText: v } }))
              }
            />
          </div>
        </div>
      )}

      {/* SECTION 7: LAALDEEN & SON'S PARENT BRAND */}
      {section === 'laaldeen' && (
        <div className="space-y-6">
          {/* Hero Slider */}
          <div className="bg-white border border-[#271316]/12 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl text-[#271316] font-normal">
                Parent Brand Hero Slides ({draft.laaldeen.heroSlides.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  mutateDraft((p) => ({
                    ...p,
                    laaldeen: {
                      ...p.laaldeen,
                      heroSlides: [
                        ...p.laaldeen.heroSlides,
                        {
                          id: `slide-${Date.now()}`,
                          headline: 'NEW ARCHITECTURAL\nVISION.',
                          subtitle: 'Precision design and turnkey engineering across Pakistan.',
                          image: DEFAULT_IMAGES.heroVilla,
                        },
                      ],
                    },
                  }))
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#681420] text-white rounded-[3px]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Slide</span>
              </button>
            </div>
            {draft.laaldeen.heroSlides.map((slide, idx) => (
              <div key={slide.id} className="border border-[#271316]/15 bg-[#FCFBF9] p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <strong className="text-xs text-[#771926]">Slide #{idx + 1}</strong>
                  <button
                    type="button"
                    onClick={() =>
                      mutateDraft((p) => ({
                        ...p,
                        laaldeen: {
                          ...p.laaldeen,
                          heroSlides: p.laaldeen.heroSlides.filter((_, i) => i !== idx),
                        },
                      }))
                    }
                    className="text-xs text-[#9E1B2B] hover:underline"
                  >
                    Delete
                  </button>
                </div>
                <MediaUploadField
                  label="Slide Photo"
                  value={slide.image}
                  token={token}
                  onChange={(url) =>
                    mutateDraft((p) => ({
                      ...p,
                      laaldeen: {
                        ...p.laaldeen,
                        heroSlides: p.laaldeen.heroSlides.map((s, i) =>
                          i === idx ? { ...s, image: url } : s
                        ),
                      },
                    }))
                  }
                />
                <InputField
                  label="Headline"
                  value={slide.headline}
                  multiline
                  rows={2}
                  onChange={(v) =>
                    mutateDraft((p) => ({
                      ...p,
                      laaldeen: {
                        ...p.laaldeen,
                        heroSlides: p.laaldeen.heroSlides.map((s, i) =>
                          i === idx ? { ...s, headline: v } : s
                        ),
                      },
                    }))
                  }
                />
                <InputField
                  label="Subtitle"
                  value={slide.subtitle}
                  onChange={(v) =>
                    mutateDraft((p) => ({
                      ...p,
                      laaldeen: {
                        ...p.laaldeen,
                        heroSlides: p.laaldeen.heroSlides.map((s, i) =>
                          i === idx ? { ...s, subtitle: v } : s
                        ),
                      },
                    }))
                  }
                />
              </div>
            ))}
          </div>

          {/* Achievements + Value Pillars + About Company */}
          <div className="bg-white border border-[#271316]/12 p-6 space-y-4">
            <h3 className="font-serif text-2xl text-[#271316] font-normal">
              Value Pillars, Achievements &amp; About Company
            </h3>
            <InputField
              label="4 Value Pillars (one per line)"
              value={draft.laaldeen.valuePillars.join('\n')}
              multiline
              rows={3}
              onChange={(v) =>
                mutateDraft((p) => ({
                  ...p,
                  laaldeen: {
                    ...p.laaldeen,
                    valuePillars: v.split('\n').filter((l) => l.trim() !== ''),
                  },
                }))
              }
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {draft.laaldeen.achievements.map((metric, idx) => (
                <div key={idx} className="border border-[#271316]/12 bg-[#FCFBF9] p-3 space-y-2">
                  <InputField
                    label={`Counter #${idx + 1} Value`}
                    value={metric.value}
                    onChange={(v) =>
                      mutateDraft((p) => ({
                        ...p,
                        laaldeen: {
                          ...p.laaldeen,
                          achievements: p.laaldeen.achievements.map((a, i) =>
                            i === idx ? { ...a, value: v } : a
                          ),
                        },
                      }))
                    }
                  />
                  <InputField
                    label="Short Label"
                    value={metric.label}
                    onChange={(v) =>
                      mutateDraft((p) => ({
                        ...p,
                        laaldeen: {
                          ...p.laaldeen,
                          achievements: p.laaldeen.achievements.map((a, i) =>
                            i === idx ? { ...a, label: v } : a
                          ),
                        },
                      }))
                    }
                  />
                  <InputField
                    label="About Page Caption"
                    value={metric.aboutDetail}
                    onChange={(v) =>
                      mutateDraft((p) => ({
                        ...p,
                        laaldeen: {
                          ...p.laaldeen,
                          achievements: p.laaldeen.achievements.map((a, i) =>
                            i === idx ? { ...a, aboutDetail: v } : a
                          ),
                        },
                      }))
                    }
                  />
                </div>
              ))}
            </div>
            <MediaUploadField
              label="About Company Photo"
              value={draft.laaldeen.aboutImage}
              token={token}
              allowClear={false}
              onChange={(url) =>
                mutateDraft((p) => ({
                  ...p,
                  laaldeen: { ...p.laaldeen, aboutImage: url },
                }))
              }
            />
            <InputField
              label="About Company Headline"
              value={draft.laaldeen.aboutHeadline}
              onChange={(v) =>
                mutateDraft((p) => ({
                  ...p,
                  laaldeen: { ...p.laaldeen, aboutHeadline: v },
                }))
              }
            />
            <InputField
              label="Home About Summary"
              value={draft.laaldeen.aboutSummary}
              multiline
              rows={2}
              onChange={(v) =>
                mutateDraft((p) => ({
                  ...p,
                  laaldeen: { ...p.laaldeen, aboutSummary: v },
                }))
              }
            />
            <InputField
              label="/about Full Overview"
              value={draft.laaldeen.aboutExtendedSummary}
              multiline
              rows={3}
              onChange={(v) =>
                mutateDraft((p) => ({
                  ...p,
                  laaldeen: { ...p.laaldeen, aboutExtendedSummary: v },
                }))
              }
            />
          </div>

          {/* Parent Services */}
          <div className="bg-white border border-[#271316]/12 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl text-[#271316] font-normal">
                LAALDEEN &amp; SON&apos;S Services ({draft.laaldeen.services.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  mutateDraft((p) => ({
                    ...p,
                    laaldeen: {
                      ...p.laaldeen,
                      services: [
                        ...p.laaldeen.services,
                        {
                          slug: `laaldeen-service-${Date.now()}`,
                          title: 'New Construction Service',
                          description: 'Comprehensive engineering & supervision.',
                          image: DEFAULT_IMAGES.heroVilla,
                        },
                      ],
                    },
                  }))
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#681420] text-white rounded-[3px]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Service</span>
              </button>
            </div>
            {draft.laaldeen.services.map((svc, idx) => (
              <div key={`${svc.slug}-${idx}`} className="border border-[#271316]/15 bg-[#FCFBF9] p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <strong className="text-xs text-[#771926]">{svc.title}</strong>
                  <button
                    type="button"
                    onClick={() =>
                      mutateDraft((p) => ({
                        ...p,
                        laaldeen: {
                          ...p.laaldeen,
                          services: p.laaldeen.services.filter((_, i) => i !== idx),
                        },
                      }))
                    }
                    className="text-xs text-[#9E1B2B] hover:underline"
                  >
                    Delete
                  </button>
                </div>
                <MediaUploadField
                  label="Service Image"
                  value={svc.image}
                  token={token}
                  onChange={(url) =>
                    mutateDraft((p) => ({
                      ...p,
                      laaldeen: {
                        ...p.laaldeen,
                        services: p.laaldeen.services.map((s, i) =>
                          i === idx ? { ...s, image: url } : s
                        ),
                      },
                    }))
                  }
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <InputField
                    label="Title"
                    value={svc.title}
                    onChange={(v) =>
                      mutateDraft((p) => ({
                        ...p,
                        laaldeen: {
                          ...p.laaldeen,
                          services: p.laaldeen.services.map((s, i) =>
                            i === idx ? { ...s, title: v } : s
                          ),
                        },
                      }))
                    }
                  />
                  <InputField
                    label="Slug"
                    value={svc.slug}
                    onChange={(v) =>
                      mutateDraft((p) => ({
                        ...p,
                        laaldeen: {
                          ...p.laaldeen,
                          services: p.laaldeen.services.map((s, i) =>
                            i === idx ? { ...s, slug: slugifyText(v, s.slug) } : s
                          ),
                        },
                      }))
                    }
                  />
                </div>
                <InputField
                  label="Description"
                  value={svc.description}
                  multiline
                  rows={2}
                  onChange={(v) =>
                    mutateDraft((p) => ({
                      ...p,
                      laaldeen: {
                        ...p.laaldeen,
                        services: p.laaldeen.services.map((s, i) =>
                          i === idx ? { ...s, description: v } : s
                        ),
                      },
                    }))
                  }
                />
              </div>
            ))}
          </div>

          {/* Architectural Gallery */}
          <div className="bg-white border border-[#271316]/12 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl text-[#271316] font-normal">
                Architectural Gallery ({draft.laaldeen.gallery.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  mutateDraft((p) => ({
                    ...p,
                    laaldeen: {
                      ...p.laaldeen,
                      gallery: [
                        ...p.laaldeen.gallery,
                        {
                          id: `gal-${Date.now()}`,
                          title: 'New Gallery Showcase',
                          src: DEFAULT_IMAGES.heroInterior,
                        },
                      ],
                    },
                  }))
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#681420] text-white rounded-[3px]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Photo</span>
              </button>
            </div>
            {draft.laaldeen.gallery.map((gal, idx) => (
              <div key={gal.id} className="border border-[#271316]/15 bg-[#FCFBF9] p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <strong className="text-xs text-[#771926]">{gal.title}</strong>
                  <button
                    type="button"
                    onClick={() =>
                      mutateDraft((p) => ({
                        ...p,
                        laaldeen: {
                          ...p.laaldeen,
                          gallery: p.laaldeen.gallery.filter((_, i) => i !== idx),
                        },
                      }))
                    }
                    className="text-xs text-[#9E1B2B] hover:underline"
                  >
                    Delete
                  </button>
                </div>
                <MediaUploadField
                  label="Gallery Photo"
                  value={gal.src}
                  token={token}
                  onChange={(url) =>
                    mutateDraft((p) => ({
                      ...p,
                      laaldeen: {
                        ...p.laaldeen,
                        gallery: p.laaldeen.gallery.map((g, i) =>
                          i === idx ? { ...g, src: url } : g
                        ),
                      },
                    }))
                  }
                />
                <InputField
                  label="Caption / Title"
                  value={gal.title}
                  onChange={(v) =>
                    mutateDraft((p) => ({
                      ...p,
                      laaldeen: {
                        ...p.laaldeen,
                        gallery: p.laaldeen.gallery.map((g, i) =>
                          i === idx ? { ...g, title: v } : g
                        ),
                      },
                    }))
                  }
                />
              </div>
            ))}
          </div>

          {/* Leadership */}
          <div className="bg-white border border-[#271316]/12 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl text-[#271316] font-normal">
                Leadership Profiles ({draft.laaldeen.leadership.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  mutateDraft((p) => ({
                    ...p,
                    laaldeen: {
                      ...p.laaldeen,
                      leadership: [
                        ...p.laaldeen.leadership,
                        {
                          id: `leader-${Date.now()}`,
                          role: 'Director',
                          name: 'New Executive',
                          phone: '0339-7121712',
                          bio: 'Project operations & client delivery.',
                          photo: '',
                        },
                      ],
                    },
                  }))
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#681420] text-white rounded-[3px]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Leader</span>
              </button>
            </div>
            {draft.laaldeen.leadership.map((leader, idx) => (
              <div key={leader.id} className="border border-[#271316]/15 bg-[#FCFBF9] p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <strong className="text-xs text-[#771926]">
                    {leader.role} · {leader.name}
                  </strong>
                  <button
                    type="button"
                    onClick={() =>
                      mutateDraft((p) => ({
                        ...p,
                        laaldeen: {
                          ...p.laaldeen,
                          leadership: p.laaldeen.leadership.filter((_, i) => i !== idx),
                        },
                      }))
                    }
                    className="text-xs text-[#9E1B2B] hover:underline"
                  >
                    Delete
                  </button>
                </div>
                <MediaUploadField
                  label="Portrait Photo (Optional)"
                  value={leader.photo}
                  token={token}
                  onChange={(url) =>
                    mutateDraft((p) => ({
                      ...p,
                      laaldeen: {
                        ...p.laaldeen,
                        leadership: p.laaldeen.leadership.map((l, i) =>
                          i === idx ? { ...l, photo: url } : l
                        ),
                      },
                    }))
                  }
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <InputField
                    label="Role"
                    value={leader.role}
                    onChange={(v) =>
                      mutateDraft((p) => ({
                        ...p,
                        laaldeen: {
                          ...p.laaldeen,
                          leadership: p.laaldeen.leadership.map((l, i) =>
                            i === idx ? { ...l, role: v } : l
                          ),
                        },
                      }))
                    }
                  />
                  <InputField
                    label="Name"
                    value={leader.name}
                    onChange={(v) =>
                      mutateDraft((p) => ({
                        ...p,
                        laaldeen: {
                          ...p.laaldeen,
                          leadership: p.laaldeen.leadership.map((l, i) =>
                            i === idx ? { ...l, name: v } : l
                          ),
                        },
                      }))
                    }
                  />
                  <InputField
                    label="Phone"
                    value={leader.phone}
                    onChange={(v) =>
                      mutateDraft((p) => ({
                        ...p,
                        laaldeen: {
                          ...p.laaldeen,
                          leadership: p.laaldeen.leadership.map((l, i) =>
                            i === idx ? { ...l, phone: v } : l
                          ),
                        },
                      }))
                    }
                  />
                </div>
                <InputField
                  label="Biography"
                  value={leader.bio}
                  multiline
                  rows={2}
                  onChange={(v) =>
                    mutateDraft((p) => ({
                      ...p,
                      laaldeen: {
                        ...p.laaldeen,
                        leadership: p.laaldeen.leadership.map((l, i) =>
                          i === idx ? { ...l, bio: v } : l
                        ),
                      },
                    }))
                  }
                />
              </div>
            ))}
          </div>

          {/* News & Testimonials */}
          <div className="bg-white border border-[#271316]/12 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl text-[#271316] font-normal">
                News &amp; Field Notes ({draft.laaldeen.news.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  mutateDraft((p) => ({
                    ...p,
                    laaldeen: {
                      ...p.laaldeen,
                      news: [
                        {
                          id: `news-${Date.now()}`,
                          date: 'November 2026',
                          category: 'Project Update',
                          title: 'New Architectural Update',
                          excerpt: 'Summary of field progress and technical insights.',
                          image: '',
                        },
                        ...p.laaldeen.news,
                      ],
                    },
                  }))
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#681420] text-white rounded-[3px]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add News Post</span>
              </button>
            </div>
            {draft.laaldeen.news.map((post, idx) => (
              <div key={post.id} className="border border-[#271316]/15 bg-[#FCFBF9] p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <strong className="text-xs text-[#771926]">{post.title}</strong>
                  <button
                    type="button"
                    onClick={() =>
                      mutateDraft((p) => ({
                        ...p,
                        laaldeen: {
                          ...p.laaldeen,
                          news: p.laaldeen.news.filter((_, i) => i !== idx),
                        },
                      }))
                    }
                    className="text-xs text-[#9E1B2B] hover:underline"
                  >
                    Delete
                  </button>
                </div>
                <MediaUploadField
                  label="Article Image (Optional)"
                  value={post.image}
                  token={token}
                  onChange={(url) =>
                    mutateDraft((p) => ({
                      ...p,
                      laaldeen: {
                        ...p.laaldeen,
                        news: p.laaldeen.news.map((n, i) =>
                          i === idx ? { ...n, image: url } : n
                        ),
                      },
                    }))
                  }
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <InputField
                    label="Date"
                    value={post.date}
                    onChange={(v) =>
                      mutateDraft((p) => ({
                        ...p,
                        laaldeen: {
                          ...p.laaldeen,
                          news: p.laaldeen.news.map((n, i) =>
                            i === idx ? { ...n, date: v } : n
                          ),
                        },
                      }))
                    }
                  />
                  <InputField
                    label="Category"
                    value={post.category}
                    onChange={(v) =>
                      mutateDraft((p) => ({
                        ...p,
                        laaldeen: {
                          ...p.laaldeen,
                          news: p.laaldeen.news.map((n, i) =>
                            i === idx ? { ...n, category: v } : n
                          ),
                        },
                      }))
                    }
                  />
                  <InputField
                    label="Headline"
                    value={post.title}
                    onChange={(v) =>
                      mutateDraft((p) => ({
                        ...p,
                        laaldeen: {
                          ...p.laaldeen,
                          news: p.laaldeen.news.map((n, i) =>
                            i === idx ? { ...n, title: v } : n
                          ),
                        },
                      }))
                    }
                  />
                </div>
                <InputField
                  label="Excerpt"
                  value={post.excerpt}
                  multiline
                  rows={2}
                  onChange={(v) =>
                    mutateDraft((p) => ({
                      ...p,
                      laaldeen: {
                        ...p.laaldeen,
                        news: p.laaldeen.news.map((n, i) =>
                          i === idx ? { ...n, excerpt: v } : n
                        ),
                      },
                    }))
                  }
                />
              </div>
            ))}

            <div className="pt-4 border-t border-[#271316]/10 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#771926]">
                  Client Testimonials ({draft.laaldeen.testimonials.length})
                </h4>
                <button
                  type="button"
                  onClick={() =>
                    mutateDraft((p) => ({
                      ...p,
                      laaldeen: {
                        ...p.laaldeen,
                        testimonials: [
                          ...p.laaldeen.testimonials,
                          {
                            id: `testi-${Date.now()}`,
                            clientName: 'Homeowner',
                            roleOrProject: 'DHA Islamabad Villa',
                            quote: 'Clean joint alignment and timely site handover.',
                          },
                        ],
                      },
                    }))
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[#681420] text-white rounded-[3px]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Testimonial</span>
                </button>
              </div>
              {draft.laaldeen.testimonials.map((t, idx) => (
                <div key={t.id} className="border border-[#271316]/15 bg-[#FCFBF9] p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <strong className="text-xs">{t.clientName}</strong>
                    <button
                      type="button"
                      onClick={() =>
                        mutateDraft((p) => ({
                          ...p,
                          laaldeen: {
                            ...p.laaldeen,
                            testimonials: p.laaldeen.testimonials.filter((_, i) => i !== idx),
                          },
                        }))
                      }
                      className="text-xs text-[#9E1B2B] hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <InputField
                      label="Client Name"
                      value={t.clientName}
                      onChange={(v) =>
                        mutateDraft((p) => ({
                          ...p,
                          laaldeen: {
                            ...p.laaldeen,
                            testimonials: p.laaldeen.testimonials.map((item, i) =>
                              i === idx ? { ...item, clientName: v } : item
                            ),
                          },
                        }))
                      }
                    />
                    <InputField
                      label="Project / Location"
                      value={t.roleOrProject}
                      onChange={(v) =>
                        mutateDraft((p) => ({
                          ...p,
                          laaldeen: {
                            ...p.laaldeen,
                            testimonials: p.laaldeen.testimonials.map((item, i) =>
                              i === idx ? { ...item, roleOrProject: v } : item
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                  <InputField
                    label="Quote"
                    value={t.quote}
                    multiline
                    rows={2}
                    onChange={(v) =>
                      mutateDraft((p) => ({
                        ...p,
                        laaldeen: {
                          ...p.laaldeen,
                          testimonials: p.laaldeen.testimonials.map((item, i) =>
                            i === idx ? { ...item, quote: v } : item
                          ),
                        },
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
