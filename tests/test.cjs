const assert = require('node:assert/strict');
const html = require('node:fs').readFileSync(__dirname+'/../index.html','utf8');
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const nodes = Object.fromEntries([...html.matchAll(/id="(\w+)"/g)].map(m=>[m[1],{style:{},dataset:{},classList:{toggle(){},add(){},remove(){}},children:[],setAttribute(k,v){this[k]=v}}]));
nodes.priority.selectedOptions=[{textContent:'Lowest total cost'}];
nodes.delay.value=24; nodes.rate.value=50; nodes.goal.value='cost';
const {evaluate,render,queue,selectLoad,compareRoutes,projectLoads,totals,reportCSV,openDispatch,scenario,rollup,waitAt,quote,routes,bookings,probability,counts,ranked,trained,factors,allocate,noLimits,allocationCSV,flowFile,snapshotData,dispatchReport,reportText,alertCsv,consult,parseRegister,validateRegister,loadAnalysis,registerCSV,makeBrief,allocationRows,carbonCSV,tenderRows,carrierStudy,tenderCSV,prompts}=new Function('document',scripts.join('\n')+'\nreturn {evaluate,render,queue,selectLoad,compareRoutes,projectLoads,totals,reportCSV,openDispatch,scenario,rollup,waitAt,quote,routes,bookings,probability,counts,ranked,trained,factors,allocate,noLimits,allocationCSV,flowFile,snapshotData,dispatchReport,reportText,alertCsv,consult,parseRegister,validateRegister,loadAnalysis,registerCSV,makeBrief,allocationRows,carbonCSV,tenderRows,carrierStudy,tenderCSV,prompts}')({
  getElementById:id=>nodes[id],addEventListener(){}
});
assert.equal(queue.length,36);
assert.equal(nodes.choice.textContent, 'Road detour');
assert.equal(new Set(queue.map(q=>q.id)).size,queue.length);
for(const [i,q] of queue.entries()){
  if(i)assert.ok(queue[i-1].savings>=q.savings);
  const {best,savings}=evaluate(q.delay_h,q.rate,'cost',q.buffer_h);
  assert.deepEqual([best.name,best.late,best.total,savings],[q.action,q.late,q.cost,q.savings]);
  selectLoad(q);
  assert.equal(nodes.choice.textContent,q.action);
}
for(const [group,count] of [['review',8],['safe',8],['save',20],['all',36]]){
  nodes.filter.value=group;
  nodes.filter.onchange();
  assert.equal(nodes.count.textContent,count);
}
nodes.list.onclick({target:{closest:()=>({value:'DE-024'})}});
assert.equal(nodes.choice.textContent,'Express truck');
assert.equal(nodes.cost.textContent,'€550');
assert.equal(nodes.status.textContent,'2 h late');
assert.match(nodes.route.d,/314 151/);
nodes.goal.value='service';render();
assert.equal(nodes.choice.textContent,'Air freight');
assert.match(nodes.delta.innerHTML,/200/);
assert.match(nodes.route.d,/Q550/);
nodes.goal.value='cost';nodes.delay.value=12;render();
assert.match(nodes.route.d,/472 144/);
nodes.reset.onclick();
assert.equal(nodes.choice.textContent,'Express truck');
assert.equal(evaluate(4,250,'cost').best.name,'Wait');
assert.equal(evaluate(12,50,'cost').best.name,'Road detour');
assert.equal(evaluate(48,50,'service').best.late,22);
assert.equal(evaluate(24,0,'cost').best.name,'Wait');
assert.equal(evaluate(21,30,'cost').best.name,'Express truck');
let checks=0;
for(let d=0;d<=48;d++) for(let r=0;r<=250;r+=5) for(const goal of ['service','cost']){
  const {plans,best,savings}=evaluate(d,r,goal);
  assert.equal(savings,Math.max(d-4,0)*r-best.total);
  for(const p of plans){
    assert.ok(p.saved<=d && p.late>=0);
    assert.equal(p.total,p.freight+r*p.late);
    if(goal==='cost')assert.ok(best.total<p.total || best.total===p.total && best.late<=p.late);
    else assert.ok(best.late<p.late || best.late===p.late && best.total<=p.total);
  }
  checks++;
}
console.log(checks,'settings passed plus rendering, reset and example checks');
for(let delay=0;delay<=120;delay+=6){
  for(const priority of ['cost','time']){
    const {choices,best}=compareRoutes(delay,priority);
    assert.equal(choices.length,4);
    for(const c of choices){
      assert.equal(c.fee,Math.max(c.hours-816,0)*40);
      assert.equal(c.total,c.price+c.fee);
      assert.ok(priority==='cost'?best.total<=c.total:best.hours<=c.hours);
    }
    nodes.congestion.value=delay;
    nodes.priority.value=priority;
    nodes.priority.onchange();
    assert.equal(nodes.winner.textContent,best.name);
  }
}
assert.equal(compareRoutes(0,'time').best.name,'Hamburg · Air');
assert.equal(compareRoutes(0,'cost').best.name,'Hamburg · Rail');
assert.equal(compareRoutes(48,'time').best.name,'Rotterdam · Road');
assert.equal(compareRoutes(48,'cost').best.name,'Antwerp · Rail');
nodes.restore.onclick();
assert.equal(nodes.amount.textContent,'€1,850');
assert.equal(nodes.due.textContent,'4h early');
nodes.europe.onclick();
assert.match(nodes.atlas.innerHTML,/Inspect Hamburg/);
nodes.domestic.onclick();
assert.equal(nodes.roadView.hidden,false);
console.log('42 international settings passed, including all four winners');
for(const goal of ['cost','service']){
 const rows=projectLoads(queue,goal);
 const a=totals(rows);
 console.log(goal,a);
 assert.equal(a.fixed+a.safe+a.late,36);
 assert.equal(a.cost,a.fees+a.freight);
 assert.equal(a.net,a.baseline-a.cost);
 assert.equal(a.baseline,19500);
 assert.equal(a.safe,8);
 if(goal==='cost'){
   assert.equal(a.net,9000); assert.equal(a.late,20);
   for(const q of rows)assert.deepEqual([q.net,q.expense,q.remaining],[q.savings,q.cost,q.late]);
 }else for(const q of rows)assert.equal(q.remaining,Math.max(0,q.wait_late-22));
 const csv=reportCSV(rows,goal).trim().split('\r\n');
 assert.equal(csv.length,37);
 assert.equal(csv.slice(1).reduce((s,line)=>s+Number(line.split(',').at(-1)),0),a.net);
}
nodes.overview.onclick();
assert.equal(nodes.ops.hidden,false);
nodes.carrierScope.value='Carrier A';nodes.carrierScope.onchange();
assert.match(nodes.band.innerHTML,/3,830/);
nodes.defaultOps.onclick();
nodes.lookup.value='DE-024';nodes.lookup.oninput();
assert.equal(nodes.cases.textContent,'Exception centre · 1');
nodes.strategy.value='service';nodes.strategy.onchange();
assert.equal(nodes.download.disabled,true);
nodes.caseType.value='fixed';nodes.caseType.onchange();
assert.equal(nodes.download.disabled,false);
openDispatch('DE-024');
assert.equal(nodes.choice.textContent,'Air freight');
assert.equal(nodes.roadView.hidden,false);
console.log('Operations projections, export, filters and handoff passed');
assert.equal(waitAt(780,780,36),36);
assert.equal(waitAt(816,780,36),0);
const both={port:48,rail:36,fuel:25};
const hh=quote(bookings[0],routes[0],both);
assert.deepEqual([hh.portWait,hh.railWait,hh.surcharge],[48,0,5]);
assert.equal(quote(bookings[0],routes[0],{...both,port:12}).railWait,24);
for(const rule of ['cost','service'])console.log(rule,rollup(scenario(both,rule)));
console.log(rollup(scenario({port:0,rail:0,fuel:0},'cost')));
let combinations=0;
for(let port=0;port<=120;port+=6)for(let rail=0;rail<=96;rail+=6)for(let fuel=0;fuel<=100;fuel+=5){
 const costPlan=scenario({port,rail,fuel},'cost'),servicePlan=scenario({port,rail,fuel},'service');
 for(const [i,x] of costPlan.entries()){
   const y=servicePlan[i];
   assert.ok(x.net>=0 && y.best.late<=x.best.late && y.best.total>=x.best.total);
   for(const [j,o] of x.options.entries()){
     const r=routes[j];
     const eta=x.b.start+r.sea;
     const ready=(r.port==='Hamburg'?Math.max(756+port,eta):eta)+r.handling;
     const dispatch=r.mode==='Rail'?Math.max(ready,780+rail):ready;
     assert.equal(o.transit,dispatch+r.inland+2-x.b.start);
     assert.equal(o.total,r.price+o.surcharge+x.b.rate*Math.max(0,o.transit-x.b.due));
     assert.ok(o.total>=x.best.total && o.late>=y.best.late);
   }
 }
 combinations+=2;
}
assert.deepEqual(rollup(scenario(both,'cost')),{base:21260,keep:27185,best:23115,before:5,after:1,changed:6});
assert.equal(rollup(scenario(both,'service')).after,0);
nodes.simulate.onclick();assert.equal(nodes.network.hidden,true);assert.equal(nodes.sim.hidden,false);
nodes.clearShock.onclick();assert.match(nodes.impact.innerHTML,/0 of 12/);
nodes.combined.onclick();assert.match(nodes.impact.innerHTML,/4,070/);
console.log(combinations,'scenario settings passed');
console.log(scenario(both,'cost').filter(x=>x.best.late).map(x=>[x.b.id,x.best.name,x.best.late,x.best.total,scenario(both,'service').find(y=>y.b.id===x.b.id).best.name]));
const fs=require('node:fs');
const samples=fs.readFileSync(__dirname+'/../data/holdout.csv','utf8').trim().split(/\r?\n/).slice(1);
assert.equal(samples.length,732);
let err=0;
for(const line of samples){
 const [date,d,b,t,w,y,split,p]=line.split(',');
 assert.ok(date>='2026-09-01' && split==='test');
 const result=probability([+d,+b,+t,+w]);
 assert.ok(Math.abs(result-Number(p))<1e-12);
 err+=(result-y)**2;
}
assert.ok(Math.abs(err/732-trained.stats.model)<1e-12);
for(let cut=5;cut<=95;cut+=5){
 const c=counts(cut/100);
 assert.equal(c.tp+c.fp+c.tn+c.fn,732);
 nodes.cut.value=cut;nodes.cut.oninput();
}
assert.equal(ranked.length,36);
for(const q of ranked)assert.ok(factors(q).every(r=>Number.isFinite(r.delta)));
nodes.predict.onclick();assert.equal(nodes.risk.hidden,false);
nodes.riskRows.onclick({target:{closest:()=>({dataset:{load:'DE-024'}})}});
nodes.reviewRisk.onclick();
assert.match(nodes.meta.textContent,/DE-024/);
console.log('Holdout parity, thresholds and risk navigation passed',counts(.65),ranked.filter(q=>q.p>=.65).length);
console.log(ranked.filter(q=>q.p>.35 && q.p<.85).map(q=>[q.id,q.p]));
const limits={budget:3500,truck:4,air:1};
for(const goal of ['cost','delivery'])for(const priority of ['','DE-024','DE-031']){
 const {actions,...info}=allocate(queue,limits,goal,priority);
 console.log(goal,priority,JSON.stringify(info));
}
const reference=JSON.parse(fs.readFileSync(__dirname+'/reference.json','utf8'));
for(const [goal,priority,budget,truck,air,expected] of reference){
 const bounds={budget,truck,air},p=allocate(queue,bounds,goal,priority);
 assert.deepEqual([p.urgent,goal==='delivery'?p.misses:0,p.cost,p.hours,p.spend],expected);
 assert.equal(p.actions.length,36);
 assert.ok(p.actions.filter(x=>x.name==='Air freight').length<=air);
 assert.ok(p.actions.filter(x=>x.name==='Express truck').length<=truck);
 assert.ok(p.spend<=budget);
 const lines=allocationCSV({plan:p,free:noLimits(queue,goal,priority),limits:bounds,rule:goal,priority}).split('\r\n').slice(1);
 assert.equal(lines.length,36);
 assert.equal(lines.reduce((sum,line)=>sum+Number(line.split(',')[11]),0),p.cost);
}
for(const goal of ['cost','delivery']){
 const unlimited=allocate(queue,{budget:20000,truck:28,air:28},goal,'');
 assert.equal(unlimited.cost,noLimits(queue,goal,'').cost);
}
nodes.allocateTab.onclick();
assert.equal(nodes.capacity.hidden,false);
nodes.protect.value='DE-024';nodes.protect.onchange();
assert.match(nodes.insight.innerHTML,/1,680/);
nodes.resetCap.onclick();assert.match(nodes.insight.innerHTML,/8,180/);
console.log('All 30 Python comparisons, budget and capacity checks, CSV and reset passed');
nodes.autoTab.onclick();
assert.equal(nodes.automation.hidden,false);
const snapshot=snapshotData(),summary=dispatchReport(snapshot);
console.log(summary.summary);
assert.equal(summary.alerts.length,21);
assert.equal(summary.penalties+summary.freight,11320);
assert.throws(()=>dispatchReport({...snapshot,loads:snapshot.loads.concat(snapshot.loads[0])}));
const fixture=(late,penalty)=>dispatchReport({...snapshot,loads:[{...snapshot.loads[0],late,penalty}]});
assert.equal(fixture(8,10).lead,1);
assert.equal(fixture(1,500).lead,1);
assert.equal(fixture(8,500).alerts.length,1);
assert.equal(fixture(7,499).desk,1);
assert.equal(fixture(0,0).alerts.length,0);
function validateWorkflow(data){
 const wf=JSON.parse(JSON.stringify(flowFile(data)));
 assert.equal(wf.active,false);
 const outputs={};
 for(const n of wf.nodes){
   assert.ok(!n.credentials);
   if(n.type==='n8n-nodes-base.code'){
     const upstream=Object.keys(wf.connections).find(k=>wf.connections[k].main[0].some(e=>e.node===n.name));
     outputs[n.name]=new Function('$input',n.parameters.jsCode)({first:()=>outputs[upstream][0]});
   }else assert.ok(['n8n-nodes-base.manualTrigger','n8n-nodes-base.scheduleTrigger'].includes(n.type));
 }
 const expected=dispatchReport(data);
 assert.equal(outputs['Daily report'][0].json.summary,expected.summary);
 assert.equal(outputs['Shift lead alerts'].length,expected.lead);
 assert.equal(outputs['Dispatch reviews'].length,expected.desk);
 const ids=[...outputs['Shift lead alerts'],...outputs['Dispatch reviews']].map(x=>x.json.id);
 assert.equal(new Set(ids).size,expected.alerts.length);
 return wf;
}
const wf=validateWorkflow(snapshot);
for(const hours of [1,8,36])for(const fee of [50,500,2000])validateWorkflow({...snapshot,hours,fee});
if(process.argv.includes('--export')){
 for(const [name,body] of [['FreightScope.n8n.json',JSON.stringify(wf,null,2)],['daily-report.txt',reportText()],['alerts.csv',alertCsv().replace(/\r\n/g,'\n')]])fs.writeFileSync(__dirname+'/../'+(name.endsWith('.json')?'automation/':'examples/')+name,body);
}
nodes.alertsList.onclick({target:{closest:()=>({dataset:{load:'DE-031'}})}});
assert.match(nodes.queueHeading.textContent,/20 open/);
nodes.lateLimit.value=36;nodes.feeLimit.value=2000;nodes.lateLimit.oninput();
assert.match(nodes.queueHeading.textContent,/21 open/);
nodes.alertView.value='lead';nodes.alertView.onchange();assert.equal(nodes.alertsCSV.disabled,true);
nodes.aim.value='delivery';nodes.aim.onchange();nodes.autoTab.onclick();
assert.equal(dispatchReport(snapshotData()).alerts.length,13);
validateWorkflow(snapshotData());
console.log('Automation rules, routing, workflow Code nodes in Node.js and updated allocation passed');
nodes.resetCap.onclick();nodes.ruleReset.onclick();nodes.combined.onclick();nodes.rule.value='cost';nodes.cut.value=65;
nodes.copilotTab.onclick();
assert.equal(nodes.copilot.hidden,false);
for(const q of prompts){const a=consult(q);console.log(q,a.title);assert.ok(a.source)}
assert.match(consult(prompts[0]).title,/12 shift-lead alerts · 9/);
assert.match(consult('DE024').title,/12 h late/);
assert.match(consult('cn-051').body,/€25/);
assert.equal(consult('Hamburg closure 2 days').title,consult(prompts[3]).title);
assert.equal(consult(prompts[3]).rows[1][1],'€'+rollup(scenario({port:48,rail:0,fuel:0},'cost')).best.toLocaleString('en-GB'));
assert.equal(nodes.strike.value,36);
assert.equal(+nodes.spend.value,3500);
assert.match(consult('budget €0').body,/8 of 36/);
assert.match(consult('how much are we saving?').title,/8,180/);
for(const s of ['hello','book DE-020','budget €25000','hamburg closes for 999 hours','DE-999','CN-037','DE-024 vs DE-036','<img src=x>'])assert.equal(consult(s).source,'');
nodes.aim.value='delivery';nodes.aim.onchange();
assert.match(consult('summary').body,/23 of 36/);
nodes.ruleReset.onclick();
assert.equal(consult('show alerts').rows.length,5);
console.log('Copilot queries, alternate settings and scope checks passed');
nodes.restore.onclick();
nodes.world.onclick();
assert.match(nodes.atlas.innerHTML,/animateMotion/);
assert.match(nodes.atlas.innerHTML,/Shanghai/);
nodes.europe.onclick();
assert.match(nodes.atlas.innerHTML,/animateMotion/);
assert.match(nodes.atlas.innerHTML,/Inspect Hamburg/);
console.log('Route animation and regional map checks passed');
nodes.congestion.value=12;
nodes.priority.value='time';
nodes.tourStart.onclick();
assert.match(nodes.tourDetail.textContent,/1,680/);
nodes.tourNext.onclick();
assert.match(nodes.tourTitle.textContent,/3,200/);
assert.match(nodes.tourDetail.textContent,/1,520/);
nodes.tourNext.onclick();
assert.match(nodes.tourTitle.textContent,/Antwerp.*1,350/);
nodes.tourBack.onclick();
assert.match(nodes.tourTitle.textContent,/3,200/);
nodes.tourExit.onclick();
assert.deepEqual([nodes.congestion.value,nodes.priority.value],[12,'time']);
nodes.tourStart.onclick();
for(let i=0;i<3;i++)nodes.tourNext.onclick();
assert.equal(nodes.tour.hidden,true);
assert.equal(nodes.winner.textContent,'Antwerp · Rail');
console.log('Guided demo, back, exit and route comparison passed');
const checkFile=text=>validateRegister(parseRegister(text));
const register=checkFile(require('node:fs').readFileSync(__dirname+'/../data/shipments.csv','utf8'));
assert.equal(register.rows.length,36);
for(const goal of ['cost','service']){
 const imported=loadAnalysis(register.rows,goal);
 assert.deepEqual(totals(imported),totals(projectLoads(queue,goal)));
}
const hdr='id,carrier,delay_h,buffer_h,rate\n';
assert.equal(checkFile(hdr+'A,B,4,0,50\na,C,4,0,2').errors.length,1);
assert.equal(checkFile(hdr+'A,B,-4,0,3.456').rows.length,0);
assert.equal(checkFile(hdr+'A,=B,4,0,1').rows.length,0);
assert.throws(()=>checkFile('id,carrier\nA,B'));
assert.throws(()=>checkFile(hdr+'A,"B,1,2,3'));
const money=checkFile('carrier;id;delay_h;rate;buffer_h\n"ACME, GmbH";B;3;12,55;0');
assert.equal(loadAnalysis(money.rows,'cost')[0].expense,37.65);
assert.equal(checkFile(registerCSV([hdr.trim().split(','),['A','ACME, Ltd',4,0,20]])).rows[0].carrier,'ACME, Ltd');
console.log('Import checks passed for CSV validation, decimal rates, exports and both priorities');
const briefPlan=allocate(queue,{budget:3500,truck:4,air:1},'cost','');
const briefRows=allocationRows(queue,briefPlan);
assert.equal(totals(briefRows).cost,11320);
const demoBrief=makeBrief(briefRows,'Synthetic allocation','cost','€3,500 budget · 4 truck slots · 1 air slot','Sample scenario');
for(const value of ['€11,320','€8,180','€7,900','€3,420','15 / 36','Carrier A','Carrier B','Carrier C'])assert.ok(demoBrief.includes(value),value);
assert.doesNotMatch(demoBrief,/NaN|undefined|<script/);
const independentBrief=makeBrief(projectLoads(queue,'cost'),'Synthetic operations','cost','All carriers','Sample');
assert.match(independentBrief,/€9,000/);
assert.match(independentBrief,/€10,500/);
const safeBrief=makeBrief(loadAnalysis([{...money.rows[0],carrier:'A<img src=x>',wait_late:0,delay_h:0}],'service'),'Imported register','service','All','Sample');
assert.match(safeBrief,/No late arrivals/);
assert.match(safeBrief,/A&lt;img/);
assert.doesNotMatch(safeBrief,/<img|NaN/);
const costly=makeBrief(loadAnalysis(checkFile(hdr+'A,B,6,0,1').rows,'service'),'Imported register','service','All','Sample');
assert.match(costly,/€174 more/);
if(process.argv.includes('--sample'))require('node:fs').writeFileSync(__dirname+'/../examples/FreightScope-Management-Report.html',demoBrief);
console.log('Management reports passed for allocation, operations, imports, escaping and extra cost');
nodes.restore.onclick();
const baseClimate=compareRoutes(0,'carbon');
assert.equal(baseClimate.best.id,2);
assert.equal(baseClimate.choices[0].impact.sea,22.56);
assert.equal(baseClimate.choices[2].impact.kg.toFixed(2),'25.35');
for(let payload=5;payload<=20;payload++){
 nodes.seaLoad.value=payload;nodes.seaLoad.oninput();
 for(let delay=0;delay<=120;delay+=6){
  const {choices,best}=compareRoutes(delay,'carbon');
  assert.ok(best.difference<=0);
  assert.equal(best.impact.kg,Math.min(...choices.filter(c=>c.hours<=816).map(c=>c.impact.kg)));
  assert.equal(choices[0].total,1680+40*Math.max(0,delay-10));
  const csv=carbonCSV(choices,best,'carbon',delay,payload).trim().split('\n');
  assert.equal(csv.length,5);
  assert.equal(csv.filter(s=>s.includes(',true,')).length,1);
  for(const [i,r] of choices.entries()){
   assert.ok(Math.abs(+csv[i+1].split(',').at(-1)-r.impact.kg)<0.000051);
   assert.ok(Math.abs(r.impact.sea*payload-[225.6,217.704,218.832,225.6][i])<1e-8);
  }
 }
}
nodes.restore.onclick();
assert.equal(nodes.seaLoad.value,10);
console.log('336 emissions settings, deadlines, mass allocation, CSV and reset passed');
nodes.congestion.value=0;
nodes.priority.value='carbon';
nodes.priority.onchange();
assert.match(nodes.winner.textContent,/Antwerp/);
assert.match(nodes.climateText.textContent,/€170 more/);
assert.match(nodes.climateBest.textContent,/25.35 kg/);
nodes.carbonBars.onclick({target:{closest:()=>({dataset:{route:'3'}})}});
assert.match(nodes.climateLegs.textContent,/Air 610 km/);
assert.match(nodes.winner.textContent,/Antwerp/);
assert.match(nodes.offers.innerHTML,/274.75/);
console.log('Route selection, footprint labels and cost comparison passed');
assert.equal(tenderRows.length,1080);
const matched=new Map();
for(const r of tenderRows){
 if(!matched.has(r.load))matched.set(r.load,[]);
 matched.get(r.load).push(r);
 assert.equal(r.late,Math.max(0,r.disruption+r.extra-r.margin));
}
assert.equal(matched.size,360);
for(const trip of matched.values()){
 assert.equal(new Set(trip.map(r=>r.carrier)).size,3);
 assert.equal(new Set(trip.map(r=>r.disruption)).size,1);
 assert.equal(new Set(trip.map(r=>r.day)).size,1);
}
for(const days of [30,60,90])for(const rate of [0,5,50,100,200])for(const floor of [0,65,85,86,90,95,100]){
 const expected=carrierStudy(tenderRows,days,floor,rate,'cost');
 for(const order of ['quote','service','cost']){
  const model=carrierStudy(tenderRows,days,floor,rate,order);
  assert.equal(model.winner?.name,expected.winner?.name);
  assert.equal(tenderCSV(model).split('\n').length,4);
  for(const [i,c] of model.cards.entries()){
   assert.equal(c.n,4*days);
   assert.equal(c.periods.length,days/30);
   assert.equal(c.periods.reduce((s,p)=>s+p.total,0),c.total);
   assert.equal(c.total,c.quote+rate*c.hours);
   assert.equal(c.qualifies,c.onTime>=floor);
   if(c.qualifies)assert.ok(model.winner.avg<=c.avg);
   const prev=model.cards[i-1];
   if(i)assert.ok(order==='quote'?prev.quote<=c.quote:order==='service'?prev.onTime>=c.onTime:prev.total<=c.total);
  }
 }
}
nodes.benchReset.onclick();nodes.benchTab.onclick();
assert.equal(nodes.bench.hidden,false);
assert.match(nodes.benchName.textContent,/Carrier B.*703.26/);
nodes.benchFloor.value=90;nodes.benchFloor.oninput();
assert.match(nodes.benchName.textContent,/Carrier C.*726.18/);
nodes.benchFloor.value=100;nodes.benchFloor.oninput();
assert.match(nodes.benchName.textContent,/No carrier/);
nodes.benchCards.onclick({target:{closest:()=>({dataset:{bench:'Carrier A'}})}});
assert.match(nodes.benchFocus.textContent,/Carrier A/);
nodes.ocean.onclick();assert.equal(nodes.bench.hidden,true);
console.log('Carrier matching, 315 tender configurations, ranking, export and navigation passed');
const publicationLimits={budget:3500,truck:4,air:1};
const deliveryPlan=allocate(queue,publicationLimits,'delivery','');
assert.deepEqual([deliveryPlan.cost,36-deliveryPlan.misses],[16020,23]);
assert.equal(deliveryPlan.cost-briefPlan.cost,4700);
assert.deepEqual([briefPlan.cost,36-briefPlan.misses],[11320,15]);
const pageIds=[...html.matchAll(/\sid="([\w-]+)"/g)].map(m=>m[1]);
assert.equal(pageIds.length,new Set(pageIds).size);
assert.doesNotMatch(html,/__(?:LAND|BORDERS|MODEL|QUEUE|PLANS|REPORT_SCRIPT|TENDER|CLIMATE)__/);
assert.doesNotMatch(html,/<script[^>]+src=|<link[^>]+stylesheet/i);
console.log('Release figures, unique IDs and embedded assets passed');

