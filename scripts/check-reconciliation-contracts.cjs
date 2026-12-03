const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const sharp = require('sharp');
require.extensions['.ts'] = (module, path) => module._compile(ts.transpileModule(fs.readFileSync(path, 'utf8'), {
  compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true},
}).outputText, path);
const {expectedEntries, readStatement, reconcile, statementText} = require('../lib/test-reconciliation.ts');
const {isReadableLease} = require('../lib/verify-lease-server.ts');
const {POST} = require('../app/api/contracts/verify/route.ts');

async function run() {
  const orders = [
    {reference: 'TEST-1', rent_amount: 750000, total_amount: 750000, payment_status: 'paid', payout_status: 'completed'},
    {reference: 'TEST-2', rent_amount: 500, total_amount: 500, payment_status: 'refunded', payout_status: 'cancelled'},
    {reference: 'TEST-3', rent_amount: 100, total_amount: 100, payment_status: 'failed', payout_status: 'not_ready'},
  ];
  const records = expectedEntries(orders);
  assert.equal(records.length, 4);
  assert.deepEqual(reconcile(orders, readStatement(statementText(records))), []);
  const changed = records.slice(1).map(row => ({...row}));
  changed[0].amount -= 1;
  changed.push({...changed[0]}, {reference:'UNKNOWN',kind:'payment',amount:50});
  const issues = reconcile(orders, changed);
  assert.deepEqual(issues.map(i => i.reasons), [['외부 명세 누락'], ['외부 명세 중복','금액 불일치'], ['내부 완료 기록 없음']]);
  assert.throws(() => readStatement(statementText([]) + '\nTEST-1,payout,1e5'));
  const pdf = fs.readFileSync('public/sample-lease.pdf');
  const brokenPdf = pdf.subarray(0, 300);
  assert.equal(await isReadableLease(pdf, 'application/pdf'), true);
  assert.equal(await isReadableLease(brokenPdf, 'application/pdf'), false);
  for (const [format, mime] of [['png','image/png'], ['jpeg','image/jpeg']]) {
    const bytes = await sharp({create:{width:16,height:16,channels:3,background:'white'}}).toFormat(format).toBuffer();
    assert.equal(await isReadableLease(bytes, mime), true);
    assert.equal(await isReadableLease(bytes.subarray(0,20), mime), false);
    assert.equal(await isReadableLease(bytes,'application/pdf'), false);
  }

  // Exercise the actual route with a private-storage fixture. No network or financial calls.
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://fixture.supabase.co';
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'test-key';
  const owner = '10000000-0000-4000-8000-000000000001';
  const token = 'fixture-access';
  const path = owner + '/draft/lease.pdf';
  let signed = 0, stored = pdf, accessible = true;
  global.fetch = async (input, init) => {
    const req = new Request(input, init);
    assert.equal(req.headers.get('Authorization'), 'Bearer ' + token);
    const url = new URL(req.url);
    assert.equal(url.host, 'fixture.supabase.co');
    if (url.pathname === '/auth/v1/user') return Response.json({id: owner, aud:'authenticated', role:'authenticated', app_metadata:{},user_metadata:{}});
    if (url.pathname.endsWith('/sign/contract-documents/' + path)) {
      signed++;
      return Response.json({signedURL:'/object/signed-fixture'});
    }
    assert.ok(url.pathname.endsWith('/contract-documents/' + path));
    return accessible ? new Response(stored,{headers:{'Content-Type':'application/pdf'}}) : Response.json({message:'Not found'},{status:404});
  };
  function verify(mode, authenticated = true) {
    return POST(new Request('http://localhost/api/contracts/verify', {method:'POST',
      headers:authenticated ? {Authorization:'Bearer ' + token} : {},body:JSON.stringify({path,name:'lease.pdf',mode})}));
  }
  assert.equal((await verify('preview',false)).status,401);
  assert.equal((await verify('check')).status,200);
  assert.equal(signed,0);
  for (const mode of ['preview','download']) assert.ok((await (await verify(mode)).json()).url);
  stored = brokenPdf;
  assert.equal((await verify('preview')).status,422);
  assert.equal((await verify('download')).status,422);
  accessible = false;
  assert.equal((await verify('preview')).status,404);
  assert.equal(signed,2);
  console.log('Passed: reconciliation, refunds, missing/duplicate/mismatched entries, server decoding, private file verification and signed-link gating.');
}
run().catch(error => {console.error(error); process.exitCode = 1;});
