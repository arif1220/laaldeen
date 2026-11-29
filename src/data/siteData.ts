export const IMAGES = {
  heroInterior: '/src/assets/images/hero_luxury_interior_1795947643771.jpg',
  heroVilla: '/src/assets/images/hero_laaldeen_villa_1795947643756.jpg',
  bookmatchedWall: '/src/assets/images/slab_bookmatched_wall_1795947643838.jpg',
  bathroomMarble: '/src/assets/images/luxury_bathroom_marble_1795947644179.jpg',
  laserInstall: '/src/assets/images/laser_tile_installation_1795947645519.jpg',
  floorMarble: '/src/assets/images/floor_marble_interior_1795947646096.jpg',
} as const;

export const COMPANY_INFO = {
  parentName: "LAALDEEN & SON'S",
  parentTagline: 'Building Excellence. Creating Legacies.',
  subBrandName: 'TILES CRAFTS',
  subBrandSubtitle: "Architectural surfaces · Laaldeen & Son's",
  phonePrimary: '0339-7121712',
  phonePrimaryTel: 'tel:+923397121712',
  phoneSecondary: '0336-7121712',
  phoneSecondaryTel: 'tel:+923367121712',
  whatsappTilesCrafts:
    'https://wa.me/923367121712?text=Hello%20Tiles%20Crafts%2C%20I%20am%20interested%20in%20your%20tile%20installation%20services.%20Please%20provide%20more%20information.',
  whatsappLaaldeen:
    "https://wa.me/923367121712?text=Assalam%20o%20Alaikum%2C%20I%20would%20like%20to%20discuss%20a%20project%20with%20LAALDEEN%20%26%20SON'S.",
  address:
    'Express Highway, Main Soan Muhammadi Town, Street No. 1, Shop No. 15, Near Home Innovation, Islamabad, Pakistan.',
  hours: '9 AM – 5 PM · Friday closed',
  copyrightTilesCrafts: "© 2026 Tiles Crafts · LAALDEEN & SON'S",
  copyrightLaaldeen: "© 2026 LAALDEEN & SON'S. All Rights Reserved.",
};

export interface ServiceItem {
  slug: string;
  index: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  image: string;
  featuredInPakistanGrid: boolean;
  specifications: string[];
}

export const TILES_CRAFTS_SERVICES: ServiceItem[] = [
  {
    slug: 'large-format-slabs',
    index: '01',
    title: 'Large Format Porcelain Slab Installation',
    shortDesc:
      'Professional installation of large-format porcelain slabs for luxury residential and commercial interiors.',
    fullDesc:
      'Engineered handling, vacuum suction lifting, double-buttered polymer-modified adhesive application, and laser-calibrated lippage control for 120×240 cm and 160×320 cm architectural slabs.',
    image: IMAGES.bookmatchedWall,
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
    image: IMAGES.floorMarble,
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
    image: IMAGES.bathroomMarble,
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
    image: IMAGES.bookmatchedWall,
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
    image: IMAGES.floorMarble,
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
    image: IMAGES.bookmatchedWall,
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
    image: IMAGES.laserInstall,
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
    image: IMAGES.bathroomMarble,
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
    image: IMAGES.laserInstall,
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
    image: IMAGES.heroInterior,
    featuredInPakistanGrid: false,
    specifications: [
      'Full CAD elevation & joint-grid mapping',
      'Mixed-material brass & stone inlays',
      'Dedicated site supervisor & QA checklist',
      'Handover inspection & maintenance dossier',
    ],
  },
];

export interface CityPageData {
  slug: string;
  city: string;
  headline: string;
  summary: string;
  areasServed: string[];
}

export const CITIES_DATA: CityPageData[] = [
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
];

export interface TileCatalogItem {
  slug: string;
  title: string;
  category: 'Interior Floors' | 'Bathrooms' | 'Feature Walls' | 'Outdoor';
  tags: string[];
  description: string;
  image: string;
  dimensions: string;
  finish: string;
  recommendedSpaces: string;
  swatchGradient: string;
}

export const TILE_COLLECTION: TileCatalogItem[] = [
  {
    slug: 'reference-beige-glossy-floor-tiles',
    title: 'Beige Glossy Floor Tiles',
    category: 'Interior Floors',
    tags: ['Porcelain Tiles', 'Marble Look Tiles'],
    description: 'Glossy beige floor tiles in an interior hallway.',
    image: IMAGES.floorMarble,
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
    image: IMAGES.floorMarble,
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
    image: IMAGES.bookmatchedWall,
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
    image: IMAGES.floorMarble,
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
    image: IMAGES.heroInterior,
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
    image: IMAGES.floorMarble,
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
    image: IMAGES.laserInstall,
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
    image: IMAGES.bathroomMarble,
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
    image: IMAGES.bathroomMarble,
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
    image: IMAGES.bathroomMarble,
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
    image: IMAGES.bathroomMarble,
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
    image: IMAGES.bookmatchedWall,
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
    image: IMAGES.laserInstall,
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
    image: IMAGES.bookmatchedWall,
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
    image: IMAGES.heroVilla,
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
    image: IMAGES.heroVilla,
    dimensions: '60 × 120 × 2 cm',
    finish: 'R11 Flamed Exterior Porcelain',
    recommendedSpaces: 'Lawns, Pool Decks, Rooftop Terraces',
    swatchGradient: 'linear-gradient(135deg, #98938b 0%, #6d6963 100%)',
  },
];

