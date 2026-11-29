import {
  DEFAULT_IMAGES,
  DEFAULT_SITE_CONTENT,
  buildPhoneTel,
  buildWhatsAppUrl,
  type TilesServiceItem,
  type CityItem,
  type TileCatalogItem,
  type ShowcaseMediaItem,
} from './siteContentSchema';

export const IMAGES = DEFAULT_IMAGES;

export type ServiceItem = TilesServiceItem;
export type CityPageData = CityItem;
export type { TileCatalogItem, ShowcaseMediaItem };

export const COMPANY_INFO = {
  parentName: DEFAULT_SITE_CONTENT.company.parentName,
  parentTagline: DEFAULT_SITE_CONTENT.company.parentTagline,
  subBrandName: DEFAULT_SITE_CONTENT.company.subBrandName,
  subBrandSubtitle: DEFAULT_SITE_CONTENT.company.subBrandSubtitle,
  phonePrimary: DEFAULT_SITE_CONTENT.company.phonePrimary,
  phonePrimaryTel: buildPhoneTel(DEFAULT_SITE_CONTENT.company.phonePrimary),
  phoneSecondary: DEFAULT_SITE_CONTENT.company.phoneSecondary,
  phoneSecondaryTel: buildPhoneTel(DEFAULT_SITE_CONTENT.company.phoneSecondary),
  whatsappTilesCrafts: buildWhatsAppUrl(
    DEFAULT_SITE_CONTENT.company.whatsappDigits,
    'Hello Tiles Crafts, I am interested in your tile installation services. Please provide more information.'
  ),
  whatsappLaaldeen: buildWhatsAppUrl(
    DEFAULT_SITE_CONTENT.company.whatsappDigits,
    "Assalam o Alaikum, I would like to discuss a project with LAALDEEN & SON'S."
  ),
  address: DEFAULT_SITE_CONTENT.company.address,
  hours: DEFAULT_SITE_CONTENT.company.hours,
  copyrightTilesCrafts: DEFAULT_SITE_CONTENT.company.copyrightTilesCrafts,
  copyrightLaaldeen: DEFAULT_SITE_CONTENT.company.copyrightLaaldeen,
};

export const TILES_CRAFTS_SERVICES = DEFAULT_SITE_CONTENT.tilesServices;
export const CITIES_DATA = DEFAULT_SITE_CONTENT.cities;
export const TILE_COLLECTION = DEFAULT_SITE_CONTENT.tileCollection;
export const SHOWCASE_MEDIA = DEFAULT_SITE_CONTENT.showcaseMedia;
export const INSTALLATION_PROCESS = DEFAULT_SITE_CONTENT.processSteps;
export const LAALDEEN_HERO_SLIDES = DEFAULT_SITE_CONTENT.laaldeen.heroSlides;
export const LAALDEEN_LEADERSHIP = DEFAULT_SITE_CONTENT.laaldeen.leadership.map((l) => ({
  ...l,
  tel: buildPhoneTel(l.phone),
}));
export const LAALDEEN_SERVICES = DEFAULT_SITE_CONTENT.laaldeen.services;
export const LAALDEEN_NEWS = DEFAULT_SITE_CONTENT.laaldeen.news;
