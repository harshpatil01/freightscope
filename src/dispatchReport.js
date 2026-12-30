function dispatchReport(input){
 const {loads,hours,fee}=input;
 if(!Number.isInteger(hours)||hours<1||!Number.isInteger(fee)||fee<1||!Array.isArray(loads)||!loads.length)
   throw Error('Invalid rules or empty shipment register');
 const seen=new Set(),alerts=[];
 let freight=0,penalties=0;
 for(const r of loads){
   if(!/^DE-[0-9]{3}$/.test(r.id)||seen.has(r.id)||![r.late,r.penalty,r.freight].every(x=>Number.isInteger(x)&&x>=0))
     throw Error('Duplicate or invalid shipment');
   seen.add(r.id);freight+=r.freight;penalties+=r.penalty;
   if(!r.late)continue;
   const reasons=[];
   if(r.late>=hours)reasons.push('Delay');
   if(r.penalty>=fee)reasons.push('Fee');
   alerts.push({...r,owner:reasons.length?'Shift lead':'Dispatch',reason:reasons.join(' + ')||'Below thresholds'});
 }
 alerts.sort((a,b)=>Number(b.owner==='Shift lead')-Number(a.owner==='Shift lead')||b.late-a.late||b.penalty-a.penalty||a.id.localeCompare(b.id));
 const lead=alerts.filter(a=>a.owner==='Shift lead').length;
 const desk=alerts.length-lead,onTime=loads.length-alerts.length;
 const eur=n=>'€'+n.toLocaleString('en-GB');
 const summary=[
  loads.length+' simulated loads · '+alerts.length+' still late after allocation.',
  'Disruption cost '+eur(freight+penalties)+' = '+eur(freight)+' extra freight + '+eur(penalties)+' late fees.',
  'Shift lead: '+lead+' · Dispatch: '+desk+' · On time: '+onTime+'.',
  alerts.length?'Review first: '+alerts[0].id+' · '+alerts[0].late+' h late · '+eur(alerts[0].penalty)+' fee.':'No late shipments to review.'
 ].join('\n');
 return {summary,lead,desk,onTime,freight,penalties,alerts};
}
