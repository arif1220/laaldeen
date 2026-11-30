export const DEFAULT_IMAGES = {
  heroInterior: '/src/assets/images/hero_luxury_interior_1795947643771.jpg',
  heroVilla: '/src/assets/images/hero_laaldeen_villa_1795947643756.jpg',
  bookmatchedWall: '/src/assets/images/slab_bookmatched_wall_1795947643838.jpg',
  bathroomMarble: '/src/assets/images/luxury_bathroom_marble_1795947644179.jpg',
  laserInstall: '/src/assets/images/laser_tile_installation_1795947645519.jpg',
  floorMarble: '/src/assets/images/floor_marble_interior_1795947646096.jpg',
} as const;

export interface CompanyContent {
  logoUrl: string;
  parentName: string;
  parentTagline: string;
  subBrandName: string;
  subBrandSubtitle: string;
  footerTaglineTilesCrafts: string;
  phonePrimary: string;
  phoneSecondary: string;
  whatsappDigits: string;
  address: string;
  hours: string;
  workingHoursLines: string[];
  copyrightTilesCrafts: string;
  copyrightLaaldeen: string;
}

export interface PortfolioProjectItem {
  id: string;
  title: string;
  location: string;
  category: string;
  year: string;
  summary: string;
  image: string;
}

export interface AboutCardItem {
  title: string;
  text: string;
}

export interface TeamMemberItem {
  id: string;
  name: string;
  role: string;
  phone: string;
  bio: string;
  photo: string;
}

export interface TilesHomeContent {
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  capabilities: string[];
  servicesSectionEyebrow: string;
  servicesSectionTitle: string;
  bannerEyebrow: string;
  bannerTitle: string;
  bannerDescription: string;
  bannerCtaLabel: string;
  bannerImage: string;
  portfolioEyebrow: string;
  portfolioTitle: string;
  portfolioEmptyTitle: string;
  portfolioEmptySubtitle: string;
  portfolioProjects: PortfolioProjectItem[];
  preFooterHeadline: string;
  preFooterButtonLabel: string;
  aboutEyebrow: string;
  aboutHeadline: string;
  aboutSummary: string;
  aboutCards: AboutCardItem[];
  whyChooseUsTitle: string;
  whyChooseUsPoints: string[];
  teamEyebrow: string;
  teamHeadline: string;
  teamEmptyText: string;
  teamMembers: TeamMemberItem[];
  ratesEyebrow: string;
  ratesHeadline: string;
  ratesSummary: string;
  professionalsEyebrow: string;
  professionalsHeadline: string;
  professionalsSummary: string;
}

export interface TilesServiceItem {
  slug: string;
  index: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  image: string;
  featuredInPakistanGrid: boolean;
  specifications: string[];
}

export interface CityItem {
  slug: string;
  city: string;
  headline: string;
  summary: string;
  areasServed: string[];
}

export type TileCategory = 'Interior Floors' | 'Bathrooms' | 'Feature Walls' | 'Outdoor';

export interface TileCatalogItem {
  slug: string;
  title: string;
  category: TileCategory;
  tags: string[];
  description: string;
  image: string;
  dimensions: string;
  finish: string;
  recommendedSpaces: string;
  swatchGradient: string;
}

export type ShowcaseCategory =
  | 'On-Site Videos'
  | 'Laser & Substrate Audit'
  | 'Precision Cutting & Slope'
  | 'Luxury Bath & Feature Walls';

export interface ShowcaseMediaItem {
  id: string;
  category: ShowcaseCategory;
  title: string;
  summary: string;
  image?: string;
  isVideo?: boolean;
  technicalNotes: string[];
  actionLabel: 'Watch Full Video' | 'Inspect Details';
}

export interface ProcessStepItem {
  step: string;
  title: string;
  description: string;
}

export interface LaaldeenHeroSlide {
  id: string;
  headline: string;
  subtitle: string;
  image: string;
}

export interface AchievementMetric {
  value: string;
  label: string;
  aboutDetail: string;
}

export interface TestimonialItem {
  id: string;
  clientName: string;
  roleOrProject: string;
  quote: string;
}

export interface LeaderItem {
  id: string;
  role: string;
  name: string;
  phone: string;
  bio: string;
  photo: string;
}

export interface LaaldeenServiceItem {
  slug: string;
  title: string;
  description: string;
  image: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  src: string;
}

export interface NewsPostItem {
  id: string;
  date: string;
  category: string;
  title: string;
  excerpt: string;
  image: string;
}

export interface LaaldeenContent {
  heroSlides: LaaldeenHeroSlide[];
  valuePillars: string[];
  achievementsTitle: string;
  achievementsSubtitle: string;
  achievements: AchievementMetric[];
  aboutHeadline: string;
  aboutSummary: string;
  aboutExtendedSummary: string;
  aboutImage: string;
  testimonialsTitle: string;
  testimonialsEmptyText: string;
  testimonials: TestimonialItem[];
  leadership: LeaderItem[];
  services: LaaldeenServiceItem[];
  gallery: GalleryItem[];
  news: NewsPostItem[];
}

export interface LegalContent {
  privacyText: string;
  termsText: string;
}

export interface SiteContent {
  company: CompanyContent;
  tilesHome: TilesHomeContent;
  tilesServices: TilesServiceItem[];
  cities: CityItem[];
  tileCollection: TileCatalogItem[];
  showcaseMedia: ShowcaseMediaItem[];
  processSteps: ProcessStepItem[];
  laaldeen: LaaldeenContent;
  legal: LegalContent;
}

export function sanitizeAssetUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) {
    return trimmed.startsWith('//') ? '' : trimmed;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return '';
}

export function buildPhoneTel(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, '');
  if (!digits) return 'tel:+923397121712';
  if (digits.startsWith('+')) return `tel:${digits}`;
  if (digits.startsWith('0')) return `tel:+92${digits.slice(1)}`;
  return `tel:+${digits}`;
}

