import { createClient } from '@supabase/supabase-js';
import { leaseTypeFromName, maxLeaseBytes } from '../../../../lib/lease-format';
import { isReadableLease } from '../../../../lib/verify-lease-server';

export const runtime = 'nodejs';

function result(status: number, code: string, url?: string) {
  return Response.json({ code, url }, { status, headers: { 'Cache-Control': 'private, no-store' } });
}

export async function POST(request: Request) {
  const authorization = request.headers.get('authorization');
  if (!authorization?.startsWith('Bearer ')) return result(401, 'session');
  let input;
  try {
    input = await request.json();
  } catch {
    return result(400, 'invalid');
  }
  const path = input?.path;
  const name = input?.name;
  if (typeof path !== 'string' || path.length > 1024 || path.split('/').length !== 3
    || path.split('/').some(part => !part || part === '.' || part === '..' || part !== part.trim())
    || /[%?#\\\x00-\x1f]/.test(path) || typeof name !== 'string' || name.length > 512
    || /[\/\\\x00-\x1f]/.test(name) || !['check', 'preview', 'download'].includes(input.mode)) return result(400, 'invalid');

  // Both operations use the caller's Storage policies, including admin review authorization.
  const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    global: { headers: { Authorization: authorization } }, auth: { persistSession: false, autoRefreshToken: false },
  });
  try {
    const user = await client.auth.getUser(authorization.slice(7));
    if (!user.data.user) return result(401, 'session');
    const bucket = client.storage.from('contract-documents');
    const stored = await bucket.download(path);
    if (stored.error || !stored.data) return result(404, 'unavailable');
    const file = stored.data;
    const type = file.type.split(';')[0].toLowerCase();
    if (file.size > maxLeaseBytes || leaseTypeFromName(name) !== type || leaseTypeFromName(path) !== type
      || !await isReadableLease(Buffer.from(await file.arrayBuffer()), type)) return result(422, 'replace');
    if (input.mode === 'check') return result(200, 'verified');
    const signed = await bucket.createSignedUrl(path, 300, input.mode === 'download' ? { download: name } : undefined);
    if (!signed.data?.signedUrl || signed.error) return result(403, 'unavailable');
    return result(200, 'verified', signed.data.signedUrl);
  } catch {
    return result(503, 'retry');
  }
}
