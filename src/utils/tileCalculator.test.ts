import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateTiles,
  filterTiles,
  filterMediaItems,
  validateEnquiryForm,
} from './tileCalculator';
import { normalizeApiBase } from './apiClient';
import { mergeSiteContent, sanitizeAssetUrl } from '../data/siteContentSchema';

test('calculateTiles matches baseline 12x10 ft 60x60cm 10% wastage calculation', () => {
  const result = calculateTiles({
    length: 12,
    width: 10,
    unit: 'feet',
    tileSizeId: '60x60',
    wastagePercent: 10,
    tilesPerBox: 4,
  });

  assert.equal(result.areaSqFt.toFixed(2), '120.00');
  assert.equal(result.areaSqM.toFixed(2), '11.15');
  assert.equal(result.tilesBeforeWastage, 31);
  assert.equal(result.extraTiles, 4);
  assert.equal(result.totalTiles, 35);
  assert.equal(result.totalBoxes, 9);
  assert.ok(result.whatsappUrl.includes('Tiles%3A%2035'));
});

test('calculateTiles handles metres and large format slabs accurately', () => {
  const result = calculateTiles({
    length: 5,
    width: 4,
    unit: 'metres',
    tileSizeId: '120x120',
    wastagePercent: 15,
    tilesPerBox: 2,
  });

  assert.equal(result.areaSqM.toFixed(2), '20.00');
  // 20 / 1.44 = 13.888 -> ceil = 14; 13.888 * 1.15 = 15.97 -> ceil = 16
  assert.equal(result.tilesBeforeWastage, 14);
  assert.equal(result.totalTiles, 16);
  assert.equal(result.extraTiles, 2);
  assert.equal(result.totalBoxes, 8);
});

test('calculateTiles handles invalid or zero dimensions gracefully', () => {
  const result = calculateTiles({
    length: 0,
    width: -5,
    unit: 'feet',
    tileSizeId: '60x60',
    wastagePercent: 10,
    tilesPerBox: 4,
  });
  assert.equal(result.totalTiles, 0);
  assert.equal(result.totalBoxes, 0);
});

test('filterTiles filters by category, tags, and search query', () => {
  const sample = [
    { slug: 'a', title: 'Beige Glossy Floor Tiles', category: 'Interior Floors', tags: ['Porcelain Tiles'], description: 'Hallway floor.' },
    { slug: 'b', title: 'Dark Grey Bathroom Tiles', category: 'Bathrooms', tags: ['Bathroom Tiles'], description: 'Slate shower wall.' },
    { slug: 'c', title: 'Red Interlocking Pavers', category: 'Outdoor', tags: ['Outdoor Tiles'], description: 'Courtyard pavers.' },
  ];

  assert.equal(filterTiles(sample, 'All', '').length, 3);
  assert.equal(filterTiles(sample, 'Bathrooms', '').length, 1);
  assert.equal(filterTiles(sample, 'Porcelain Tiles', '').length, 1);
  assert.equal(filterTiles(sample, 'All', 'courtyard').length, 1);
});

test('filterMediaItems filters media showcase categories cleanly', () => {
  const media = [
    { id: '1', category: 'On-Site Videos', title: 'Execution Film' },
    { id: '2', category: 'Laser & Substrate Audit', title: 'Laser Grid' },
  ];
  assert.equal(filterMediaItems(media, 'All Media').length, 2);
  assert.equal(filterMediaItems(media, 'Laser & Substrate Audit').length, 1);
});

test('validateEnquiryForm enforces required contact fields and formats', () => {
  const invalid = validateEnquiryForm({
    fullName: '',
    email: 'not-an-email',
    phone: '123',
    location: '',
    area: '',
    surveyDate: '',
    serviceRequired: '',
    propertyType: '',
    message: '',
  });

  assert.ok(invalid.fullName);
  assert.ok(invalid.email);
  assert.ok(invalid.phone);
  assert.ok(invalid.location);
  assert.ok(invalid.serviceRequired);

  const valid = validateEnquiryForm({
    fullName: 'Tariq Mahmood',
    email: 'tariq@example.com',
    phone: '0339-7121712',
    location: 'DHA Phase 2, Islamabad',
    area: '2400 sq ft',
    surveyDate: '2026-12-05',
    serviceRequired: 'Large Format Porcelain Slab Installation',
    propertyType: 'Residential',
    message: 'Need site survey for main lobby.',
  });

  assert.deepEqual(valid, {});
});

test('normalizeApiBase prevents double /api/api prefixes across env configs', () => {
  assert.equal(normalizeApiBase(undefined), '');
  assert.equal(normalizeApiBase(''), '');
  assert.equal(normalizeApiBase('api'), '');
  assert.equal(normalizeApiBase('/api'), '');
  assert.equal(normalizeApiBase('/api/'), '');
  assert.equal(normalizeApiBase('https://laaldeenandsons.com'), 'https://laaldeenandsons.com');
  assert.equal(normalizeApiBase('https://laaldeenandsons.com/api'), 'https://laaldeenandsons.com');
  assert.equal(normalizeApiBase('https://laaldeenandsons.com/api/'), 'https://laaldeenandsons.com');
});

test('sanitizeAssetUrl blocks XSS URIs while permitting safe relative and HTTPS media URLs', () => {
  assert.equal(sanitizeAssetUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeAssetUrl('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(sanitizeAssetUrl('/api/media/cms-1234.png'), '/api/media/cms-1234.png');
  assert.equal(sanitizeAssetUrl('https://cdn.example.com/logo.webp'), 'https://cdn.example.com/logo.webp');
  assert.equal(sanitizeAssetUrl('/assets/tile-hero.jpg'), '/assets/tile-hero.jpg');
});

test('mergeSiteContent preserves intentional empty arrays when saved by admin while filling defaults for undefined keys', () => {
  const defaultsOnly = mergeSiteContent(undefined);
  assert.ok(defaultsOnly.tilesServices.length > 0);
  assert.ok(defaultsOnly.tileCollection.length > 0);

  const deletedServices = mergeSiteContent({ tilesServices: [] });
  assert.equal(deletedServices.tilesServices.length, 0);
  assert.ok(deletedServices.tileCollection.length > 0);
});

