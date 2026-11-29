export type UnitType = 'feet' | 'metres';

export interface TileSizeOption {
  id: string;
  label: string;
  widthCm: number;
  heightCm: number;
}

export const TILE_SIZES: TileSizeOption[] = [
  { id: '30x30', label: '30 × 30 cm', widthCm: 30, heightCm: 30 },
  { id: '30x60', label: '30 × 60 cm', widthCm: 30, heightCm: 60 },
  { id: '60x60', label: '60 × 60 cm', widthCm: 60, heightCm: 60 },
  { id: '60x120', label: '60 × 120 cm', widthCm: 60, heightCm: 120 },
  { id: '80x80', label: '80 × 80 cm', widthCm: 80, heightCm: 80 },
  { id: '120x120', label: '120 × 120 cm', widthCm: 120, heightCm: 120 },
  { id: '120x240', label: '120 × 240 cm', widthCm: 120, heightCm: 240 },
  { id: '160x320', label: '160 × 320 cm', widthCm: 160, heightCm: 320 },
];

export interface TileCalcInput {
  length: number;
  width: number;
  unit: UnitType;
  tileSizeId: string;
  wastagePercent: number;
  tilesPerBox: number;
}

export interface TileCalcResult {
  areaSqFt: number;
  areaSqM: number;
  tilesBeforeWastage: number;
  extraTiles: number;
  totalTiles: number;
  totalBoxes: number;
  tileLabel: string;
  whatsappUrl: string;
}

const SQ_FT_TO_SQ_M = 0.09290304;
const SQ_M_TO_SQ_FT = 1 / SQ_FT_TO_SQ_M;

export function calculateTiles(input: TileCalcInput): TileCalcResult {
  const safeLength = Number.isFinite(input.length) && input.length > 0 ? input.length : 0;
  const safeWidth = Number.isFinite(input.width) && input.width > 0 ? input.width : 0;
  const safeWastage = Math.max(0, Math.min(50, Number.isFinite(input.wastagePercent) ? input.wastagePercent : 10));
  const safePerBox = Math.max(1, Math.floor(Number.isFinite(input.tilesPerBox) && input.tilesPerBox > 0 ? input.tilesPerBox : 4));

  const tile = TILE_SIZES.find((t) => t.id === input.tileSizeId) ?? TILE_SIZES[2];
  const tileAreaSqM = (tile.widthCm / 100) * (tile.heightCm / 100);

  const areaSqFt =
    input.unit === 'feet' ? safeLength * safeWidth : safeLength * safeWidth * SQ_M_TO_SQ_FT;
  const areaSqM =
    input.unit === 'metres' ? safeLength * safeWidth : safeLength * safeWidth * SQ_FT_TO_SQ_M;

  if (areaSqM <= 0 || tileAreaSqM <= 0) {
    return {
      areaSqFt: 0,
      areaSqM: 0,
      tilesBeforeWastage: 0,
      extraTiles: 0,
      totalTiles: 0,
      totalBoxes: 0,
      tileLabel: tile.label,
      whatsappUrl: 'https://wa.me/923367121712?text=Tiles%20Crafts%20tile%20inquiry',
    };
  }

  const exactTiles = areaSqM / tileAreaSqM;
  const tilesBeforeWastage = Math.ceil(exactTiles);
  const totalTiles = Math.ceil(exactTiles * (1 + safeWastage / 100));
  const extraTiles = Math.max(0, totalTiles - tilesBeforeWastage);
  const totalBoxes = Math.ceil(totalTiles / safePerBox);

  const unitLabel = input.unit === 'feet' ? 'ft' : 'm';
  const tileCode = `${tile.widthCm}x${tile.heightCm} cm`;
  const msg = [
    'Tiles Crafts tile inquiry',
    `Room: ${safeLength} × ${safeWidth} ${unitLabel}`,
    `Tile: ${tileCode}`,
    `Area: ${areaSqFt.toFixed(2)} sq ft`,
    `Wastage: ${safeWastage}%`,
    `Tiles: ${totalTiles}`,
    `Boxes: ${totalBoxes}`,
  ].join('\n');

  return {
    areaSqFt,
    areaSqM,
    tilesBeforeWastage,
    extraTiles,
    totalTiles,
    totalBoxes,
    tileLabel: tile.label,
    whatsappUrl: `https://wa.me/923367121712?text=${encodeURIComponent(msg)}`,
  };
}

export interface TileItemBase {
  slug: string;
  title: string;
  category: string;
  tags?: string[];
  description: string;
}

export function filterTiles<T extends TileItemBase>(
  items: T[],
  activeCategory: string,
  query: string
): T[] {
  const q = query.trim().toLowerCase();
  return items.filter((item) => {
    const matchesCategory =
      activeCategory === 'All' ||
      item.category.toLowerCase() === activeCategory.toLowerCase() ||
      (item.tags ?? []).some((t) => t.toLowerCase() === activeCategory.toLowerCase());
    if (!matchesCategory) return false;
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      (item.tags ?? []).some((t) => t.toLowerCase().includes(q))
    );
  });
}

export interface MediaItemBase {
  id: string;
  category: string;
  title: string;
}

export function filterMediaItems<T extends MediaItemBase>(
  items: T[],
  activeCategory: string
): T[] {
  if (activeCategory === 'All Media') return items;
  return items.filter(
    (item) => item.category.toLowerCase() === activeCategory.toLowerCase()
  );
}

export interface EnquiryFormValues {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  area: string;
  surveyDate: string;
  serviceRequired: string;
  propertyType: string;
  message: string;
}

export interface EnquiryFormErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  location?: string;
  serviceRequired?: string;
}

export function validateEnquiryForm(values: EnquiryFormValues): EnquiryFormErrors {
  const errors: EnquiryFormErrors = {};
  if (!values.fullName.trim() || values.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!values.email.trim() || !emailRegex.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  const digits = values.phone.replace(/\D/g, '');
  if (digits.length < 10) {
    errors.phone = 'Please enter a valid phone number (at least 10 digits).';
  }
  if (!values.location.trim()) {
    errors.location = 'Please specify the project city or sector.';
  }
  if (!values.serviceRequired.trim()) {
    errors.serviceRequired = 'Please select a service.';
  }
  return errors;
}