export function buildWhatsAppUrl(whatsappDigits: string, text: string): string {
  const digits = whatsappDigits.replace(/\D/g, '') || '923367121712';
  const normalized = digits.startsWith('0') ? `92${digits.slice(1)}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

export function slugifyText(input: string, fallback = 'item'): string {
  const s = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return s || fallback;
}

const VALID_TILE_CATEGORIES: ReadonlySet<TileCategory> = new Set([
  'Interior Floors',
  'Bathrooms',
  'Feature Walls',
  'Outdoor',
]);

const VALID_SHOWCASE_CATEGORIES: ReadonlySet<ShowcaseCategory> = new Set([
  'On-Site Videos',
  'Laser & Substrate Audit',
  'Precision Cutting & Slope',
  'Luxury Bath & Feature Walls',
]);

export const DEFAULT_SITE_CONTENT: SiteContent = {
  company: {
    logoUrl: '/assets/laaldeen-logo.png',
    parentName: "LAALDEEN & SON'S",
    parentTagline: 'Building Excellence. Creating Legacies.',
    subBrandName: 'TILES CRAFTS',
    subBrandSubtitle: "Architectural surfaces · Laaldeen & Son's",
    footerTaglineTilesCrafts: 'Precision, craftsmanship and considered architectural surfaces.',
    phonePrimary: '0339-7121712',
    phoneSecondary: '0336-7121712',
    whatsappDigits: '923367121712',
    address:
      'Express Highway, Main Soan Muhammadi Town, Street No. 1, Shop No. 15, Near Home Innovation, Islamabad, Pakistan.',
    hours: '9 AM – 5 PM · Friday closed',
    workingHoursLines: [
      'Monday – Thursday: 9 AM – 5 PM',
      'Friday: Closed',
      'Saturday – Sunday: 9 AM – 5 PM',
    ],
    copyrightTilesCrafts: "© 2026 Tiles Crafts · LAALDEEN & SON'S",
    copyrightLaaldeen: "© 2026 LAALDEEN & SON'S. All Rights Reserved.",
  },
  tilesHome: {
    heroEyebrow: 'TILES CRAFTS / Architectural Surfaces',
    heroTitle: 'Premium Tile Fixing & Architectural Surface Solutions',
    heroSubtitle:
      'Transforming Floors, Walls and Spaces with Precision, Craftsmanship and Premium Tile Installation.',
    heroImage: DEFAULT_IMAGES.heroInterior,
    primaryCtaLabel: 'Book a Site Survey',
    secondaryCtaLabel: 'Explore Our Projects',
    capabilities: [
      'Professional Tile Installation',
      'Large Format Porcelain Slabs',
      'Precision Laser Levelling',
    ],
    servicesSectionEyebrow: 'Tile fixing services',
    servicesSectionTitle: 'Tile fixing services in Pakistan',
    bannerEyebrow: 'Seamless by design',
    bannerTitle: 'Specialists in Large Format Porcelain Slabs',
    bannerDescription:
      'Experience seamless luxury with precision-installed large-format porcelain slabs for floors, walls, bathrooms, and feature spaces.',
    bannerCtaLabel: 'Discover Large Format Slabs',
    bannerImage: DEFAULT_IMAGES.bookmatchedWall,
    portfolioEyebrow: 'Our portfolio',
    portfolioTitle: 'Spaces, thoughtfully finished.',
    portfolioEmptyTitle: 'Our next chapter is taking shape.',
    portfolioEmptySubtitle: 'Completed project photography will be shared here.',
    portfolioProjects: [],
    preFooterHeadline: "Let's bring your space together.",
    preFooterButtonLabel: 'Book a Site Survey',
    aboutEyebrow: 'About Tiles Crafts',
    aboutHeadline: 'Craftsmanship That Transforms Spaces',
    aboutSummary:
      'Tiles Crafts is dedicated to delivering professional tile installation and architectural surface solutions. We focus on precision, quality workmanship, detailed finishing, and customer satisfaction.',
    aboutCards: [
      {
        title: 'Our Mission',
        text: 'Deliver carefully planned surface installation with precise alignment and thoughtful finishing.',
      },
      {
        title: 'Our Vision',
        text: 'Create enduring architectural spaces through quality workmanship and considered material choices.',
      },
      {
        title: 'Quality Commitment',
        text: 'Careful substrate preparation, accurate installation and a final inspection at handover.',
      },
      {
        title: 'Professional Workmanship',
        text: 'Attention to tile layout, joints, corners and the details that bring a space together.',
      },
    ],
    whyChooseUsTitle: 'Why Choose Us',
    whyChooseUsPoints: [
      'Precision layout and alignment',
      'Detailed architectural finishing',
      'Clear planning and careful handover',
    ],
    teamEyebrow: 'Our Team',
    teamHeadline: 'The people behind the work.',
    teamEmptyText: 'Team profiles will be shared here shortly.',
    teamMembers: [],
    ratesEyebrow: 'Tiles Crafts · Installation Pricing',
    ratesHeadline: 'Tile Fixing Rates in Pakistan',
    ratesSummary:
      'Installation rates depend on tile size, material, substrate condition, cutting, waterproofing, access and project location. A written quotation follows site assessment; no unverified price is advertised.',
    professionalsEyebrow: 'Contact Tiles Crafts',
    professionalsHeadline: 'A beautiful finish starts here.',
    professionalsSummary:
      'Dedicated technical execution teams for Architects, Interior Studios & Property Developers. Tell us about your project and our team will discuss the next steps with you.',
  },
  tilesServices: [
    {
      slug: 'large-format-slabs',
      index: '01',
      title: 'Large Format Porcelain Slab Installation',
      shortDesc:
        'Professional installation of large-format porcelain slabs for luxury residential and commercial interiors.',
      fullDesc:
        'Engineered handling, vacuum suction lifting, double-buttered polymer-modified adhesive application, and laser-calibrated lippage control for 120×240 cm and 160×320 cm architectural slabs.',
      image: DEFAULT_IMAGES.bookmatchedWall,
      featuredInPakistanGrid: true,
      specifications: [
        'Slab dimensions up to 1600 × 3200 mm',
        'C2TES1 / S2 deformable polymer adhesive',
        'Vacuum frame handling & mechanical levelling clips',
        '1.5 mm – 2 mm precision epoxy grout joints',
      ],
    },
    {
      slug: 'floor-wall-tile-installation',
      index: '02',
      title: 'Floor & Wall Tile Installation',
      shortDesc:
        'Expert floor and wall tile installation with accurate alignment, spacing, and finishing.',
      fullDesc:
        'Full-home and commercial porcelain, ceramic, and rectified tile installation built on laser-checked screed levels, plumb wall lines, and clean perimeter expansion joints.',
      image: DEFAULT_IMAGES.floorMarble,
      featuredInPakistanGrid: true,
      specifications: [
        'Laser level & plumb benchmark grid',
        'Rectified edge spacer alignment',
        'Hollow-spot free notched-trowel bedding',
        'Silicone perimeter movement joints',
      ],
    },
    {
      slug: 'bathroom-tile-installation',
      index: '03',
      title: 'Luxury Bathroom Tile Installation',
      shortDesc:
        'Premium bathroom wall and floor tile installation, including shower areas and wet spaces.',
      fullDesc:
        'Complete wet-area tiling systems featuring multi-coat waterproofing membranes, envelope-cut shower floor gradients toward linear drains, mitred niches, and stain-resistant epoxy grouting.',
      image: DEFAULT_IMAGES.bathroomMarble,
      featuredInPakistanGrid: true,
      specifications: [
        'Elastomeric wet-area waterproofing membrane',
        'Laser-sloped linear drain envelope cuts',
        '45° mitred recessed shower niches',
        'Anti-fungal two-part epoxy grout finish',
      ],
    },
    {
      slug: 'book-matched-feature-walls',
      index: '04',
      title: 'Book-Matched Slab Feature Walls',
      shortDesc:
        'Beautiful book-matched marble and porcelain feature walls for luxury interiors.',
      fullDesc:
        'Seamless mirror-veined feature walls for double-height lobbies, living room media walls, and reception backdrops with pre-installation dry-lay sequencing.',
      image: DEFAULT_IMAGES.bookmatchedWall,
      featuredInPakistanGrid: true,
      specifications: [
        'Pre-fixing dry-lay vein continuity verification',
        'Mechanical safety anchor & adhesive dual bond',
        'Concealed TV mount & outlet core-drilling',
        'Invisible hair-line matched joints',
      ],
    },
    {
      slug: 'marble-granite-installation',
      index: '05',
      title: 'Marble & Granite Installation',
      shortDesc:
        'Professional marble and granite fixing for floors, walls, countertops, and architectural features.',
      fullDesc:
        'Natural stone installation for stairs, lobbies, vanity countertops, and outdoor thresholds using non-staining white adhesive and resin-filled joint honing.',
      image: DEFAULT_IMAGES.floorMarble,
      featuredInPakistanGrid: true,
      specifications: [
        'Non-staining white stone adhesive',
        'Back-sealing for moisture-sensitive marble',
        'Bullnose, chamfer & mitred stair nosing',
        'Surface sealing & final crystal buffing',
      ],
    },
    {
      slug: 'commercial-tile-installation',
      index: '06',
      title: 'Commercial Tile Installation',
      shortDesc:
        'Large-scale tile installation solutions for offices, hotels, restaurants, shopping centres, and commercial buildings.',
      fullDesc:
        'Scheduled multi-crew installation for corporate lobbies, hospitality suites, retail showrooms, and high-traffic corridors meeting strict handover timelines.',
      image: DEFAULT_IMAGES.bookmatchedWall,
      featuredInPakistanGrid: true,
      specifications: [
        'High-traffic R10/R11 slip-rated floor systems',
        'Movement & expansion joint bay detailing',
        'Phased night/day site execution crews',
        'Architect & MEP coordination drawings',
      ],
    },
    {
      slug: 'tile-repair-regrouting',
      index: '07',
      title: 'Tile Repair & Regrouting',
      shortDesc:
        'Repair damaged tiles, replace grout, restore surfaces, and improve the appearance of existing installations.',
      fullDesc:
        'Targeted replacement of cracked or hollow tiles without disturbing adjacent finishes, deep grout extraction, epoxy regrouting, and shower leak remediation.',
      image: DEFAULT_IMAGES.laserInstall,
      featuredInPakistanGrid: true,
      specifications: [
        'Dust-controlled diamond grout extraction',
        'Selective single-tile replacement',
        'Color-matched polymer & epoxy regrouting',
        'Wet-area silicone seal renewal',
      ],
    },
    {
      slug: 'waterproofing-surface-preparation',
      index: '08',
      title: 'Waterproofing & Surface Preparation',
      shortDesc:
        'Professional waterproofing, substrate preparation, and surface levelling before tile installation.',
      fullDesc:
        'Self-levelling cementitious compounds, screed flattening, crack-isolation membranes, and flexible bathroom/terrace waterproofing prior to slab fixing.',
      image: DEFAULT_IMAGES.bathroomMarble,
      featuredInPakistanGrid: false,
      specifications: [
        '±2 mm over 2 m straightedge flatness audit',
        'Primer & self-levelling underlayment pour',
        'Two-coat crystalline/cementitious waterproofing',
        'Corner reinforcement waterproofing tape',
      ],
    },
    {
      slug: 'precision-cutting-mitre-finishing',
      index: '09',
      title: 'Precision Tile Cutting & Mitre Finishing',
      shortDesc:
        'Accurate tile cutting, edge finishing, mitred corners, and detailed architectural finishing.',
      fullDesc:
        'Bridge-saw and diamond-rail 45° jolly mitres, resin-filled edge bevels, core-cut plumbing apertures, and crisp recessed skirting alignments.',
      image: DEFAULT_IMAGES.laserInstall,
      featuredInPakistanGrid: false,
      specifications: [
        '45° factory-grade jolly mitre corners',
        'Wet diamond bridge-saw & rail cutting',
        'Resin-reinforced external edge profiles',
        'Flush brass / stainless trim integration',
      ],
    },
    {
      slug: 'custom-architectural-tile-projects',
      index: '10',
      title: 'Custom Architectural Tile Projects',
      shortDesc:
        'Custom-designed tile installation solutions according to client requirements and architectural drawings.',
      fullDesc:
        'Bespoke geometric inlays, terrazzo-porcelain transitions, floating staircase treads, and custom fireplace cladding executed directly from architect CAD elevations.',
      image: DEFAULT_IMAGES.heroInterior,
      featuredInPakistanGrid: false,
      specifications: [
        'Full CAD elevation & joint-grid mapping',
        'Mixed-material brass & stone inlays',
        'Dedicated site supervisor & QA checklist',
        'Handover inspection & maintenance dossier',
      ],
    },
  ],
  cities: [
    {
      slug: 'islamabad',
      city: 'Islamabad',
      headline: 'Tile Fixing in Islamabad',
      summary:
        'Discuss floors, walls, bathrooms and large-format slabs. Local team availability, project scope and travel arrangements are confirmed before booking.',
      areasServed: [
        'F-6, F-7, F-8, F-10 & F-11',
        'E-7, E-11 & Diplomatic Enclave',
        'DHA Islamabad & Bahria Enclave',
        'Gulberg Greens & Chak Shahzad',
      ],
    },
    {
      slug: 'rawalpindi',
      city: 'Rawalpindi',
      headline: 'Tile Fixing in Rawalpindi',
      summary:
        'Precision residential and commercial tile installation across Rawalpindi sectors, cantonment residences, and multi-storey projects.',
      areasServed: [
        'Bahria Town Phases 1–8',
        'DHA Phase 1 & Phase 2',
        'Askari 1–14 & Chaklala Scheme III',
        'Saddar & Peshawar Road Commercial',
      ],
    },
    {
      slug: 'lahore',
      city: 'Lahore',
      headline: 'Tile Fixing in Lahore',
      summary:
        'Large-format porcelain slabs, book-matched marble walls, and luxury bathroom executions by dedicated project crews for Lahore residences and offices.',
      areasServed: [
        'DHA Lahore Phases 1–8',
        'Gulberg & Model Town',
        'Bahria Town Lahore',
        'Cantt & Johar Town',
      ],
    },
    {
      slug: 'karachi',
      city: 'Karachi',
      headline: 'Tile Fixing in Karachi',
      summary:
        'Moisture-resilient coastal waterproofing, porcelain slab installations, and commercial finishing across Karachi developments.',
      areasServed: [
        'Clifton & DHA Phases 1–8',
        'PECHS & Bahadurabad',
        'Tipu Sultan & Shahrah-e-Faisal',
        'KDA Scheme 1',
      ],
    },
  ],
  tileCollection: [
    {
      slug: 'reference-beige-glossy-floor-tiles',
      title: 'Beige Glossy Floor Tiles',
      category: 'Interior Floors',
      tags: ['Porcelain Tiles', 'Marble Look Tiles'],
      description: 'Glossy beige floor tiles in an interior hallway.',
      image: DEFAULT_IMAGES.floorMarble,
      dimensions: '80 × 80 cm · 120 × 120 cm',
      finish: 'High-Gloss Rectified Porcelain',
      recommendedSpaces: 'Hallways, Formal Lounges, Foyers',
      swatchGradient: 'linear-gradient(135deg, #efe7da 0%, #dccbb2 50%, #f5efe6 100%)',
    },
    {
      slug: 'reference-white-living-room-floor-tiles',
      title: 'White Living Room Floor Tiles',
      category: 'Interior Floors',
      tags: ['Marble Look Tiles', 'Large Format Slabs', 'Porcelain Tiles'],
      description: 'Large white veined floor tiles in a living room.',
      image: DEFAULT_IMAGES.floorMarble,
      dimensions: '120 × 120 cm · 120 × 240 cm',
      finish: 'Polished Calacatta Vein',
      recommendedSpaces: 'Living Rooms, Open-Plan Dining, Drawing Rooms',
      swatchGradient: 'linear-gradient(135deg, #f8f7f5 0%, #e4e2df 45%, #faf9f7 100%)',
    },
    {
      slug: 'reference-white-reception-floor-tiles',
      title: 'White Reception Floor Tiles',
      category: 'Interior Floors',
      tags: ['Large Format Slabs', 'Marble Look Tiles'],
      description: 'White veined floor tiles in a reception space.',
      image: DEFAULT_IMAGES.bookmatchedWall,
      dimensions: '120 × 240 cm · 160 × 320 cm',
      finish: 'Mirror Book-Match Glaze',
      recommendedSpaces: 'Corporate Receptions, Hotel Lobbies, Showrooms',
      swatchGradient: 'linear-gradient(135deg, #ffffff 0%, #dedad4 60%, #f5f3ef 100%)',
    },
    {
      slug: 'reference-white-bedroom-floor-tiles',
      title: 'White Bedroom Floor Tiles',
      category: 'Interior Floors',
      tags: ['Porcelain Tiles', 'Ceramic Tiles'],
      description: 'Light floor tiles in a bedroom.',
      image: DEFAULT_IMAGES.floorMarble,
      dimensions: '60 × 120 cm · 80 × 80 cm',
      finish: 'Soft Satin Matte',
      recommendedSpaces: 'Master Bedrooms, Guest Suites, Dressing Rooms',
      swatchGradient: 'linear-gradient(135deg, #f7f5f2 0%, #e9e4dc 100%)',
    },
    {
      slug: 'reference-cream-living-room-floor-tiles',
      title: 'Cream Living Room Floor Tiles',
      category: 'Interior Floors',
      tags: ['Porcelain Tiles', 'Natural Stone'],
      description: 'Cream floor tiles in a living room.',
      image: DEFAULT_IMAGES.heroInterior,
      dimensions: '80 × 80 cm · 60 × 120 cm',
      finish: 'Polished Ivory Limestone Look',
      recommendedSpaces: 'Family Lounges, Formal Sitting Rooms',
      swatchGradient: 'linear-gradient(135deg, #f3ebde 0%, #e1d2bc 100%)',
    },
    {
      slug: 'reference-white-hallway-floor-tiles',
      title: 'White Hallway Floor Tiles',
      category: 'Interior Floors',
      tags: ['Porcelain Tiles', 'Marble Look Tiles'],
      description: 'Glossy white floor tiles in a hallway.',
      image: DEFAULT_IMAGES.floorMarble,
      dimensions: '60 × 120 cm · 120 × 120 cm',
      finish: 'Glossy Rectified',
      recommendedSpaces: 'Corridors, Stair Landings, Galleries',
      swatchGradient: 'linear-gradient(135deg, #fafafa 0%, #e7e5e2 100%)',
    },
    {
      slug: 'reference-patterned-floor-tile-inlay',
      title: 'Patterned Floor Tile Inlay',
      category: 'Interior Floors',
      tags: ['Luxury Decorative Tiles', 'Ceramic Tiles'],
      description: 'A patterned inlay set into grey floor tiles.',
      image: DEFAULT_IMAGES.laserInstall,
      dimensions: '30 × 30 cm · 60 × 60 cm',
      finish: 'Matte Architectural Inlay',
      recommendedSpaces: 'Foyers, Dining Medallions, Courtyards',
      swatchGradient: 'linear-gradient(135deg, #d6d4d0 0%, #9b9995 50%, #e4e2de 100%)',
    },
    {
      slug: 'reference-dark-grey-bathroom-tiles',
      title: 'Dark Grey Bathroom Tiles',
      category: 'Bathrooms',
      tags: ['Bathroom Tiles', 'Porcelain Tiles'],
      description: 'Dark grey tiles on bathroom walls and floor.',
      image: DEFAULT_IMAGES.bathroomMarble,
      dimensions: '60 × 120 cm · 120 × 240 cm',
      finish: 'R10 Anti-Slip Matte Slate',
      recommendedSpaces: 'Walk-in Showers, Powder Rooms, Spa Wet Zones',
      swatchGradient: 'linear-gradient(135deg, #3c3e42 0%, #242629 100%)',
    },
    {
      slug: 'reference-grey-striped-bathroom-tiles',
      title: 'Grey Striped Bathroom Tiles',
      category: 'Bathrooms',
      tags: ['Bathroom Tiles', 'Ceramic Tiles'],
      description: 'Grey striped wall tiles in a bathroom.',
      image: DEFAULT_IMAGES.bathroomMarble,
      dimensions: '30 × 60 cm · 60 × 120 cm',
      finish: 'Fluted Architectural Relief',
      recommendedSpaces: 'Shower Accent Walls, Vanity Backdrops',
      swatchGradient: 'linear-gradient(135deg, #b8bcc2 0%, #7d8187 100%)',
    },
    {
      slug: 'reference-beige-bathroom-tiles',
      title: 'Beige Bathroom Tiles',
      category: 'Bathrooms',
      tags: ['Bathroom Tiles', 'Natural Stone'],
      description: 'Beige tiles on bathroom walls and floor.',
      image: DEFAULT_IMAGES.bathroomMarble,
      dimensions: '60 × 120 cm · 80 × 80 cm',
      finish: 'Honed Warm Limestone',
      recommendedSpaces: 'Master Baths, Steam Showers, Vanity Walls',
      swatchGradient: 'linear-gradient(135deg, #e7dccd 0%, #cbbba4 100%)',
    },
    {
      slug: 'reference-black-and-white-bathroom-tiles',
      title: 'Black and White Bathroom Tiles',
      category: 'Bathrooms',
      tags: ['Bathroom Tiles', 'Luxury Decorative Tiles'],
      description: 'Black and white border tiles around a bathroom floor.',
      image: DEFAULT_IMAGES.bathroomMarble,
      dimensions: '30 × 30 cm · 60 × 60 cm',
      finish: 'Satin Mosaic & Border Framing',
      recommendedSpaces: 'Powder Rooms, Classic Guest Baths',
      swatchGradient: 'linear-gradient(135deg, #27272a 0%, #f4f4f5 100%)',
    },
    {
      slug: 'reference-marble-look-tv-wall-tiles',
      title: 'Marble-Look TV Wall Tiles',
      category: 'Feature Walls',
      tags: ['Feature Wall Tiles', 'Large Format Slabs', 'Marble Look Tiles'],
      description: 'Large veined wall tiles behind a television.',
      image: DEFAULT_IMAGES.bookmatchedWall,
      dimensions: '120 × 240 cm · 160 × 320 cm',
      finish: 'Book-Matched High Gloss',
      recommendedSpaces: 'Media Walls, Living Rooms, Boardrooms',
      swatchGradient: 'linear-gradient(135deg, #f9f8f6 0%, #c8c4bd 55%, #ffffff 100%)',
    },
    {
      slug: 'reference-blue-patterned-backsplash-tiles',
      title: 'Blue Patterned Backsplash Tiles',
      category: 'Feature Walls',
      tags: ['Kitchen Tiles', 'Feature Wall Tiles', 'Ceramic Tiles'],
      description: 'Blue patterned tiles used as a kitchen backsplash.',
      image: DEFAULT_IMAGES.laserInstall,
      dimensions: '20 × 20 cm · 30 × 60 cm',
      finish: 'Glazed Ceramic Motif',
      recommendedSpaces: 'Kitchen Backsplashes, Pantry Bars',
      swatchGradient: 'linear-gradient(135deg, #2e4b6e 0%, #d8e1eb 100%)',
    },
    {
      slug: 'reference-black-and-white-striped-wall-tiles',
      title: 'Black and White Striped Wall Tiles',
      category: 'Feature Walls',
      tags: ['Feature Wall Tiles', 'Luxury Decorative Tiles'],
      description: 'Vertical black and white wall tiles beside a staircase.',
      image: DEFAULT_IMAGES.bookmatchedWall,
      dimensions: '30 × 90 cm · 60 × 120 cm',
      finish: 'Architectural Satin',
      recommendedSpaces: 'Stairwell Feature Walls, Double-Height Entries',
      swatchGradient: 'linear-gradient(135deg, #1f1f23 0%, #e5e5e8 100%)',
    },
    {
      slug: 'reference-red-interlocking-pavers',
      title: 'Red Interlocking Pavers',
      category: 'Outdoor',
      tags: ['Outdoor Tiles', 'Granite Tiles'],
      description: 'Red interlocking pavers in an outdoor courtyard.',
      image: DEFAULT_IMAGES.heroVilla,
      dimensions: '20 × 10 × 6 cm',
      finish: 'Heavy-Duty Textured Paver',
      recommendedSpaces: 'Driveways, Courtyards, Service Walkways',
      swatchGradient: 'linear-gradient(135deg, #7c3530 0%, #59221f 100%)',
    },
    {
      slug: 'reference-garden-stepping-pavers',
      title: 'Garden Stepping Pavers',
      category: 'Outdoor',
      tags: ['Outdoor Tiles', 'Natural Stone'],
      description: 'Rectangular stepping pavers across a garden lawn.',
      image: DEFAULT_IMAGES.heroVilla,
      dimensions: '60 × 120 × 2 cm',
      finish: 'R11 Flamed Exterior Porcelain',
      recommendedSpaces: 'Lawns, Pool Decks, Rooftop Terraces',
      swatchGradient: 'linear-gradient(135deg, #98938b 0%, #6d6963 100%)',
    },
  ],
  showcaseMedia: [
    {
      id: 'exec-film',
      category: 'On-Site Videos',
      title: 'On-Site Execution Reference Film',
      summary: 'Reference footage from ArcheTiles Askari 14 project, not Tiles Crafts work.',
      image: DEFAULT_IMAGES.laserInstall,
      isVideo: true,
      actionLabel: 'Watch Full Video',
      technicalNotes: [
        'Full-height 120×240 cm slab handling with dual-bar suction frames',
        'Cross-line green laser plane calibration across hallway & bath transitions',
        'Double-buttered adhesive combing and mechanical vibration bedding',
      ],
    },
    {
      id: 'laser-grid',
      category: 'Laser & Substrate Audit',
      title: 'Laser Grid Alignment & Vertical Benchmark',
      summary: 'Temporary reference photograph showing installation tooling and surface details.',
      image: DEFAULT_IMAGES.laserInstall,
      actionLabel: 'Inspect Details',
      technicalNotes: [
        '360° green laser datum established at +1000 mm finished floor level',
        'Plumb tolerance verified within ±1.5 mm across full room height',
      ],
    },
    {
      id: 'multi-plane',
      category: 'Laser & Substrate Audit',
      title: 'Multi-Plane Substrate Levelling & Slab Fixing',
      summary: 'Temporary reference photograph showing installation tooling and surface details.',
      image: DEFAULT_IMAGES.laserInstall,
      actionLabel: 'Inspect Details',
      technicalNotes: [
        'Polymer-primed concrete render checked with 2 m aluminium straightedge',
        'Wedge leveling clips set every 250 mm along slab perimeter',
      ],
    },
    {
      id: 'vibration-bedding',
      category: 'Precision Cutting & Slope',
      title: 'Tile Vibration & Bedding Tools',
      summary: 'Temporary reference photograph showing installation tooling and surface details.',
      image: DEFAULT_IMAGES.laserInstall,
      actionLabel: 'Inspect Details',
      technicalNotes: [
        '10 mm U-notched trowel directional combing for 100% void-free contact',
        'Cordless suction vibrator passes to collapse adhesive ridges evenly',
      ],
    },
    {
      id: 'envelope-cut',
      category: 'Precision Cutting & Slope',
      title: 'Envelope Cut & Linear Drain Integration',
      summary: 'Temporary reference photograph showing installation tooling and surface details.',
      image: DEFAULT_IMAGES.bathroomMarble,
      actionLabel: 'Inspect Details',
      technicalNotes: [
        '1.5% fall engineered cleanly toward concealed stainless linear drain',
        'Waterproof membrane continuity tested with 24-hour flood test',
      ],
    },
    {
      id: 'recessed-niche',
      category: 'Luxury Bath & Feature Walls',
      title: 'Double Recessed Niche & Joint Inspection',
      summary: 'Temporary reference photograph showing installation tooling and surface details.',
      image: DEFAULT_IMAGES.bathroomMarble,
      actionLabel: 'Inspect Details',
      technicalNotes: [
        '45° mitred porcelain edge returns with resin-matched corner fill',
        'Continuous horizontal grout line aligned with adjacent wall course',
      ],
    },
    {
      id: 'flatness-audit',
      category: 'Laser & Substrate Audit',
      title: 'Substrate Flatness & Laser Plane Audit',
      summary: 'Temporary reference photograph showing installation tooling and surface details.',
      image: DEFAULT_IMAGES.laserInstall,
      actionLabel: 'Inspect Details',
      technicalNotes: [
        'Pre-installation moisture & flatness sign-off before adhesive mixing',
        'Zero hollow-sound inspection across all installed panels',
      ],
    },
    {
      id: 'calacatta-bath',
      category: 'Luxury Bath & Feature Walls',
      title: 'Calacatta Bathroom Surface Details',
      summary: 'Temporary reference photograph showing installation tooling and surface details.',
      image: DEFAULT_IMAGES.bookmatchedWall,
      actionLabel: 'Inspect Details',
      technicalNotes: [
        'Continuous vein flow across vanity backsplash and shower partition',
        'Hydrophobic two-part epoxy grout for long-term stain immunity',
      ],
    },
  ],
  processSteps: [
    {
      step: '01',
      title: 'Site Survey',
      description: 'Inspect the site and understand client requirements.',
    },
    {
      step: '02',
      title: 'Layout Planning',
      description: 'Prepare measurements, tile layout, and installation strategy.',
    },
    {
      step: '03',
      title: 'Surface Preparation',
      description: 'Prepare, clean, level, and waterproof the installation surface where required.',
    },
    {
      step: '04',
      title: 'Precision Cutting',
      description: 'Accurately cut tiles and slabs using professional tools.',
    },
    {
      step: '05',
      title: 'Installation & Grouting',
      description: 'Install tiles with accurate spacing, alignment, and professional grouting.',
    },
    {
      step: '06',
      title: 'Final Inspection',
      description: 'Complete quality checks, cleaning, and project handover.',
    },
  ],
  laaldeen: {
    heroSlides: [
      {
        id: 'slide-0',
        headline: 'BUILDING EXCELLENCE.\nCREATING LEGACIES.',
        subtitle: 'Transforming Visions Into Exceptional Architectural & Construction Experiences.',
        image: DEFAULT_IMAGES.heroVilla,
      },
      {
        id: 'slide-1',
        headline: 'ARCHITECTURAL PRECISION.\nTIMELESS CRAFTSMANSHIP.',
        subtitle: 'Delivering Residential, Commercial & Interior Masterpieces Across Pakistan.',
        image: DEFAULT_IMAGES.heroInterior,
      },
      {
        id: 'slide-2',
        headline: 'BESPOKE INTERIORS.\nCONSIDERED SURFACES.',
        subtitle: 'Integrated Construction & Large-Format Porcelain Finishing Under One Roof.',
        image: DEFAULT_IMAGES.bookmatchedWall,
      },
      {
        id: 'slide-3',
        headline: 'BUILT ON TRUST.\nDELIVERED ON TIME.',
        subtitle: 'Over a Decade of Engineering Integrity in Islamabad, Rawalpindi & Beyond.',
        image: DEFAULT_IMAGES.floorMarble,
      },
    ],
    valuePillars: [
      'Architectural Excellence',
      'Superior Craftsmanship',
      'On-Time Delivery',
      'Dedicated Support',
    ],
    achievementsTitle: 'Our Achievements',
    achievementsSubtitle: 'Building a better tomorrow together.',
    achievements: [
      {
        value: '250+',
        label: 'Projects',
        aboutDetail: 'Completed Residential & Commercial Projects',
      },
      {
        value: '500+',
        label: 'Happy Clients',
        aboutDetail: 'Happy Clients & Returning Developers',
      },
      {
        value: '10+',
        label: 'Years Experience',
        aboutDetail: 'Years of Engineering Leadership',
      },
    ],
    aboutHeadline: 'About Our Company',
    aboutSummary:
      "LAALDEEN & SON'S is a premier construction and architectural firm, committed to delivering innovative designs, superior quality and timeless structures.",
    aboutExtendedSummary:
      "LAALDEEN & SON'S is a premier construction and architectural firm, committed to delivering innovative designs, superior quality and timeless structures across Pakistan. Through our specialized architectural surfaces division, Tiles Crafts, we pair structural construction with precision stone and large-format porcelain finishing.",
    aboutImage: DEFAULT_IMAGES.heroVilla,
    testimonialsTitle: 'What Our Clients Say',
    testimonialsEmptyText: "Worked with us? We'd love to hear from you.",
    testimonials: [],
    leadership: [
      {
        id: 'leader-chairman',
        role: 'Chairman',
        name: 'Muhammad Sohail Khan',
        phone: '0336-7121712',
        bio: 'Leads strategic growth, client partnerships, and quality governance across residential and commercial developments.',
        photo: '',
      },
      {
        id: 'leader-md',
        role: 'Managing Director',
        name: 'Muhammad Shoaib Khan',
        phone: '0339-7121712',
        bio: 'Oversees site execution, architectural surface engineering, and multi-city construction delivery.',
        photo: '',
      },
    ],
    services: [
      {
        slug: 'architectural-design',
        title: 'Architectural Design',
        description:
          'Concept-to-working-drawing architectural planning tailored for contemporary Pakistani residences and commercial spaces.',
        image: DEFAULT_IMAGES.heroVilla,
      },
      {
        slug: 'construction-services',
        title: 'Construction Services',
        description:
          'Turnkey grey-structure and finishing execution with transparent BOQs, structural supervision, and milestone tracking.',
        image: DEFAULT_IMAGES.laserInstall,
      },
      {
        slug: 'residential-construction',
        title: 'Residential Construction',
        description:
          'Custom luxury villas, farmhouses, and urban residences crafted for enduring comfort and structural integrity.',
        image: DEFAULT_IMAGES.heroInterior,
      },
      {
        slug: 'commercial-construction',
        title: 'Commercial Construction',
        description:
          'Corporate offices, retail plazas, and hospitality interiors engineered for durability and modern brand presence.',
        image: DEFAULT_IMAGES.bookmatchedWall,
      },
      {
        slug: 'interior-design',
        title: 'Interior Design',
        description:
          'Cohesive interior architecture uniting natural stone, large-format porcelain, timber joinery, and ambient lighting.',
        image: DEFAULT_IMAGES.floorMarble,
      },
    ],
    gallery: [
      { id: 'gal-1', src: DEFAULT_IMAGES.heroVilla, title: 'Contemporary Stone & Glass Villa' },
      { id: 'gal-2', src: DEFAULT_IMAGES.heroInterior, title: 'Formal Lounge Marble Flooring' },
      { id: 'gal-3', src: DEFAULT_IMAGES.bookmatchedWall, title: 'Book-Matched Calacatta Lobby' },
      { id: 'gal-4', src: DEFAULT_IMAGES.bathroomMarble, title: 'Minimalist Slate & Travertine Bath' },
      { id: 'gal-5', src: DEFAULT_IMAGES.floorMarble, title: 'Seamless Living Room Porcelain' },
      { id: 'gal-6', src: DEFAULT_IMAGES.laserInstall, title: 'Laser-Aligned Porcelain Slab Fixing' },
    ],
    news: [
      {
        id: 'large-format-slab-standards',
        date: 'October 2026',
        category: 'Technical Guide',
        title: 'Why Laser Substrate Auditing Matters Before Large-Format Slab Fixing',
        excerpt:
          'Even a 4 mm floor undulation can compromise a 120×240 cm porcelain slab. Learn how our site teams verify flatness before mixing adhesive.',
        image: '',
      },
      {
        id: 'waterproofing-islamabad-baths',
        date: 'September 2026',
        category: 'Craftsmanship',
        title: 'Preventing Wet-Area Seepage with Multi-Coat Elastomeric Membranes',
        excerpt:
          'How proper shower gradient engineering, linear drain envelope cuts, and epoxy grouting protect luxury bathrooms for decades.',
        image: '',
      },
      {
        id: 'tiles-crafts-expansion',
        date: 'August 2026',
        category: 'Company Update',
        title: 'Tiles Crafts Expands Dedicated Slab Installation Crews Across Major Cities',
        excerpt:
          "LAALDEEN & SON'S specialized architectural surfaces division now supports project surveys in Islamabad, Rawalpindi, Lahore, and Karachi.",
        image: '',
      },
    ],
  },
  legal: {
    privacyText:
      "Contact information and project photographs submitted via our site survey and consultation forms are used exclusively by LAALDEEN & SON'S and Tiles Crafts to coordinate site visits, prepare written installation estimates, and deliver requested architectural services.",
    termsText:
      'All tile quantity estimates generated by the Tile Calculator are indicative planning figures. Final material requirements, substrate preparation scope, and written installation quotations are issued only following an on-site engineering survey.',
  },
};

function asString(val: unknown, fallback: string, maxLen = 4000): string {
  return typeof val === 'string' ? val.slice(0, maxLen) : fallback;
}

function asUrl(val: unknown, fallback: string): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  if (!trimmed) return '';
  return sanitizeAssetUrl(trimmed) || fallback;
}

function asStringArray(val: unknown, fallback: string[], maxItems = 40): string[] {
  if (!Array.isArray(val)) return fallback;
  return val
    .filter((v): v is string => typeof v === 'string')
    .map((v) => v.slice(0, 600))
    .slice(0, maxItems);
}

export function mergeSiteContent(raw?: unknown): SiteContent {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SITE_CONTENT);
  }
  const src = raw as Record<string, unknown>;
  const def = DEFAULT_SITE_CONTENT;

  const rawCompany = (src.company && typeof src.company === 'object' ? src.company : {}) as Record<string, unknown>;
  const company: CompanyContent = {
    logoUrl: typeof rawCompany.logoUrl === 'string' ? sanitizeAssetUrl(rawCompany.logoUrl) : def.company.logoUrl,
    parentName: asString(rawCompany.parentName, def.company.parentName, 120),
    parentTagline: asString(rawCompany.parentTagline, def.company.parentTagline, 200),
    subBrandName: asString(rawCompany.subBrandName, def.company.subBrandName, 120),
    subBrandSubtitle: asString(rawCompany.subBrandSubtitle, def.company.subBrandSubtitle, 200),
    footerTaglineTilesCrafts: asString(
      rawCompany.footerTaglineTilesCrafts,
      def.company.footerTaglineTilesCrafts,
      300
    ),
    phonePrimary: asString(rawCompany.phonePrimary, def.company.phonePrimary, 40),
    phoneSecondary: asString(rawCompany.phoneSecondary, def.company.phoneSecondary, 40),
    whatsappDigits: asString(rawCompany.whatsappDigits, def.company.whatsappDigits, 30),
    address: asString(rawCompany.address, def.company.address, 400),
    hours: asString(rawCompany.hours, def.company.hours, 120),
    workingHoursLines: asStringArray(rawCompany.workingHoursLines, def.company.workingHoursLines, 10),
    copyrightTilesCrafts: asString(rawCompany.copyrightTilesCrafts, def.company.copyrightTilesCrafts, 180),
    copyrightLaaldeen: asString(rawCompany.copyrightLaaldeen, def.company.copyrightLaaldeen, 180),
  };

  const rawTilesHome = (src.tilesHome && typeof src.tilesHome === 'object'
    ? src.tilesHome
    : {}) as Record<string, unknown>;

  const portfolioProjects: PortfolioProjectItem[] = Array.isArray(rawTilesHome.portfolioProjects)
    ? rawTilesHome.portfolioProjects
        .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === 'object'))
        .slice(0, 60)
        .map((p, idx) => ({
          id: asString(p.id, `proj-${idx + 1}`, 80) || `proj-${idx + 1}`,
          title: asString(p.title, 'Architectural Project', 200),
          location: asString(p.location, '', 160),
          category: asString(p.category, 'Residential', 120),
          year: asString(p.year, '2026', 20),
          summary: asString(p.summary, '', 1200),
          image: sanitizeAssetUrl(p.image),
        }))
    : structuredClone(def.tilesHome.portfolioProjects);

  const aboutCards: AboutCardItem[] = Array.isArray(rawTilesHome.aboutCards)
    ? rawTilesHome.aboutCards
        .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === 'object'))
        .slice(0, 12)
        .map((c) => ({
          title: asString(c.title, 'Standard', 140),
          text: asString(c.text, '', 600),
        }))
    : structuredClone(def.tilesHome.aboutCards);

  const teamMembers: TeamMemberItem[] = Array.isArray(rawTilesHome.teamMembers)
    ? rawTilesHome.teamMembers
        .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === 'object'))
        .slice(0, 60)
        .map((m, idx) => ({
          id: asString(m.id, `team-${idx + 1}`, 80) || `team-${idx + 1}`,
          name: asString(m.name, 'Team Member', 140),
          role: asString(m.role, 'Specialist', 140),
          phone: asString(m.phone, '', 40),
          bio: asString(m.bio, '', 1000),
          photo: sanitizeAssetUrl(m.photo),
        }))
    : structuredClone(def.tilesHome.teamMembers);

  const tilesHome: TilesHomeContent = {
    heroEyebrow: asString(rawTilesHome.heroEyebrow, def.tilesHome.heroEyebrow, 160),
    heroTitle: asString(rawTilesHome.heroTitle, def.tilesHome.heroTitle, 240),
    heroSubtitle: asString(rawTilesHome.heroSubtitle, def.tilesHome.heroSubtitle, 600),
    heroImage: asUrl(rawTilesHome.heroImage, def.tilesHome.heroImage),
    primaryCtaLabel: asString(rawTilesHome.primaryCtaLabel, def.tilesHome.primaryCtaLabel, 80),
    secondaryCtaLabel: asString(rawTilesHome.secondaryCtaLabel, def.tilesHome.secondaryCtaLabel, 80),
    capabilities: asStringArray(rawTilesHome.capabilities, def.tilesHome.capabilities, 6),
    servicesSectionEyebrow: asString(
      rawTilesHome.servicesSectionEyebrow,
      def.tilesHome.servicesSectionEyebrow,
      120
    ),
    servicesSectionTitle: asString(
      rawTilesHome.servicesSectionTitle,
      def.tilesHome.servicesSectionTitle,
      200
    ),
    bannerEyebrow: asString(rawTilesHome.bannerEyebrow, def.tilesHome.bannerEyebrow, 120),
    bannerTitle: asString(rawTilesHome.bannerTitle, def.tilesHome.bannerTitle, 200),
    bannerDescription: asString(rawTilesHome.bannerDescription, def.tilesHome.bannerDescription, 600),
    bannerCtaLabel: asString(rawTilesHome.bannerCtaLabel, def.tilesHome.bannerCtaLabel, 80),
    bannerImage: asUrl(rawTilesHome.bannerImage, def.tilesHome.bannerImage),
    portfolioEyebrow: asString(rawTilesHome.portfolioEyebrow, def.tilesHome.portfolioEyebrow, 120),
    portfolioTitle: asString(rawTilesHome.portfolioTitle, def.tilesHome.portfolioTitle, 200),
    portfolioEmptyTitle: asString(rawTilesHome.portfolioEmptyTitle, def.tilesHome.portfolioEmptyTitle, 200),
    portfolioEmptySubtitle: asString(
      rawTilesHome.portfolioEmptySubtitle,
      def.tilesHome.portfolioEmptySubtitle,
      400
    ),
    portfolioProjects,
    preFooterHeadline: asString(rawTilesHome.preFooterHeadline, def.tilesHome.preFooterHeadline, 200),
    preFooterButtonLabel: asString(
      rawTilesHome.preFooterButtonLabel,
      def.tilesHome.preFooterButtonLabel,
      80
    ),
    aboutEyebrow: asString(rawTilesHome.aboutEyebrow, def.tilesHome.aboutEyebrow, 120),
    aboutHeadline: asString(rawTilesHome.aboutHeadline, def.tilesHome.aboutHeadline, 200),
    aboutSummary: asString(rawTilesHome.aboutSummary, def.tilesHome.aboutSummary, 1000),
    aboutCards,
    whyChooseUsTitle: asString(rawTilesHome.whyChooseUsTitle, def.tilesHome.whyChooseUsTitle, 140),
    whyChooseUsPoints: asStringArray(rawTilesHome.whyChooseUsPoints, def.tilesHome.whyChooseUsPoints, 12),
    teamEyebrow: asString(rawTilesHome.teamEyebrow, def.tilesHome.teamEyebrow, 120),
    teamHeadline: asString(rawTilesHome.teamHeadline, def.tilesHome.teamHeadline, 200),
    teamEmptyText: asString(rawTilesHome.teamEmptyText, def.tilesHome.teamEmptyText, 300),
    teamMembers,
    ratesEyebrow: asString(rawTilesHome.ratesEyebrow, def.tilesHome.ratesEyebrow, 120),
    ratesHeadline: asString(rawTilesHome.ratesHeadline, def.tilesHome.ratesHeadline, 200),
    ratesSummary: asString(rawTilesHome.ratesSummary, def.tilesHome.ratesSummary, 1000),
    professionalsEyebrow: asString(rawTilesHome.professionalsEyebrow, def.tilesHome.professionalsEyebrow, 120),
    professionalsHeadline: asString(
      rawTilesHome.professionalsHeadline,
      def.tilesHome.professionalsHeadline,
      200
    ),
    professionalsSummary: asString(
      rawTilesHome.professionalsSummary,
      def.tilesHome.professionalsSummary,
      1000
    ),
  };

  const tilesServices: TilesServiceItem[] = Array.isArray(src.tilesServices)
    ? src.tilesServices
        .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
        .slice(0, 60)
        .map((s, idx) => {
          const title = asString(s.title, `Service ${idx + 1}`, 200);
          const fallbackSlug = slugifyText(title, `service-${idx + 1}`);
          return {
            slug: slugifyText(asString(s.slug, fallbackSlug, 100), fallbackSlug),
            index: asString(s.index, String(idx + 1).padStart(2, '0'), 16),
            title,
            shortDesc: asString(s.shortDesc, '', 600),
            fullDesc: asString(s.fullDesc, '', 2000),
            image: sanitizeAssetUrl(s.image) || DEFAULT_IMAGES.floorMarble,
            featuredInPakistanGrid: Boolean(s.featuredInPakistanGrid),
            specifications: asStringArray(s.specifications, [], 15),
          };
        })
    : structuredClone(def.tilesServices);

  const cities: CityItem[] = Array.isArray(src.cities)
    ? src.cities
        .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === 'object'))
        .slice(0, 40)
        .map((c, idx) => {
          const cityName = asString(c.city, `City ${idx + 1}`, 80);
          const fallbackSlug = slugifyText(cityName, `city-${idx + 1}`);
          return {
            slug: slugifyText(asString(c.slug, fallbackSlug, 80), fallbackSlug),
            city: cityName,
            headline: asString(c.headline, `Tile Fixing in ${cityName}`, 160),
            summary: asString(c.summary, '', 800),
            areasServed: asStringArray(c.areasServed, [], 25),
          };
        })
    : structuredClone(def.cities);

  const tileCollection: TileCatalogItem[] = Array.isArray(src.tileCollection)
    ? src.tileCollection
        .filter((t): t is Record<string, unknown> => Boolean(t && typeof t === 'object'))
        .slice(0, 120)
        .map((t, idx) => {
          const title = asString(t.title, `Tile ${idx + 1}`, 180);
          const fallbackSlug = slugifyText(title, `tile-${idx + 1}`);
          const rawCategory = asString(t.category, 'Interior Floors', 60) as TileCategory;
          return {
            slug: slugifyText(asString(t.slug, fallbackSlug, 120), fallbackSlug),
            title,
            category: VALID_TILE_CATEGORIES.has(rawCategory) ? rawCategory : 'Interior Floors',
            tags: asStringArray(t.tags, [], 15),
            description: asString(t.description, '', 600),
            image: sanitizeAssetUrl(t.image),
            dimensions: asString(t.dimensions, '', 140),
            finish: asString(t.finish, '', 140),
            recommendedSpaces: asString(t.recommendedSpaces, '', 200),
            swatchGradient: asString(
              t.swatchGradient,
              'linear-gradient(135deg, #f1ece6 0%, #dcd0c3 100%)',
              220
            ),
          };
        })
    : structuredClone(def.tileCollection);

  const showcaseMedia: ShowcaseMediaItem[] = Array.isArray(src.showcaseMedia)
    ? src.showcaseMedia
        .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === 'object'))
        .slice(0, 60)
        .map((m, idx) => {
          const rawCat = asString(m.category, 'Laser & Substrate Audit', 80) as ShowcaseCategory;
          const isVideo = Boolean(m.isVideo);
          return {
            id: asString(m.id, `media-${idx + 1}`, 80) || `media-${idx + 1}`,
            category: VALID_SHOWCASE_CATEGORIES.has(rawCat)
              ? rawCat
              : 'Laser & Substrate Audit',
            title: asString(m.title, `Media ${idx + 1}`, 180),
            summary: asString(m.summary, '', 600),
            image: sanitizeAssetUrl(m.image) || DEFAULT_IMAGES.laserInstall,
            isVideo,
            technicalNotes: asStringArray(m.technicalNotes, [], 12),
            actionLabel:
              m.actionLabel === 'Watch Full Video' || isVideo
                ? 'Watch Full Video'
                : 'Inspect Details',
          };
        })
    : structuredClone(def.showcaseMedia);

  const processSteps: ProcessStepItem[] = Array.isArray(src.processSteps)
    ? src.processSteps
        .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === 'object'))
        .slice(0, 20)
        .map((p, idx) => ({
          step: asString(p.step, String(idx + 1).padStart(2, '0'), 16),
          title: asString(p.title, `Step ${idx + 1}`, 160),
          description: asString(p.description, '', 600),
        }))
    : structuredClone(def.processSteps);

  const rawLaaldeen = (src.laaldeen && typeof src.laaldeen === 'object'
    ? src.laaldeen
    : {}) as Record<string, unknown>;

  const heroSlides: LaaldeenHeroSlide[] = Array.isArray(rawLaaldeen.heroSlides)
    ? rawLaaldeen.heroSlides
        .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
        .slice(0, 15)
        .map((s, idx) => ({
          id: asString(String(s.id ?? `slide-${idx}`), `slide-${idx}`, 60),
          headline: asString(s.headline, 'BUILDING EXCELLENCE.', 240),
          subtitle: asString(s.subtitle, '', 400),
          image: sanitizeAssetUrl(s.image) || DEFAULT_IMAGES.heroVilla,
        }))
    : structuredClone(def.laaldeen.heroSlides);

  const achievements: AchievementMetric[] = Array.isArray(rawLaaldeen.achievements)
    ? rawLaaldeen.achievements
        .filter((a): a is Record<string, unknown> => Boolean(a && typeof a === 'object'))
        .slice(0, 6)
        .map((a) => ({
          value: asString(a.value, '100+', 40),
          label: asString(a.label, 'Metric', 80),
          aboutDetail: asString(a.aboutDetail, asString(a.label, 'Metric', 80), 200),
        }))
    : structuredClone(def.laaldeen.achievements);

  const testimonials: TestimonialItem[] = Array.isArray(rawLaaldeen.testimonials)
    ? rawLaaldeen.testimonials
        .filter((t): t is Record<string, unknown> => Boolean(t && typeof t === 'object'))
        .slice(0, 30)
        .map((t, idx) => ({
          id: asString(t.id, `testi-${idx + 1}`, 80) || `testi-${idx + 1}`,
          clientName: asString(t.clientName, 'Client', 120),
          roleOrProject: asString(t.roleOrProject, '', 140),
          quote: asString(t.quote, '', 800),
        }))
    : structuredClone(def.laaldeen.testimonials);

  const leadership: LeaderItem[] = Array.isArray(rawLaaldeen.leadership)
    ? rawLaaldeen.leadership
        .filter((l): l is Record<string, unknown> => Boolean(l && typeof l === 'object'))
        .slice(0, 20)
        .map((l, idx) => ({
          id: asString(l.id, `leader-${idx + 1}`, 80) || `leader-${idx + 1}`,
          role: asString(l.role, 'Director', 100),
          name: asString(l.name, 'Leader Name', 140),
          phone: asString(l.phone, '', 40),
          bio: asString(l.bio, '', 800),
          photo: sanitizeAssetUrl(l.photo),
        }))
    : structuredClone(def.laaldeen.leadership);

  const laaldeenServices: LaaldeenServiceItem[] = Array.isArray(rawLaaldeen.services)
    ? rawLaaldeen.services
        .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
        .slice(0, 30)
        .map((s, idx) => {
          const title = asString(s.title, `Service ${idx + 1}`, 160);
          const fallbackSlug = slugifyText(title, `laaldeen-service-${idx + 1}`);
          return {
            slug: slugifyText(asString(s.slug, fallbackSlug, 100), fallbackSlug),
            title,
            description: asString(s.description, '', 1000),
            image: sanitizeAssetUrl(s.image) || DEFAULT_IMAGES.heroVilla,
          };
        })
    : structuredClone(def.laaldeen.services);

  const gallery: GalleryItem[] = Array.isArray(rawLaaldeen.gallery)
    ? rawLaaldeen.gallery
        .filter((g): g is Record<string, unknown> => Boolean(g && typeof g === 'object'))
        .slice(0, 60)
        .map((g, idx) => ({
          id: asString(g.id, `gal-${idx + 1}`, 80) || `gal-${idx + 1}`,
          title: asString(g.title, `Gallery Image ${idx + 1}`, 160),
          src: sanitizeAssetUrl(g.src) || DEFAULT_IMAGES.heroVilla,
        }))
    : structuredClone(def.laaldeen.gallery);

  const news: NewsPostItem[] = Array.isArray(rawLaaldeen.news)
    ? rawLaaldeen.news
        .filter((n): n is Record<string, unknown> => Boolean(n && typeof n === 'object'))
        .slice(0, 40)
        .map((n, idx) => ({
          id: asString(n.id, `news-${idx + 1}`, 100) || `news-${idx + 1}`,
          date: asString(n.date, '2026', 60),
          category: asString(n.category, 'Update', 80),
          title: asString(n.title, `Update ${idx + 1}`, 220),
          excerpt: asString(n.excerpt, '', 1200),
          image: sanitizeAssetUrl(n.image),
        }))
    : structuredClone(def.laaldeen.news);

  const laaldeen: LaaldeenContent = {
    heroSlides,
    valuePillars: asStringArray(rawLaaldeen.valuePillars, def.laaldeen.valuePillars, 8),
    achievementsTitle: asString(rawLaaldeen.achievementsTitle, def.laaldeen.achievementsTitle, 140),
    achievementsSubtitle: asString(
      rawLaaldeen.achievementsSubtitle,
      def.laaldeen.achievementsSubtitle,
      200
    ),
    achievements,
    aboutHeadline: asString(rawLaaldeen.aboutHeadline, def.laaldeen.aboutHeadline, 180),
    aboutSummary: asString(rawLaaldeen.aboutSummary, def.laaldeen.aboutSummary, 1000),
    aboutExtendedSummary: asString(
      rawLaaldeen.aboutExtendedSummary,
      def.laaldeen.aboutExtendedSummary,
      2000
    ),
    aboutImage: asUrl(rawLaaldeen.aboutImage, def.laaldeen.aboutImage),
    testimonialsTitle: asString(rawLaaldeen.testimonialsTitle, def.laaldeen.testimonialsTitle, 140),
    testimonialsEmptyText: asString(
      rawLaaldeen.testimonialsEmptyText,
      def.laaldeen.testimonialsEmptyText,
      300
    ),
    testimonials,
    leadership,
    services: laaldeenServices,
    gallery,
    news,
  };

  const rawLegal = (src.legal && typeof src.legal === 'object' ? src.legal : {}) as Record<
    string,
    unknown
  >;
  const legal: LegalContent = {
    privacyText: asString(rawLegal.privacyText, def.legal.privacyText, 4000),
    termsText: asString(rawLegal.termsText, def.legal.termsText, 4000),
  };

  return {
    company,
    tilesHome,
    tilesServices,
    cities,
    tileCollection,
    showcaseMedia,
    processSteps,
    laaldeen,
    legal,
  };
}
