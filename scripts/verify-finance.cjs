// Focused checks for migrated formulas; no network, services or full suite.
const fs = require('node:fs');
const ts = require('typescript');
const assert = require('node:assert/strict');
require.extensions['.ts'] = (module, filename) => {
  module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
  }).outputText, filename);
};
const finance = require('../src/lib/finance');
const inflation = require('../src/lib/inflation/calculations');
assert.equal(finance.calculateLoanPayment(12000, 0, 12), 1000);
const loan = finance.generateAmortizationSchedule(10000, 1, 12);
assert.equal(loan.length, 12);
assert.ok(Math.abs(loan.at(-1).balance) < 0.01);
assert.ok(Math.abs(loan.at(-1).cumulativePrincipal - 10000) < 0.01);
const compound = finance.calculateCompoundInterest({initialCapital:10000,periodicContribution:500,annualRate:10,years:5,compoundingFrequency:'MONTHLY'});
assert.equal(compound.totalContributions, 40000);
assert.equal(compound.periods.length, 60);
assert.ok(compound.finalBalance > 40000);
assert.equal(finance.calculateSavings({mode:'by_target',targetAmount:12000,currentSavings:0,months:12,annualRate:0}).monthlySavings,1000);
assert.equal(inflation.calculateRealValue(1100,10,1),1000);
assert.equal(inflation.calculateFutureNominalValue(1000,10,1),1100);
assert.throws(() => finance.calculateCompoundInterest({initialCapital:-1,annualRate:10,years:1}));
assert.throws(() => finance.calculateLoanPayment(1000,1,NaN));
console.log('12 financial assertions passed: zero-rate loans, amortization, compound growth, savings, inflation and invalid inputs.');
