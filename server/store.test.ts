import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  AppStore,
  createSessionToken,
  verifySessionToken,
  detectImageMimeFromMagicBytes,
} from './store';

function createTempStore(): { store: AppStore; dir: string } {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tc-store-test-'));
  return { store: new AppStore(dir), dir };
}

test('session tokens verify cleanly and reject tampered tokens', () => {
  const token = createSessionToken('admin@laaldeenandsons.com', 60, 'admin', 'Owner');
  const verified = verifySessionToken(token);
  assert.deepEqual(verified, {
    email: 'admin@laaldeenandsons.com',
    role: 'admin',
    fullName: 'Owner',
  });

  const tampered = token.slice(0, -4) + 'AAAA';
  assert.equal(verifySessionToken(tampered), null);
});

test('first-run admin claim locks itself after claiming and registerUser enforces client role afterward', async () => {
  const { store, dir } = createTempStore();
  try {
    assert.equal(store.getAuthStatus().needsSetup, true);

    const claimed = await store.claimInitialAdmin('owner@laaldeenandsons.com', 'StrongPass123!');
    assert.equal(claimed.ok, true);
    assert.ok(claimed.recoveryCode && claimed.recoveryCode.includes('-'));
    assert.equal(store.getAuthStatus().needsSetup, false);

    const secondClaim = await store.claimInitialAdmin('attacker@example.com', 'OtherPass123!');
    assert.equal(secondClaim.ok, false);

    assert.equal(store.verifyAdminCredentials('owner@laaldeenandsons.com', 'StrongPass123!').ok, true);
    assert.equal(store.verifyAdminCredentials('owner@laaldeenandsons.com', 'WrongPass').ok, false);

    // Subsequent signup becomes a client account with recovery code & password reset
    const clientReg = await store.registerUser({
      fullName: 'Bilal Ahmad',
      email: 'bilal@example.com',
      password: 'ClientPass123!',
    });
    assert.equal(clientReg.ok, true);
    assert.equal(clientReg.user?.role, 'client');
    assert.ok(clientReg.recoveryCode);

    // Reset password using recovery code
    const resetRes = await store.resetPasswordWithCode({
      email: 'bilal@example.com',
      code: clientReg.recoveryCode!,
      newPassword: 'NewClientPass99!',
    });
    assert.equal(resetRes.ok, true);
    assert.equal(store.verifyUserCredentials('bilal@example.com', 'ClientPass123!').ok, false);
    assert.equal(store.verifyUserCredentials('bilal@example.com', 'NewClientPass99!').role, 'client');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('enquiry CRUD persists, updates status, and deletes cleanly', async () => {
  const { store, dir } = createTempStore();
  try {
    const created = await store.createEnquiry({
      fullName: 'Usman Tariq',
      email: 'usman@example.com',
      phone: '0339-7121712',
      location: 'DHA Phase 2, Islamabad',
      area: '1800 sq ft',
      surveyDate: '2026-12-10',
      serviceRequired: 'Large Format Porcelain Slab Installation',
      propertyType: 'Residential',
      message: 'Ground floor lobby.',
    });

    assert.ok(created.id.startsWith('TC-'));
    assert.equal(store.listEnquiries().length, 1);

    const updated = await store.updateEnquiryStatus(created.id, 'Survey Scheduled');
    assert.equal(updated?.status, 'Survey Scheduled');

    const deleted = await store.deleteEnquiry(created.id);
    assert.equal(deleted, true);
    assert.equal(store.listEnquiries().length, 0);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('image upload validates magic bytes and prevents path traversal', async () => {
  const { store, dir } = createTempStore();
  try {
    // Valid minimal PNG header
    const pngBuf = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    assert.equal(detectImageMimeFromMagicBytes(pngBuf), 'image/png');

    // Invalid executable/HTML payload disguised as jpg
    const fakeBuf = Buffer.from('<html><script>alert(1)</script></html>', 'utf8');
    assert.equal(detectImageMimeFromMagicBytes(fakeBuf), null);

    assert.throws(() => {
      store.saveUploadedImages([
        { name: '../../evil.jpg', mimeType: 'image/jpeg', dataBase64: fakeBuf.toString('base64') },
      ]);
    });

    const saved = store.saveUploadedImages([
      { name: '../../site.png', mimeType: 'image/png', dataBase64: pngBuf.toString('base64') },
    ]);
    assert.equal(saved.length, 1);
    assert.ok(saved[0].filename.endsWith('.png'));

    assert.equal(store.resolveSafeUploadPath('../db.json'), null);
    assert.ok(store.resolveSafeUploadPath(saved[0].filename)?.endsWith(saved[0].filename));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
