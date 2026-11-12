/* eslint-disable @typescript-eslint/no-require-imports */
// Focused Phase 4.5 checks: pure goal tracking, planner mapping and AI minimization.
const fs=require("node:fs"),path=require("node:path"),Module=require("node:module"),ts=require("typescript"),assert=require("node:assert/strict");
const resolve=Module._resolveFilename;
Module._resolveFilename=function(name,...args){return resolve.call(this,name.startsWith("@/")?path.resolve(__dirname,"../src",name.slice(2)):name,...args);};
require.extensions[".ts"]=(module,filename)=>module._compile(ts.transpileModule(fs.readFileSync(filename,"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,filename);

const {calculateGoalTracking}=require("../src/lib/goals/tracking");
const {goalFromPlanner}=require("../src/lib/goals/from-planner");
const {buildToolAnalysisContext}=require("../src/lib/assistant/core");

const tracking=calculateGoalTracking(1000,200,[100,50],100,new Date("2026-01-15T00:00:00Z"));
assert.equal(tracking.initialAmount,200);
assert.equal(tracking.contributionsAmount,150);
assert.equal(tracking.savedAmount,350);
assert.equal(tracking.remainingAmount,650);
assert.equal(tracking.progressPercentage,35);
assert.equal(tracking.estimatedMonths,7);
assert.equal(tracking.estimatedCompletionDate,"2026-08-15");
assert.equal(calculateGoalTracking(1000,200,[],0).estimatedCompletionDate,null);
assert.equal(calculateGoalTracking(1000,1000,[100],50).savedAmount,1100);
assert.equal(calculateGoalTracking(1000,1000,[100],50).progressPercentage,100);

const car=goalFromPlanner({toolId:"car",name:"Mi auto",currency:"USD",parameters:{vehiclePrice:9000,transferExpenses:1000,currentSavings:2000,targetMonths:8},result:{totalAcquisitionCost:10000,requiredMonthlySavings:1000}});
assert.equal(car.selectedType,"CAR");
assert.equal(car.targetAmount,10000);
assert.equal(car.currentAmount,2000);
assert.equal(car.periodicContribution,1000);
assert.equal(car.assumedInflation,0);
assert.equal(goalFromPlanner({toolId:"compound-interest",name:"X",currency:"USD",parameters:{},result:{}}),null);

const context=buildToolAnalysisContext({tool:"Meta",origin:"/planificador",parameters:{currency:"USD",targetAmount:1000,uid:"private",email:"a@b.com",nested:{token:"secret",months:5}},results:{progress:40,rows:[1,2,3]}});
assert.match(context,/targetAmount: 1000/u);
assert.match(context,/progress: 40/u);
assert.match(context,/rows\.cantidad: 3/u);
assert.doesNotMatch(context,/private|a@b\.com|secret/u);
assert.ok(context.length<=1600);

console.log("21 focused Phase 4.5 assertions passed: progress, no double counting, estimates, planner mapping and private-field minimization.");