export interface ShowcaseMediaItem {
  id: string;
  category:
    | 'On-Site Videos'
    | 'Laser & Substrate Audit'
    | 'Precision Cutting & Slope'
    | 'Luxury Bath & Feature Walls';
  title: string;
  summary: string;
  image?: string;
  isVideo?: boolean;
  technicalNotes: string[];
  actionLabel: 'Watch Full Video' | 'Inspect Details';
}

export const SHOWCASE_MEDIA: ShowcaseMediaItem[] = [
  {
    id: 'exec-film',
    category: 'On-Site Videos',
    title: 'On-Site Execution Reference Film',
    summary: 'Reference footage from ArcheTiles Askari 14 project, not Tiles Crafts work.',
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
    image: IMAGES.laserInstall,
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
    image: IMAGES.laserInstall,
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
    image: IMAGES.laserInstall,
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
    image: IMAGES.bathroomMarble,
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
    image: IMAGES.bathroomMarble,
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
    image: IMAGES.laserInstall,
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
    image: IMAGES.bookmatchedWall,
    actionLabel: 'Inspect Details',
    technicalNotes: [
      'Continuous vein flow across vanity backsplash and shower partition',
      'Hydrophobic two-part epoxy grout for long-term stain immunity',
    ],
  },
];

export const INSTALLATION_PROCESS = [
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
];

export const LAALDEEN_HERO_SLIDES = [
  {
    id: 0,
    headline: 'BUILDING EXCELLENCE.\nCREATING LEGACIES.',
    subtitle: 'Transforming Visions Into Exceptional Architectural & Construction Experiences.',
    image: IMAGES.heroVilla,
  },
  {
    id: 1,
    headline: 'ARCHITECTURAL PRECISION.\nTIMELESS CRAFTSMANSHIP.',
    subtitle: 'Delivering Residential, Commercial & Interior Masterpieces Across Pakistan.',
    image: IMAGES.heroInterior,
  },
  {
    id: 2,
    headline: 'BESPOKE INTERIORS.\nCONSIDERED SURFACES.',
    subtitle: 'Integrated Construction & Large-Format Porcelain Finishing Under One Roof.',
    image: IMAGES.bookmatchedWall,
  },
  {
    id: 3,
    headline: 'BUILT ON TRUST.\nDELIVERED ON TIME.',
    subtitle: 'Over a Decade of Engineering Integrity in Islamabad, Rawalpindi & Beyond.',
    image: IMAGES.floorMarble,
  },
];

export const LAALDEEN_LEADERSHIP = [
  {
    role: 'Chairman',
    name: 'Muhammad Sohail Khan',
    phone: '0336-7121712',
    tel: 'tel:+923367121712',
    bio: 'Leads strategic growth, client partnerships, and quality governance across residential and commercial developments.',
  },
  {
    role: 'Managing Director',
    name: 'Muhammad Shoaib Khan',
    phone: '0339-7121712',
    tel: 'tel:+923397121712',
    bio: 'Oversees site execution, architectural surface engineering, and multi-city construction delivery.',
  },
];

export const LAALDEEN_SERVICES = [
  {
    slug: 'architectural-design',
    title: 'Architectural Design',
    description:
      'Concept-to-working-drawing architectural planning tailored for contemporary Pakistani residences and commercial spaces.',
    image: IMAGES.heroVilla,
  },
  {
    slug: 'construction-services',
    title: 'Construction Services',
    description:
      'Turnkey grey-structure and finishing execution with transparent BOQs, structural supervision, and milestone tracking.',
    image: IMAGES.laserInstall,
  },
  {
    slug: 'residential-construction',
    title: 'Residential Construction',
    description:
      'Custom luxury villas, farmhouses, and urban residences crafted for enduring comfort and structural integrity.',
    image: IMAGES.heroInterior,
  },
  {
    slug: 'commercial-construction',
    title: 'Commercial Construction',
    description:
      'Corporate offices, retail plazas, and hospitality interiors engineered for durability and modern brand presence.',
    image: IMAGES.bookmatchedWall,
  },
  {
    slug: 'interior-design',
    title: 'Interior Design',
    description:
      'Cohesive interior architecture uniting natural stone, large-format porcelain, timber joinery, and ambient lighting.',
    image: IMAGES.floorMarble,
  },
];

export const LAALDEEN_NEWS = [
  {
    id: 'large-format-slab-standards',
    date: 'October 2026',
    category: 'Technical Guide',
    title: 'Why Laser Substrate Auditing Matters Before Large-Format Slab Fixing',
    excerpt:
      'Even a 4 mm floor undulation can compromise a 120×240 cm porcelain slab. Learn how our site teams verify flatness before mixing adhesive.',
  },
  {
    id: 'waterproofing-islamabad-baths',
    date: 'September 2026',
    category: 'Craftsmanship',
    title: 'Preventing Wet-Area Seepage with Multi-Coat Elastomeric Membranes',
    excerpt:
      'How proper shower gradient engineering, linear drain envelope cuts, and epoxy grouting protect luxury bathrooms for decades.',
  },
  {
    id: 'tiles-crafts-expansion',
    date: 'August 2026',
    category: 'Company Update',
    title: "Tiles Crafts Expands Dedicated Slab Installation Crews Across Major Cities",
    excerpt:
      "LAALDEEN & SON'S specialized architectural surfaces division now supports project surveys in Islamabad, Rawalpindi, Lahore, and Karachi.",
  },
];