// Maritime network. Exercise the same source embedded in the offline app.
const sea = new Function(fs.readFileSync(__dirname+'/../src/maritime.js','utf8')+
  ';return {fleet26,marineState,passages,marinePorts,events27,impact27,track27,recovery28,assess29,timeline29,stamp29,brief30,export30,briefBody30}')();
const exposure=(site,h)=>sea.fleet26.filter(v=>sea.marineState(v,h,site).status==='Exposed');
assert.equal(new Set(sea.fleet26.map(v=>v.id)).size,9);
assert.equal(Object.keys(sea.passages).length,6);
assert.equal(Object.keys(sea.marinePorts).length,11);
for(const [site,h,count,teu] of [
  ['Suez Canal',0,3,900],['Suez Canal',72,2,615],
  ['Strait of Hormuz',0,2,575],['Strait of Hormuz',6,1,360],
  ['Panama Canal',0,1,148],['Panama Canal',72,0,0],
  ['Hamburg',0,2,760],['Strait of Malacca',0,1,215]]){
  const exposed=exposure(site,h);
  assert.equal(exposed.length,count,site);
  assert.equal(exposed.reduce((n,v)=>n+v.teu,0),teu);
}
for(const v of sea.fleet26){
  assert.ok(v.km.every((k,j)=>Number.isFinite(k)&&(!j||k>v.km[j-1])));
  for(const key of Object.keys(sea.passages)){
    let n=Infinity;
    for(let i=0;i<=72;i++){
      const s=sea.marineState(v,i,key);
      assert.ok(Number.isFinite(s.x+s.y)&&s.fraction<=1);
      const pending=Number(s.status==='Exposed');
      assert.ok(pending<=n);
      n=pending;
    }
  }
  assert.equal(sea.marineState(v,v.arrival,v.dest).status,'Arrived');
}
assert.equal(sea.marineState(sea.fleet26[7],0,'Suez Canal').status,'Bypasses');
assert.equal(sea.marineState(sea.fleet26[0],0,'Strait of Hormuz').status,'Bypasses');
console.log('Maritime exposure, waypoint progress, port arrivals and bypasses passed');
for(const [i,[site,title,end]] of sea.events27.entries()){
  const event={site,end};
  const hits=sea.fleet26.map(v=>sea.impact27(v,event)).filter(Boolean);
  assert.deepEqual(hits.map(hit=>hit.v.id),[['FS-104'],['FS-102'],['FS-103'],['FS-106'],['FS-103'],['FS-101','FS-109'],['FS-104']][i]);
  const {v,due,delay,arrival,cost}=hits[0];
  assert.equal(delay,end-due);
  assert.equal(cost,Math.round(v.teu*delay/2));
  assert.equal(sea.impact27(v,{site,end:due}),null);
  const at=h=>sea.track27(v,h,site,event);
  assert.ok(at(due).held);
  assert.equal(at(due).fraction,at(end-0.01).fraction);
  assert.equal(at(end).status,site===v.dest?'Arrived':'Cleared');
  assert.equal(sea.track27(v,arrival,v.dest,event).status,'Arrived');
  console.log(title,v.name,delay.toFixed(1),cost);
}
console.log('Incident forecasts, holds, costs and reopening passed');
for(const [site,,end] of sea.events27){
  for(const v of sea.fleet26){
    const hit=sea.impact27(v,{site,end});
    if(!hit)continue;
    const plan=sea.recovery28(hit,site);
    assert.equal(plan.best.label,'Wait for reopening');
    assert.equal(plan.options.length,site==='Suez Canal'?2:1);
    assert.equal(plan.best.arrival,hit.arrival);
    assert.equal(plan.best.cost,hit.cost+Math.round(hit.delay/24*4*v.teu/4000*600));
  }
}
console.log('Short closures and sea-only restrictions passed');
const site28='Suez Canal';
for(const v of sea.fleet26){
  const hit=sea.impact27(v,{site:site28,end:720});
  if(!hit)continue;
  const plan=key=>sea.recovery28(hit,site28,key);
  const [wait,alt]=plan('cost').options;
  assert.equal(plan('cost').best.label,alt.label);
  assert.equal(plan('hours').best.label,alt.label);
  assert.equal(plan('co2').best.label,wait.label);
  const start=sea.marineState(v,0,site28);
  assert.deepEqual(alt.points[0],[start.x,start.y]);
  assert.deepEqual(alt.points.at(-1),v.points.at(-1));
  assert.ok(!alt.points.includes(sea.passages[site28]));
  assert.equal(alt.points.includes(sea.passages['Bab el-Mandeb']),v.id==='FS-102');
  assert.ok(alt.extraNm>4000&&alt.extraNm<8200);
  assert.ok(Math.abs(alt.extraNm/plan('cost').speed-alt.hours)<1e-6);
  if(v.id==='FS-101')assert.deepEqual([wait.cost,alt.cost],[113614,30504]);
}
console.log('Cape geometry, backtracking and three priorities passed');
assert.equal(sea.stamp29(744),'01 Feb 00:00');
assert.equal(sea.stamp29(743.9999),'01 Feb 00:00');
const strait29=sea.assess29('Strait of Hormuz',48);
assert.deepEqual([strait29.teu,strait29.cost,strait29.score,strait29.band],[215,4578,33,'Low']);
assert.deepEqual(sea.timeline29(sea.assess29('Strait of Malacca',192)).map(t=>t.h),[0,192]);
assert.equal(sea.assess29('Bab el-Mandeb',192).cost,23540);
assert.equal(sea.assess29('Panama Canal',192).band,'Medium');
console.log('Impact scores, closure boundaries and month rollover passed');
for(const [site] of sea.events27){
  let lastScore=0;
  for(const end of [12,24,48,72,120,192,240,480,720,1080]){
    const r=sea.assess29(site,end), timeline=sea.timeline29(r);
    assert.ok(r.score>=lastScore && r.score<=100);
    assert.equal(r.score===0,r.hits.length===0);
    assert.equal(timeline.length,r.hits.length+2);
    assert.ok(timeline.every((t,i)=>!i||t.h>=timeline[i-1].h));
    assert.equal(timeline.at(-1).h,end);
    assert.ok(r.hits.every(h=>sea.recovery28(h,site).reason));
    lastScore=r.score;
  }
}
console.log('Seven locations across ten durations and response coverage passed');
for(const [site] of sea.events27)for(const end of [12,24,48,72,120,192,240,480,720,1080]){
  for(const key of ['cost','hours','co2']){
    const b=sea.brief30(site,end,key);
    assert.equal(b.wait,b.cost+b.rows.reduce((n,x)=>n+x.wait.bunker,0));
    assert.equal(b.wait-b.plan,b.net);
    assert.equal(b.rows.filter(x=>x.wait.hours>=48||x.wait.cost>=20000).length,b.critical);
    assert.ok(b.rows.every(x=>x.best[key]<=x.wait[key]));
    assert.ok(b.rows.every((x,i)=>!x.critical||!i||b.rows[i-1].critical));
    if(site!=='Suez Canal')assert.equal(b.net,0);
    if(!b.rows.length)assert.equal(b.plan+b.wait+b.critical,0);
  }
}
console.log('Executive reconciliation across 210 combinations passed');
const s30=sea.brief30('Suez Canal',720,'cost'),p30=sea.brief30('Suez Canal',72,'cost');
assert.deepEqual([s30.wait,s30.plan,s30.net,s30.critical],[265547,86685,178862,3]);
assert.equal(sea.brief30('Suez Canal',720,'co2').net,0);
const rpt30=sea.export30(s30,p30);
assert.ok(rpt30.includes(sea.briefBody30(s30,p30)));
for(const part of ['€178,862','382.5','SYNTHETIC SCENARIO','31 Jan 00:00','72 h','Jade Meridian'])assert.ok(rpt30.includes(part));
assert.ok(!/undefined|NaN|<script|https?:/.test(rpt30));
console.log('Report and on-screen figures passed');
