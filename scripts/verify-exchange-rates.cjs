// Focused quote validation and Route Handler tests. Fixtures are synthetic, never live rates.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript'),assert=require('node:assert/strict');
const resolve=Module._resolveFilename;
Module._resolveFilename=function(name,...args){return resolve.call(this,name.startsWith('@/')?path.resolve(__dirname,'../src',name.slice(2)):name,...args);};
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,esModuleInterop:true}}).outputText,f);
const {parseExchangeQuote}=require('../src/lib/exchange-rates');
const {GET}=require('../src/app/api/exchange-rates/route');
const now=Date.UTC(2026,10,7);const fixture={result:'success',base_code:'USD',time_last_update_unix:now/1000,rates:{USD:1,ARS:1000,BRL:5}};
assert.equal(parseExchangeQuote(fixture,'ARS','BRL',now).rate,0.005);
assert.equal(parseExchangeQuote(fixture,'BRL','ARS',now).rate,200);
assert.equal(parseExchangeQuote(fixture,'USD','ARS',now).updatedAt,'2026-11-07T00:00:00.000Z');
assert.throws(()=>parseExchangeQuote(fixture,'USD','PYG',now));
assert.throws(()=>parseExchangeQuote(fixture,'FAKE','USD',now));
assert.throws(()=>parseExchangeQuote({...fixture,base_code:'EUR'},'USD','ARS',now));
assert.throws(()=>parseExchangeQuote({...fixture,time_last_update_unix:(now-73*3600000)/1000},'USD','ARS',now));
assert.throws(()=>parseExchangeQuote({...fixture,time_last_update_unix:(now+3600000)/1000},'USD','ARS',now));
assert.throws(()=>parseExchangeQuote({...fixture,rates:{USD:1,ARS:Infinity}},'USD','ARS',now));
assert.throws(()=>parseExchangeQuote({...fixture,rates:{USD:1,ARS:-1}},'USD','ARS',now));
assert.throws(()=>parseExchangeQuote(null,'USD','ARS',now));
(async()=>{
 const original=global.fetch;let calls=0;
 try {
  global.fetch=async()=>{calls++;throw new Error('Blocked test provider');};
  assert.equal((await GET(new Request('http://localhost/api/exchange-rates?from=BAD&to=USD'))).status,400);
  const same=await GET(new Request('http://localhost/api/exchange-rates?from=USD&to=USD'));assert.equal((await same.json()).rate,1);assert.equal(calls,0);
  const unavailable=await GET(new Request('http://localhost/api/exchange-rates?from=USD&to=ARS'));assert.equal(unavailable.status,503);assert.equal('rate' in await unavailable.json(),false);
  global.fetch=async url=>{assert.equal(url,'https://open.er-api.com/v6/latest/USD');return Response.json({...fixture,time_last_update_unix:Math.floor(Date.now()/1000)});};
  const live=await GET(new Request('http://localhost/api/exchange-rates?from=BRL&to=ARS'));assert.equal(live.status,200);assert.equal((await live.json()).rate,200);
  console.log('19 focused exchange-rate assertions passed (synthetic fixtures; no external rates).');
 }finally{global.fetch=original;}
})().catch(e=>{console.error(e);process.exitCode=1;});
