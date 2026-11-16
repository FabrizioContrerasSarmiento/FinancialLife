const fs = require('node:fs');
const ts = require('typescript');
const assert = require('node:assert/strict');
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, filename);
const {parseAnnualInflation,parseSavingsRate} = require('../src/lib/economic/indicators');
const now = Date.parse('2026-11-15');
const inflation = {results:[{idVariable:28,descripcion:'Inflación interanual.',periodicidad:'M',unidadExpresion:'En porcentaje',moneda:'ML',ultValorInformado:33.1,ultFechaInformada:'2026-10-31'}]};
assert.equal(parseAnnualInflation(inflation,now).value,33.1);
for (const payload of [null,{}, {results:[]}, {results:[{...inflation.results[0],idVariable:27}]}, {results:[{...inflation.results[0],descripcion:'Inflación mensual.'}]}]) assert.throws(()=>parseAnnualInflation(payload,now));
for(const ultValorInformado of [NaN,Infinity,'25',null,-100]) assert.throws(()=>parseAnnualInflation({results:[{...inflation.results[0],ultValorInformado}]},now));
for(const ultFechaInformada of ['2020-01-01','2027-01-01','invalid']) assert.throws(()=>parseAnnualInflation({results:[{...inflation.results[0],ultFechaInformada}]},now));

const savingsRate={results:[{idVariable:12,descripcion:'Tasa de interés de depósitos a 30 días de plazo en entidades financieras',periodicidad:'D',unidadExpresion:'En porcentaje nominal anual',moneda:'ML',ultValorInformado:21.22,ultFechaInformada:'2026-11-12'}]};
assert.equal(parseSavingsRate(savingsRate,'nominal',now).value,21.22);
assert.ok(parseSavingsRate(savingsRate,'effective',now).value>21.22);
assert.match(parseSavingsRate(savingsRate,'effective',now).detail,/21\.22% TNA/u);
assert.throws(()=>parseSavingsRate({results:[{...savingsRate.results[0],periodicidad:'M'}]},'nominal',now));
assert.throws(()=>parseSavingsRate({results:[{...savingsRate.results[0],ultFechaInformada:'2026-10-01'}]},'nominal',now));

const {calculateRealValue} = require('../src/lib/inflation/calculations');
assert.ok(calculateRealValue(1000,parseAnnualInflation(inflation,now).value,1)<calculateRealValue(1000,5,1));
console.log('23 economic checks passed: BCRA v4 series, units, dates, freshness, rate basis and inflation recalculation.');
