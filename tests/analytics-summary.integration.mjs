// Run against a local esbuild bundle; all network calls and authentication are mocked.
import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import { pathToFileURL } from 'node:url';
const { default: handler } = await import(pathToFileURL(process.argv[2]));
const response = (body,status=200) => new Response(JSON.stringify(body),{status});
const req = (day='2026-12-14', authorization='Bearer mock.jwt.token') => ({method:'GET',headers:{authorization},query:{day}});
const call = async (r) => {
  const output = {headers:{}};
  const res = {setHeader(k,v){output.headers[k]=v},status(v){output.status=v;return this},json(v){output.body=v}};
  await handler(r,res); assert.equal(output.headers['Cache-Control'],'private, no-store'); return output;
};
const hits=[];
process.env.SUPABASE_ANON_KEY='not_a_real_key';
let allowedRole='manager'; let zone='Africa/Cairo'; let hasRows=true;
globalThis.fetch = async (url, init) => {
  hits.push(url);
  if (url.endsWith('/current_staff_role')) return response(allowedRole);
  if (url.includes('oauth2.googleapis.com')) {
    const [,claims] = init.body.get('assertion').split('.');
    assert.equal(JSON.parse(Buffer.from(claims,'base64url')).scope,'https://www.googleapis.com/auth/analytics.readonly');
    return response({access_token:'mock_token',expires_in:3600});
  }
  assert.match(url,/properties\/123:runReport$/);
  const query=JSON.parse(init.body);
  assert.match(JSON.stringify(query.dimensionFilter),/streamId/);
  assert.deepEqual(query.dateRanges,[{startDate:'2026-12-14',endDate:'2026-12-14'}]);
  const row=(d,metrics)=>({dimensionValues:d.map(value=>({value})),metricValues:metrics.map(value=>({value:String(value)}))});
  const rows=hasRows ? query.dimensions?.[0]?.name==='eventName' ? [row(['call_click'],[2])] : query.dimensions ? [row(['google / cpc'],[3])] : [row([],[3,4,80])] : [];
  return response({metadata:{timeZone:zone},rows});
};
assert.equal((await call(req('2026-02-31'))).status,400);
assert.equal((await call(req('2026-12-14',''))).status,401);
assert.equal((await call(req())).status,403);
assert.equal(hits.length,1);
allowedRole='admin';
assert.deepEqual((await call(req())).body,{available:false});
Object.assign(process.env,{MG_GA4_PROPERTY_ID:'123',MG_GA4_WEB_STREAM_ID:'456',MG_GA4_CLIENT_EMAIL:'test@example.test',MG_GA4_PRIVATE_KEY:generateKeyPairSync('rsa',{modulusLength:2048}).privateKey.export({format:'pem',type:'pkcs8'})});
const success=await call(req()); assert.equal(success.status,200);
assert.deepEqual(success.body,{available:true,day:'2026-12-14',activeUsers:3,sessions:4,engagementSecondsPerSession:20,sources:[{source:'google / cpc',sessions:3}],events:{call_click:2,whatsapp_click:0,booking_submit:0}});
hasRows=false;
assert.equal((await call(req())).body.sessions,0);
zone='America/Los_Angeles';
assert.deepEqual((await call(req())).body,{available:false});
console.log('PASS: auth, denied role, unconfigured, populated and empty reports, day and timezone guards, private response.');
