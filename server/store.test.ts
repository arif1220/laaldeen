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
  maskEmail,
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
    assert.equal(store.getAuthStatus().adminEmailHint, null);

    const claimed = await store.claimInitialAdmin('owner@laaldeenandsons.com', 'StrongPass123!');
    assert.equal(claimed.ok, true);
    assert.ok(claimed.recoveryCode && claimed.recoveryCode.includes('-'));
    assert.equal(store.getAuthStatus().needsSetup, false);
    assert.equal(store.getAuthStatus().adminEmailHint, 'ow***@laaldeenandsons.com');
    assert.equal(maskEmail('a@b.com'), 'a***@b.com');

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

test('CMS siteContent CRUD persists edits and intentional empty-array deletions, and reset restores defaults', async () => {
  const { store, dir } = createTempStore();
  try {
    const initial = store.getSiteContent();
    assert.ok(initial.tilesServices.length > 0);
    assert.equal(initial.company.logoUrl, '/assets/laaldeen-logo.png');

    const updated = await store.updateSiteContent({
      ...initial,
      company: {
        ...initial.company,
        logoUrl: '/api/media/cms-00000000-0000-4000-8000-000000000001.png',
        parentTagline: 'Custom Engineering Tagline',
      },
      tilesServices: [],
    });

    assert.equal(updated.company.logoUrl, '/api/media/cms-00000000-0000-4000-8000-000000000001.png');
    assert.equal(updated.company.parentTagline, 'Custom Engineering Tagline');
    assert.equal(updated.tilesServices.length, 0);

    // Explicit clear persists as empty string when cleared intentionally
    const cleared = await store.updateSiteContent({
      ...updated,
      company: { ...updated.company, logoUrl: '' },
    });
    assert.equal(cleared.company.logoUrl, '');

    // Reload directly from disk via a fresh AppStore instance
    const reloadedStore = new AppStore(dir);
    const persisted = reloadedStore.getSiteContent();
    assert.equal(persisted.company.logoUrl, '');
    assert.equal(persisted.company.parentTagline, 'Custom Engineering Tagline');
    assert.equal(persisted.tilesServices.length, 0);

    const reset = await reloadedStore.resetSiteContent();
    assert.equal(reset.company.logoUrl, '/assets/laaldeen-logo.png');
    assert.ok(reset.tilesServices.length > 0);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('CMS media upload generates cms-* files and isolates private enquiry uploads from public media route', () => {
  const { store, dir } = createTempStore();
  try {
    const pngBuf = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const cmsAsset = store.saveCmsMedia({
      name: 'brand-logo.png',
      mimeType: 'image/png',
      dataBase64: pngBuf.toString('base64'),
    });

    assert.match(cmsAsset.filename, /^cms-[a-f0-9-]+\.png$/);
    assert.equal(`/api/media/${cmsAsset.filename}`.startsWith('/api/media/cms-'), true);
    assert.ok(store.resolveSafePublicMediaPath(cmsAsset.filename)?.endsWith(cmsAsset.filename));

    // Customer survey attachments must NOT resolve via the public CMS media resolver
    const enquiryUploads = store.saveUploadedImages([
      { name: 'customer-floor.png', mimeType: 'image/png', dataBase64: pngBuf.toString('base64') },
    ]);
    assert.equal(store.resolveSafePublicMediaPath(enquiryUploads[0].filename), null);
    assert.equal(store.resolveSafePublicMediaPath('../db.json'), null);

    // Reject SVG/HTML XSS payloads disguised as PNG
    const svgBuf = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>', 'utf8');
    assert.throws(() => {
      store.saveCmsMedia({
        name: 'logo.svg',
        mimeType: 'image/png',
        dataBase64: svgBuf.toString('base64'),
      });
    });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('configured ADMIN_EMAIL cannot register as client and logs in strictly as admin even if stale client exists', async () => {
  const { store, dir } = createTempStore();
  const prevEmail = process.env.ADMIN_EMAIL;
  const prevPass = process.env.ADMIN_PASSCODE;
  try {
    // Simulate a user who registered as client BEFORE ADMIN_EMAIL/ADMIN_PASSCODE were set
    await store.claimInitialAdmin('other@example.com', 'FirstAdmin123!');
    const preClient = await store.registerUser({
      fullName: 'Owner Prior',
      email: 'owner@laaldeenandsons.com',
      password: 'ClientPassOld123!',
    });
    assert.equal(preClient.ok, true);
    assert.equal(preClient.user?.role, 'client');

    process.env.ADMIN_EMAIL = 'owner@laaldeenandsons.com';
    process.env.ADMIN_PASSCODE = 'ServerAdminSecret99!';

    const envStatus = store.getAuthStatus();
    assert.equal(envStatus.configuredByEnv, true);
    assert.equal(envStatus.hasEnvEmail, true);
    assert.equal(envStatus.adminEmailHint, 'ow***@laaldeenandsons.com');

    // Attempting to register ADMIN_EMAIL again is blocked
    const dupReg = await store.registerUser({
      fullName: 'Owner',
      email: 'owner@laaldeenandsons.com',
      password: 'AnotherPassword123!',
    });
    assert.equal(dupReg.ok, false);

    // Old client password must NOT drop ADMIN_EMAIL into client view
    assert.equal(store.verifyUserCredentials('owner@laaldeenandsons.com', 'ClientPassOld123!').ok, false);

    // Server ADMIN_PASSCODE logs ADMIN_EMAIL cleanly in as admin
    const adminLogin = store.verifyUserCredentials('owner@laaldeenandsons.com', 'ServerAdminSecret99!');
    assert.equal(adminLogin.ok, true);
    assert.equal(adminLogin.role, 'admin');
  } finally {
    if (prevEmail === undefined) delete process.env.ADMIN_EMAIL;
    else process.env.ADMIN_EMAIL = prevEmail;
    if (prevPass === undefined) delete process.env.ADMIN_PASSCODE;
    else process.env.ADMIN_PASSCODE = prevPass;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('admin user access CRUD lists safely without hashes, manages roles, and blocks self/last-admin removal', async () => {
  const { store, dir } = createTempStore();
  try {
    await store.claimInitialAdmin('owner@laaldeenandsons.com', 'OwnerPass123!');

    // Create client user
    const createdClient = await store.adminCreateUser({
      fullName: 'Saad Khan',
      email: 'saad@example.com',
      password: 'UserPass123!',
      role: 'client',
    });
    assert.equal(createdClient.ok, true);
    assert.equal(createdClient.user?.role, 'client');
    assert.ok(createdClient.recoveryCode?.includes('-'));

    // Listed users must NEVER expose password hashes, salts, or recovery hashes
    const users = store.listUsers();
    assert.equal(users.length, 2);
    for (const u of users) {
      const record = u as unknown as Record<string, unknown>;
      assert.equal('passwordHash' in record, false);
      assert.equal('salt' in record, false);
      assert.equal('recoveryCodeHash' in record, false);
      assert.equal('resetCodeHash' in record, false);
    }

    // Owner cannot self-demote or self-delete
    const ownerUser = users.find((u) => u.email === 'owner@laaldeenandsons.com')!;
    const selfDemote = await store.updateUserRole(ownerUser.id, 'client', 'owner@laaldeenandsons.com');
    assert.equal(selfDemote.ok, false);
    const selfDelete = await store.deleteUser(ownerUser.id, 'owner@laaldeenandsons.com');
    assert.equal(selfDelete.ok, false);

    // Promote client to admin and verify login reflects admin role
    const saadUser = users.find((u) => u.email === 'saad@example.com')!;
    const promoted = await store.updateUserRole(saadUser.id, 'admin', 'owner@laaldeenandsons.com');
    assert.equal(promoted.ok, true);
    assert.equal(promoted.user?.role, 'admin');
    assert.equal(store.verifyUserCredentials('saad@example.com', 'UserPass123!').role, 'admin');

    // Demote back to client and verify login reverts to client
    const demoted = await store.updateUserRole(saadUser.id, 'client', 'owner@laaldeenandsons.com');
    assert.equal(demoted.ok, true);
    assert.equal(demoted.user?.role, 'client');
    assert.equal(store.verifyUserCredentials('saad@example.com', 'UserPass123!').role, 'client');

    // Delete user
    const deleted = await store.deleteUser(saadUser.id, 'owner@laaldeenandsons.com');
    assert.equal(deleted.ok, true);
    assert.equal(store.listUsers().length, 1);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('public Client signup stays strictly Client even on empty DB, and dedicated Admin credentials support custom username + rotation + recovery reset', async () => {
  const { store, dir } = createTempStore();
  try {
    // 1. Fresh DB: public registerUser MUST create a client (never auto-promote to admin)
    assert.equal(store.getAuthStatus().needsSetup, true);
    const publicSignup = await store.registerUser({
      fullName: 'Public Customer',
      email: 'customer@example.com',
      password: 'CustomerPass123!',
    });
    assert.equal(publicSignup.ok, true);
    assert.equal(publicSignup.user?.role, 'client');
    assert.equal(store.getAuthStatus().needsSetup, true);

    // 2. Claim dedicated Admin with a custom Username (non-email) + Password
    const adminSetup = await store.claimInitialAdmin('laaldeen_admin', 'MasterAdminPass1!');
    assert.equal(adminSetup.ok, true);
    assert.ok(adminSetup.recoveryCode && adminSetup.recoveryCode.includes('-'));
    assert.equal(store.getAuthStatus().needsSetup, false);
    assert.equal(store.getAuthStatus().adminEmailHint, 'la***n');

    // Dedicated Admin login succeeds with username; verifyClientCredentials rejects Admin and allows Client
    const adminAuth = store.verifyAdminCredentials('laaldeen_admin', 'MasterAdminPass1!');
    assert.equal(adminAuth.ok, true);
    assert.equal(adminAuth.adminEmail, 'laaldeen_admin');
    assert.equal(store.verifyClientCredentials('laaldeen_admin', 'MasterAdminPass1!').ok, false);
    assert.equal(store.verifyClientCredentials('customer@example.com', 'CustomerPass123!').role, 'client');

    // Client reset cannot reset dedicated Admin
    assert.equal(
      (await store.createPasswordResetCode('laaldeen_admin')).created,
      false
    );

    // 3. Rotate Admin username & password via updateAdminCredentials
    const wrongCurrent = await store.updateAdminCredentials({
      actingAdminEmail: 'laaldeen_admin',
      currentPassword: 'WrongCurrentPassword!',
      newIdentifier: 'boss_admin',
      newPassword: 'UpdatedAdminPass2!',
    });
    assert.equal(wrongCurrent.ok, false);

    const rotated = await store.updateAdminCredentials({
      actingAdminEmail: 'laaldeen_admin',
      currentPassword: 'MasterAdminPass1!',
      newIdentifier: 'boss_admin',
      newPassword: 'UpdatedAdminPass2!',
    });
    assert.equal(rotated.ok, true);
    assert.equal(rotated.email, 'boss_admin');
    assert.equal(store.verifyAdminCredentials('laaldeen_admin', 'MasterAdminPass1!').ok, false);
    assert.equal(store.verifyAdminCredentials('boss_admin', 'UpdatedAdminPass2!').ok, true);

    // 4. Reset dedicated Admin password via Recovery Code
    const adminReset = await store.resetAdminPasswordWithCode({
      identifier: 'boss_admin',
      code: adminSetup.recoveryCode!,
      newPassword: 'RecoveredAdminPass3!',
    });
    assert.equal(adminReset.ok, true);
    assert.equal(store.verifyAdminCredentials('boss_admin', 'UpdatedAdminPass2!').ok, false);
    assert.equal(store.verifyAdminCredentials('boss_admin', 'RecoveredAdminPass3!').ok, true);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('ADMIN_PASSCODE env allows additional User Access admins and permits dashboard credential override + recovery reset', async () => {
  const { store, dir } = createTempStore();
  const prevEmail = process.env.ADMIN_EMAIL;
  const prevPass = process.env.ADMIN_PASSCODE;
  try {
    process.env.ADMIN_EMAIL = 'mehararif630@gmail.com';
    process.env.ADMIN_PASSCODE = 'InitialEnvPass99!';

    assert.equal(store.getAuthStatus().configuredByEnv, true);
    assert.equal(store.verifyAdminCredentials('mehararif630@gmail.com', 'InitialEnvPass99!').ok, true);

    // Extra DB admin created under User Access can log in immediately even when ADMIN_PASSCODE is active
    const createdAdmin = await store.adminCreateUser({
      fullName: 'Site Partner',
      email: 'partner@laaldeenandsons.com',
      password: 'PartnerAdminPass1!',
      role: 'admin',
    });
    assert.equal(createdAdmin.ok, true);
    assert.equal(store.verifyAdminCredentials('partner@laaldeenandsons.com', 'PartnerAdminPass1!').ok, true);
    assert.equal(store.verifyUserCredentials('partner@laaldeenandsons.com', 'PartnerAdminPass1!').role, 'admin');

    // Dashboard override replaces ADMIN_PASSCODE without server env lock error and issues a Recovery Code
    const overridden = await store.updateAdminCredentials({
      actingAdminEmail: 'mehararif630@gmail.com',
      currentPassword: 'InitialEnvPass99!',
      newIdentifier: 'laaldeen_boss',
      newPassword: 'CustomBossPass2026!',
    });
    assert.equal(overridden.ok, true);
    assert.equal(overridden.email, 'laaldeen_boss');
    assert.ok(overridden.recoveryCode && overridden.recoveryCode.includes('-'));

    const postStatus = store.getAuthStatus();
    assert.equal(postStatus.configuredByEnv, false);
    assert.equal(postStatus.overriddenFromEnv, true);
    assert.equal(postStatus.adminEmailHint, 'la***s');

    // Old env passcode no longer works once explicitly overridden; new custom credentials & User Access admin both work
    assert.equal(store.verifyAdminCredentials('mehararif630@gmail.com', 'InitialEnvPass99!').ok, false);
    assert.equal(store.verifyAdminCredentials('laaldeen_boss', 'CustomBossPass2026!').ok, true);
    assert.equal(store.verifyAdminCredentials('partner@laaldeenandsons.com', 'PartnerAdminPass1!').ok, true);

    // Recovery code reset also works with ADMIN_PASSCODE still present in env
    const resetRes = await store.resetAdminPasswordWithCode({
      identifier: 'laaldeen_boss',
      code: overridden.recoveryCode!,
      newPassword: 'ResetViaCode2026!',
    });
    assert.equal(resetRes.ok, true);
    assert.equal(store.verifyAdminCredentials('laaldeen_boss', 'CustomBossPass2026!').ok, false);
    assert.equal(store.verifyAdminCredentials('laaldeen_boss', 'ResetViaCode2026!').ok, true);
  } finally {
    if (prevEmail === undefined) delete process.env.ADMIN_EMAIL;
    else process.env.ADMIN_EMAIL = prevEmail;
    if (prevPass === undefined) delete process.env.ADMIN_PASSCODE;
    else process.env.ADMIN_PASSCODE = prevPass;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
