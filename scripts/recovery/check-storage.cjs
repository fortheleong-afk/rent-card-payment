// Runs only against the configured QA account. Does not submit or edit an application.
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const sharp = require('sharp');
const { createClient } = require('@supabase/supabase-js');

async function run() {
  const { NEXT_PUBLIC_SUPABASE_URL: url, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key,
    DEMO_USER_ID: expectedUser, DEMO_EMAIL: email, DEMO_PASSWORD: password } = process.env;
  assert.ok(expectedUser && email && password, 'QA identity required');
  const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  assert.ifError(error);
  assert.equal(data.user.id, expectedUser);
  // Every run gets unique bytes and refuses to overwrite an existing object.
  const image = await sharp(crypto.randomBytes(16 * 16 * 3), {
    raw: { width: 16, height: 16, channels: 3 },
  }).png().toBuffer();
  const sha = crypto.createHash('sha256').update(image).digest('hex');
  const existing = await client.from('application_drafts').select('id,state').eq('user_id', expectedUser).maybeSingle();
  assert.ifError(existing.error);
  if (existing.data && existing.data.state !== 'editing') throw new Error('QA draft is not editable');
  const draft = await client.rpc('open_application_draft', { p_new: false });
  assert.ifError(draft.error);
  const path = expectedUser + '/' + draft.data.id + '/' + sha + '.png';
  const bucket = client.storage.from('contract-documents');
  const upload = (bytes) => bucket.upload(path, bytes, { contentType: 'image/png', upsert: false });
  async function removeFixture() {
    const removed = await bucket.remove([path]);
    assert.ifError(removed.error);
    assert.equal(removed.data.length, 1, 'Expected deletion of this run’s synthetic object');
  }
  let owned = false;
  try {
    assert.ifError((await upload(image)).error);
    owned = true;
    const downloaded = await bucket.download(path);
    assert.ifError(downloaded.error);
    const backup = Buffer.from(await downloaded.data.arrayBuffer());
    assert.deepEqual(backup, image);
    await removeFixture();
    owned = false;
    assert.ifError((await upload(backup)).error);
    owned = true;
    const signed = await bucket.createSignedUrl(path, 60);
    assert.ifError(signed.error);
    const response = await fetch(signed.data.signedUrl, { cache: 'no-store' });
    assert.equal(response.status, 200);
    assert.equal(crypto.createHash('sha256').update(Buffer.from(await response.arrayBuffer())).digest('hex'), sha);
    console.log('Private sample restored at its original path and verified through a signed URL.');
  } finally {
    if (owned) await removeFixture();
    if (!existing.data) {
      const discarded = await client.rpc('discard_application_draft', { p_id: draft.data.id, p_revision: draft.data.revision });
      assert.ifError(discarded.error);
    }
  }
}

run().catch((error) => {
  // Storage errors can contain signed URLs. Print a safe status/code only.
  console.error('Storage recovery drill failed.', error.code || error.status || 'Check QA credentials and bucket access.', error.stack?.match(/check-storage\.cjs:\d+/)?.[0] || '');
  process.exitCode = 1;
});
