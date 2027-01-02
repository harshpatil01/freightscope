// Named waypoints are shared by the exposure model and the chart.
const marinePorts = {
  Shanghai:[121.9,30.7], Singapore:[103.85,1.22], Hamburg:[9.97,53.54],
  Rotterdam:[4.1,51.98], "Jebel Ali":[55,25], Mumbai:[72.82,18.93],
  Guayaquil:[-79.95,-2.35], Cartagena:[-75.55,10.4], Santos:[-46.3,-24],
  "Cape Town":[18.42,-33.9], Colombo:[79.84,6.94]
};
const passages = {
  "Suez Canal":[32.45,30.55], "Strait of Hormuz":[56.43,26.56],
  "Bab el-Mandeb":[43.32,12.62], "Strait of Malacca":[100,4],
  "Panama Canal":[-79.67,9.12], "Strait of Gibraltar":[-5.62,35.92]
};
const sites={...marinePorts,...passages};
const malacca = [[103.5,1.1],[102,2.1],[100.7,3.2],"Strait of Malacca",[99,5],[97,6],[95,6],[82,5],[78,6]];
const chinaSea = [[123,29],[120.9,25.9],[119.3,24],[118,22],[111,12],[105,3],[104.6,1.1],[104,1.1]];
const aden = [[61,12],[51.8,12],[44,12.4],"Bab el-Mandeb",[39,20],[34.5,27.5]];
const suez = [[32.55,29.95],"Suez Canal",[32.32,31.3],[27,33.6],[15,35.6],
  [11.5,37.25],[4,38.4],[0,37],[-2,36.3],[-5,35.9],"Strait of Gibraltar",[-9.8,36],[-10,44],[-5.6,49],[-1,50],[1.5,51],[2.5,51.6]];
const northSea = [[3.6,52.7],[5.3,54],[8.4,54]];
const cape = [[62,-8],[52,-26],[35,-36],[19,-36],[15,-34],[10,-28],[5,-10],
  [-3,1],[-15,3],[-20,14],[-20,29],[-12,39],[-10,44],[-5.6,49],[-1,50],[1.5,51],[2.5,51.6]];
const gulf = [[54.8,25.45],[55.5,26.54],"Strait of Hormuz",[57.4,25.1],[60.1,23.3]];
const panama = [[-80.2,-2.8],[-81.6,-2.9],[-82.1,0],[-81.5,5.8],[-79.1,6.7],
  [-79.47,8.88],"Panama Canal",[-79.92,9.4],[-79.5,9.9],[-77.6,10.2],[-76.2,10.8]];
function marineVoyage(id,name,origin,dest,cargo,teu,days,fraction,via){
  const stops=[origin,...via,dest], points=stops.map(s=>sites[s]||s);
  const radians=Math.PI/180, km=[0];
  for(let i=1;i<points.length;i++){
    const [x,y]=points[i-1],[a,b]=points[i];
    const h=Math.sin((b-y)*radians/2)**2+Math.cos(y*radians)*Math.cos(b*radians)*Math.sin((a-x)*radians/2)**2;
    km.push(km.at(-1)+12742*Math.asin(Math.sqrt(h)));
  }
  return {id,name,origin,dest,cargo,teu,days,fraction,stops,points,km,
    length:km.at(-1),arrival:Math.round(days*24*(1-fraction))};
}
const fleet26=[
  marineVoyage('FS-101','Elbe Dawn','Shanghai','Hamburg','Electronics',420,32,.39,[...chinaSea,...malacca,...aden,...suez,...northSea]),
  marineVoyage('FS-102','Jade Meridian','Singapore','Rotterdam','Machine parts',285,26,.51,[...malacca,...aden,...suez,[3.5,52]]),
  marineVoyage('FS-103','Coastal Lark','Mumbai','Hamburg','Textiles',340,23,.71,[[70,16],...aden,...suez,...northSea]),
  marineVoyage('FS-104','Amber Coast','Jebel Ali','Singapore','Polymers',215,12,.023,[...gulf,[61,19],[70,8],[78,6],[82,5],[95,6],[97,6],[99,5],"Strait of Malacca",[100.7,3.2],[102,2.1],[103.5,1.1]]),
  marineVoyage('FS-105','Pacific Vale','Singapore','Jebel Ali','Electrical goods',360,12,.32,[...malacca,[70,8],[61,19],...gulf.slice().reverse()]),
  marineVoyage('FS-106','Andean Star','Guayaquil','Cartagena','Chilled produce',148,5,.31,panama),
  marineVoyage('FS-107','Atlantic Cedar','Santos','Cape Town','Coffee',172,12,.44,[[-44,-26],[-30,-30],[-12,-34],[6,-35],[16,-34]]),
  marineVoyage('FS-108','Nordhaven','Shanghai','Rotterdam','Furniture',390,41,.52,[...chinaSea,...malacca,...cape,[3.5,52]]),
  marineVoyage('FS-109','Coral Wind','Colombo','Rotterdam','Apparel',195,24,.13,[[78,6],...aden,...suez,[3.5,52]])
];
function marineState(v,hours,focus){
  const fraction=hours>=v.arrival?1:v.fraction+(1-v.fraction)*hours/v.arrival;
  const distance=fraction*v.length;
  const i=Math.max(1,v.km.findIndex(k=>k>=distance));
  const [x,y]=v.points[i-1],[a,b]=v.points[i];
  const f=(distance-v.km[i-1])/(v.km[i]-v.km[i-1]);
  const index=v.stops.indexOf(focus);
  const status=index<0?'Bypasses':index===0?'Departed':distance>=v.km[index]?(index===v.stops.length-1?'Arrived':'Cleared'):'Exposed';
  const next=v.stops.find((stop,j)=>typeof stop==='string' && v.km[j]>distance);
  const etaAt=site=>v.arrival*(v.km[v.stops.indexOf(site)]/v.length-v.fraction)/(1-v.fraction);
  return {v,status,next,etaAt,fraction,x:x+(a-x)*f,y:y+(b-y)*f,angle:Math.atan2(y-b,a-x)*180/Math.PI};
}
const events27=[
  ['Strait of Hormuz','Strait of Hormuz closure',48],
  ['Suez Canal','Suez Canal blockage',72],
  ['Strait of Gibraltar','Oil spill · Strait of Gibraltar',48],
  ['Panama Canal','Vessel collision · Panama Canal',72],
  ['Hamburg','Port shutdown · Hamburg',192],
  ['Bab el-Mandeb','Geopolitical transit suspension · Bab el-Mandeb',120],
  ['Strait of Malacca','Severe storm · Strait of Malacca',480]
];
// One full closure starting at the snapshot. Forecast all future calls, even beyond playback.
function impact27(v,event){
  if(!event || v.stops.indexOf(event.site)<=0)return null;
  const due=marineState(v,0,event.site).etaAt(event.site);
  if(due<=0 || due>=event.end)return null;
  const delay=event.end-due;
  return {v,due,delay,arrival:v.arrival+delay,cost:Math.round(delay*v.teu*0.5)};
}
function track27(v,h,site,event){
  const hit=impact27(v,event);
  if(!hit)return {...marineState(v,h,site),arrival:v.arrival};
  const held=h>=hit.due && h<event.end;
  // Stop just before the crossing so it remains pending during the hold.
  const progress=held?hit.due-1e-7:h>=event.end?Math.max(hit.due+1e-8,h-hit.delay):h;
  const state=marineState(v,progress,site);
  const etaAt=k=>state.etaAt(k)+(v.stops.indexOf(k)>=v.stops.indexOf(event.site)?hit.delay:0);
  return {...state,etaAt,arrival:hit.arrival,held};
}
// Snapshot decision. Compare only the incremental costs attributable to the load.
function recovery28(hit,site,objective='cost'){
  const {v,delay,cost}=hit;
  const start=marineState(v,0,site);
  const remaining=v.length*(1-v.fraction);
  const kmPerHour=remaining/v.arrival;
  function option(label,hours,extraKm,points,holding){
    const fuel=hours/24*(points?36:4)*v.teu/4000;
    const bunker=Math.round(fuel*600);
    return {label,hours,arrival:v.arrival+hours,extraNm:extraKm/1.852,
      points,holding,bunker,co2:fuel*3.1,cost:holding+bunker};
  }
  const wait=option('Wait for reopening',delay,0,null,cost);
  const options=[wait];
  let reason={
    'Strait of Hormuz':'Jebel Ali requires passage through Hormuz. A land transfer is outside this sea-only model.',
    'Panama Canal':'No alternate sailing is modelled for this short Pacific–Caribbean service.',
    'Strait of Gibraltar':'No alternative to the westbound Mediterranean exit is modelled.',
    'Bab el-Mandeb':'The Cape comparison is only configured for Suez closures.',
    'Strait of Malacca':'No alternate passage is modelled for this service.',
    Hamburg:'The destination itself is closed. An alternate discharge port would require onward transport.'
  }[site];
  if(site==='Suez Canal'){
    const inside=start.next==='Suez Canal';
    const turn=inside?[[39,20],"Bab el-Mandeb",[44,12.4],[51.8,12],[55,9]]:[];
    const end=v.dest==='Hamburg'?northSea:[[3.5,52]];
    const alt=marineVoyage(v.id,v.name,[start.x,start.y],v.dest,v.cargo,v.teu,1,0,[...turn,...cape,...end]);
    const extra=alt.length-remaining;
    options.push(option('Cape of Good Hope',extra/kmPerHour,extra,alt.points,0));
    reason=inside?'The Cape option includes sailing back through Bab el-Mandeb from the Red Sea.':'The Cape option turns south from the Indian Ocean before entering the Red Sea.';
  }
  const best=options.reduce((a,b)=>a[objective]<=b[objective]?a:b);
  return {v,options,best,reason,speed:kmPerHour/1.852};
}

// Independent full closures, each starting at the same fleet snapshot.
function assess29(site,end){
  const hits=fleet26.map(v=>impact27(v,{site,end})).filter(Boolean).sort((a,b)=>a.due-b.due);
  const teu=hits.reduce((sum,h)=>sum+h.v.teu,0);
  const cost=hits.reduce((sum,h)=>sum+h.cost,0);
  const score=hits.length?Math.max(1,Math.round(50*Math.min(teu/500,1)+50*Math.min(cost/20000,1))):0;
  const band=score>=70?'High':score>=35?'Medium':score?'Low':'None';
  return {site,end,hits,teu,cost,score,band};
}
function timeline29(r){
  return [{h:0,label:'Closure starts'},...r.hits.map(hit=>({h:hit.due,label:hit.v.name+' begins waiting'})),{h:r.end,label:'Reopens'}];
}
function stamp29(h){
  const iso=new Date(Date.UTC(2027,0,1)+Math.round(h*60)*60000).toISOString();
  const month=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][Number(iso.slice(5,7))-1];
  return iso.slice(8,10)+' '+month+' '+iso.slice(11,16);
}
const responses29={
  'Strait of Hormuz':'Confirm the next transit slot with the carrier and review buffer stock for Gulf orders.',
  'Suez Canal':'Compare the Cape option against waiting for each ship before revising delivery commitments.',
  'Strait of Gibraltar':'Confirm the spill clearance window and reschedule downstream berth slots.',
  'Panama Canal':'Check refrigeration capacity for the chilled cargo and request the next transit slot.',
  Hamburg:'Reschedule terminal pickup and check storage availability before dispatching trucks.',
  'Bab el-Mandeb':'Request a carrier security update and flag Red Sea connections for review.',
  'Strait of Malacca':'Confirm revised passage times with the carrier and recheck onward transfer windows.'
};

const goals30={cost:'Lowest cost',hours:'Earliest arrival',co2:'Lowest CO₂'};
function brief30(site,end,key){
  const r=assess29(site,end);
  const rows=r.hits.map(hit=>{
    const {v,best,options}=recovery28(hit,site,key);
    const wait=options[0];
    const critical=wait.hours>=48||wait.cost>=20000;
    return {v,best,wait,critical,net:wait.cost-best.cost};
  }).sort((a,b)=>Number(b.critical)-Number(a.critical)||b.wait.cost-a.wait.cost);
  const sum=f=>rows.reduce((n,row)=>n+f(row),0);
  return {...r,rows,key,critical:sum(x=>Number(x.critical)),wait:sum(x=>x.wait.cost),
    plan:sum(x=>x.best.cost),net:sum(x=>x.net),carbon:sum(x=>x.best.co2-x.wait.co2),
    diverted:sum(x=>Number(!!x.best.points))};
}
function briefBody30(b,comparison){
  const euro=n=>'€'+n.toLocaleString('en-GB');
  const net=n=>n<0?'−'+euro(-n):euro(n);
  const metric=(label,value)=>'<div><small>'+label+'</small><strong>'+value+'</strong></div>';
  const grid=(title,headers,rows)=>'<h3>'+title+'</h3><div class="mScroll"><table><thead><tr>'+
    headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(cells=>'<tr>'+
    cells.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  const title=events27.find(e=>e[0]===b.site)[1];
  const delta=b.carbon.toFixed(1);
  const action=b.rows.length?responses29[b.site]:'Keep the original schedule. No voyage reaches this location during the closure.';
  const recommendation=b.diverted?'Review '+b.diverted+' Cape diversion'+(b.diverted===1?'':'s')+' with the carrier. ':b.rows.length?'Wait for reopening. ':'';
  return '<div class="eMeta">'+title+' · '+b.end+' h · '+goals30[b.key]+' · 1 Jan 2027, 00:00 UTC</div>'+
    '<div class="eNumbers">'+metric('Critical / delayed',b.critical+' / '+b.rows.length)+metric('Cost of waiting',euro(b.wait))+
    metric('Proposed plan',euro(b.plan))+metric(b.net<0?'Additional spend':'Potential savings',euro(Math.abs(b.net)))+'</div>'+
    '<div class="eAction"><b>'+recommendation+'</b>'+action+'</div>'+
    '<p>'+b.teu+' delayed TEU · '+euro(b.cost)+' holding + '+euro(b.wait-b.cost)+' idle fuel if waiting · Plan CO₂ change vs waiting '+(b.carbon>0?'+':'')+delta+' t</p>'+
    (b.rows.length?grid('Voyages for review',['Vessel','Review','Wait delay','Proposed action','Plan ETA · UTC','Wait cost','Plan cost','Net savings'],
      b.rows.map(x=>['<b>'+x.v.name+'</b><small>'+x.v.id+' · '+x.v.teu+' TEU</small>',x.critical?'<b class="eUrgent">Critical</b>':'Monitor',
      x.wait.hours.toFixed(1)+' h',x.best.label,stamp29(x.best.arrival),euro(x.wait.cost),euro(x.best.cost),net(x.net)])): '')+
    grid('Independent closure scenarios',['Location','Duration','Delayed TEU','Critical','Wait cost','Plan cost','Net savings'],
      [b,comparison].map(c=>[c.site,c.end+' h',c.teu,c.critical,euro(c.wait),euro(c.plan),net(c.net)]))+
    '<p>Each row starts with the same fleet. Do not add scenario totals. Critical means at least 48 hours of waiting or €20,000 in extra waiting costs. Negative savings indicate additional spend.</p>';
}
function export30(b,comparison){
  return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>FreightScope | '+b.site+' incident brief</title><style>'+
    'body{font:14px/1.5 system-ui;color:#173248;margin:4% auto;max-width:1060px;padding:0 2%}header{border-top:5px solid #09776d;padding-top:12px;letter-spacing:2px;font-weight:bold}h1,h3{margin:14px 0 6px}.eNumbers{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin:18px 0}.eNumbers strong{font-size:23px}small{display:block;color:#54687a}.eAction{border-left:4px solid #08786d;padding:8px 12px;background:#eff8f7}.mScroll{overflow:auto}table{width:100%;border-collapse:collapse;font-size:13px;text-align:left}th,td{padding:7px;border-bottom:1px solid #ccd7de}th{background:#edf3f6}.eUrgent{color:#aa4318}p,footer{font-size:12px;color:#42586b}footer{margin-top:20px;border-top:1px solid #bbc9d1;padding-top:10px}@page{size:A4 landscape;margin:12mm}@media print{body{margin:0;padding:0;font-size:12px}table{font-size:11px}tr,h3{break-inside:avoid}h3{break-after:avoid}.mScroll{overflow:visible}}'+
    '</style><body><header>FREIGHTSCOPE / SYNTHETIC SCENARIO</header><h1>Executive incident brief</h1>'+briefBody30(b,comparison)+
    '<h3>Incident timeline · UTC</h3>'+timeline29(b).map(t=>stamp29(t.h)+' — '+t.label).join(' · ')+
    '<footer>Illustrative incremental costs against the original schedule. Waiting costs €0.50 per TEU-hour plus idle fuel. Fuel uses 4 t/day idle or 36 t/day sailing, allocated by load share of 4,000 TEU at €600/t and 3.1 t CO₂/t fuel. The selected priority applies to both scenarios. Only Suez has a Cape option. No tolls, queues, penalties or charter charges. No live data or dispatch.</footer></body></html>';
}

if(typeof window!=='undefined'){
  const regions={Fleet:[-93,137,69,-44],Suez:[-14,57,57,8],Gulf:[48,77,32,12],Asia:[72,128,35,-4],Panama:[-86,-71,13,-4]};
  const stamp=stamp29;
  let focus='Suez Canal', selected=fleet26[0], view='Fleet', hours=0, only=false;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let hits28=[],preview28=null;
  let playing=false, incident=null;
  const states=()=>fleet26.map(v=>track27(v,hours,focus,incident));
  const exposed=()=>states().filter(s=>s.status==='Exposed');
  const map=el('mMap');
  // Keep the original SVG and listeners when switching between map sizes.
  function mapPanel(panel, title, expandButton) {
    const bar = document.createElement('div');
    bar.className = 'mapSizeBar';
    bar.innerHTML = '<strong></strong><button type="button"></button>';
    bar.firstChild.textContent = title;
    const fold = bar.lastChild;
    const full = expandButton || document.createElement('button');
    full.type = 'button';
    bar.append(full);
    panel.prepend(bar);
    panel.classList.add('mapPanel');
    const modal = document.createElement('dialog');
    modal.className = 'mapScreen';
    modal.setAttribute('aria-label', title);
    panel.before(modal);
    function label(button, text, path) {
      button.title = text + ' map';
      button.setAttribute('aria-label', button.title);
      button.innerHTML = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="'+path+'"/></svg>'+text;
    }
    function sync() {
      const folded = panel.classList.contains('mapFolded');
      fold.setAttribute('aria-expanded', String(!folded));
      if (folded) label(fold, 'Show', 'M4 12h16M12 4v16');
      else label(fold, 'Minimize', 'M4 12h16');
      if (modal.open) label(full, 'Restore', 'M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6');
      else label(full, 'Expand', 'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6');
    }
    function restore() {
      if (!modal.open) return;
      modal.close();
      modal.after(panel);
      sync();
      full.focus({preventScroll:true});
    }
    full.onclick = () => {
      if (modal.open) return restore();
      panel.classList.remove('mapFolded');
      modal.append(panel);
      modal.showModal();
      sync();
      full.focus({preventScroll:true});
    };
    fold.onclick = () => {
      restore();
      panel.classList.toggle('mapFolded');
      sync();
      fold.focus({preventScroll:true});
    };
    modal.oncancel = event => { event.preventDefault(); restore(); };
    window.addEventListener('popstate', restore, {signal});
    signal.addEventListener('abort', restore, {once:true});
    sync();
    return bar;
  }
  mapPanel(el('routeMap'), 'Route map', el('full'));
  const road = document.querySelector('.mapTop').parentElement;
  road.querySelector('svg').setAttribute('preserveAspectRatio', 'xMidYMid meet');
  mapPanel(road, 'Road map');
  const seaBar = mapPanel(map.parentElement, 'Sea map');
  const zoom = document.createElement('div');
  zoom.className = 'seaZoom';
  zoom.innerHTML = '<button type="button" aria-label="Zoom out">−</button><button type="button" aria-label="Reset map zoom">100%</button><button type="button" aria-label="Zoom in">+</button>';
  seaBar.firstChild.after(zoom);
  const [out, reset, plus] = zoom.children;
  let scale = 1, cx = 550, cy = 270, drag;
  function setZoom(level, x = cx, y = cy) {
    scale = Math.max(1, Math.min(5, level));
    const w = 1100 / scale, h = 540 / scale;
    cx = Math.max(w/2, Math.min(1100-w/2, x));
    cy = Math.max(h/2, Math.min(540-h/2, y));
    map.setAttribute('viewBox', [cx-w/2,cy-h/2,w,h].join(' '));
    map.style.touchAction = scale > 1 ? 'none' : 'pan-y';
    map.style.cursor = scale > 1 ? 'grab' : '';
    reset.textContent = Math.round(scale*100)+'%';
    out.disabled = reset.disabled = scale === 1;
    plus.disabled = scale === 5;
  }
  out.onclick = () => setZoom(scale/1.5);
  plus.onclick = () => setZoom(scale*1.5);
  reset.onclick = () => setZoom(1);
  el('mViews').addEventListener('click', reset.onclick);
  map.onpointerdown = e => {
    if (scale === 1 || !e.isPrimary || e.button || e.target.closest('[data-hit]')) return;
    drag = {x:e.clientX, y:e.clientY, cx, cy, unit:map.getScreenCTM().a};
    map.setPointerCapture(e.pointerId);
  };
  map.onpointermove = e => {
    if (drag && e.isPrimary) setZoom(scale, drag.cx-(e.clientX-drag.x)/drag.unit, drag.cy-(e.clientY-drag.y)/drag.unit);
  };
  map.onlostpointercapture = () => {drag = null};
  setZoom(1);
  function project([x,y]){
    const [west,east,north,south]=regions[view];
    const scale=Math.min(1100/(east-west),540/(north-south));
    return [550+(x-(west+east)/2)*scale,270-(y-(north+south)/2)*scale];
  }
  const path=pts=>'M'+pts.map(p=>project(p).map(n=>n.toFixed(1)).join(',')).join('L');
  const caption=(t,x,y,align='start')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+align+'" fill="#eefaff" stroke="#0a2032" stroke-width="5" paint-order="stroke" font-size="17" font-weight="600">'+t+'</text>';
  function regionFor(site){
    if(['Panama Canal','Cartagena','Guayaquil'].includes(site))return 'Panama';
    if(['Jebel Ali','Strait of Hormuz','Mumbai'].includes(site))return 'Gulf';
    if(['Strait of Malacca','Shanghai','Singapore','Colombo'].includes(site))return 'Asia';
    if(['Santos','Cape Town'].includes(site))return 'Fleet';
    return 'Suez';
  }
  function chart(){
    el('mLegend28').hidden=!preview28||selected.id!==pick28.value;
    const lines=states().sort((a,b)=>Number(a.v===selected)-Number(b.v===selected));
    let svg='<defs><pattern id="seaGrid26" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M60 0H0V60" fill="none" stroke="#83aaba" opacity=".14"/></pattern></defs>';
    svg+='<path d="'+land.map(r=>path(r)+'Z').join('')+'" fill="var(--land)" stroke="var(--shore)" stroke-width=".85"/>';
    svg+='<path d="'+borders.map(path).join('')+'" fill="none" stroke="var(--country)" stroke-width=".55"/><rect width="1100" height="540" fill="url(#seaGrid26)"/>';
    if(view==='Fleet')for(const [t,x,y] of [['ATLANTIC',225,234],['INDIAN OCEAN',725,395],['PACIFIC',30,395]])svg+='<text x="'+x+'" y="'+y+'" fill="#84a6bd" letter-spacing="3" font-size="14">'+t+'</text>';
    for(const {v,status} of lines){
      const chosen=v===selected, risk=status==='Exposed';
      if(risk)svg+='<path d="'+path(v.points)+'" fill="none" stroke="#ffb559" stroke-width="8" opacity=".22"/>';
      svg+='<path fill="none" stroke-linejoin="round" stroke="'+(chosen?'#67e1d4':risk?'#ffb559':'#7da4bc')+'" stroke-width="'+(chosen?3.7:2.1)+'" opacity="'+(chosen||risk?1:.64)+'" '+(risk&&!chosen?'stroke-dasharray="7 5"':'')+' d="'+path(v.points)+'"/>';
    }
    if(preview28&&selected.id===pick28.value)svg+='<path d="'+path(preview28)+'" fill="none" stroke="#c6a2ff" stroke-width="4" stroke-dasharray="10 6" stroke-linejoin="round"/>';
    const labels={'Suez Canal':[-12,-14],'Strait of Hormuz':[15,-14],'Bab el-Mandeb':[-14,22],'Strait of Malacca':[-14,5],'Panama Canal':[-14,-10],Hamburg:[15,-8],Rotterdam:[-13,-8],Shanghai:[-13,-10],Singapore:[10,23],Santos:[12,20],'Cape Town':[14,0],Mumbai:[14,8],Cartagena:[14,0],Guayaquil:[15,5],Colombo:[-15,12],'Jebel Ali':[-15,-6],'Strait of Gibraltar':[14,24]};
    for(const [site,loc] of Object.entries(sites)){
      const [x,y]=project(loc);if(x<0||x>1100||y<0||y>540)continue;
      const risk=riskMap29.get(site);
      if(risk){
        const tint={High:'#ee645c',Medium:'#efa632',Low:'#22bdaf',None:'#899dad'}[risk.band];
        svg+='<circle pointer-events="none" cx="'+x+'" cy="'+y+'" r="18" fill="'+tint+'" fill-opacity=".18" stroke="'+tint+'" stroke-width="3"/>';
      }
      if(incident?.site===site && hours<incident.end)svg+='<circle cx="'+x+'" cy="'+y+'" class="pulse31" r="23" fill="#ff544933" stroke="#ff7369" stroke-width="3"/>';
      const gate=site in passages, active=site===focus;
      let [dx,dy]=labels[site];
      if(view==='Fleet'&&site==='Strait of Hormuz')dx=12;
      if(x+dx+site.length*9>1090&&dx>0)dx=-15;
      if(x+dx-site.length*9<0&&dx<0)dx=15;
      if(view==='Fleet'&&site==='Strait of Malacca'){dx=-9;dy=39}
      if(view==='Fleet'&&site==='Cape Town'){dx=10;dy=-17}
      if(y+dy>531)dy=-17;
      if(y+dy<18)dy=23;
      const label=view!=='Fleet'||active||!['Jebel Ali','Colombo','Bab el-Mandeb','Strait of Gibraltar','Cartagena','Rotterdam'].includes(site);
      svg+='<g data-hit="'+site+'" transform="translate('+x+' '+y+')"><title>'+site+'</title><circle r="14" fill="transparent" stroke="'+(active?'#ffae46':'none')+'" stroke-width="2"/>'+(gate?'<path d="M0 -8L8 0 0 8 -8 0Z" fill="#ffb559" stroke="#091f32"/>':'<circle r="5" fill="#def5ff" stroke="#122d42" stroke-width="2"/>')+(label?caption(site,dx,dy,dx<0?'end':'start'):'')+'</g>';
    }
    for(const {v,status} of lines){
      const chosen=v===selected,color=chosen?'#67e1d4':status==='Exposed'?'#ffb559':'#e3eff7';
      svg+='<g data-hit="'+v.id+'" id="ship'+v.id+'"><title>'+v.name+' · '+v.origin+' to '+v.dest+'</title><circle r="'+(chosen?17:13)+'" stroke="'+color+'" stroke-width="'+(chosen?2:1)+'" fill="#0b2132"/><path d="M-8 -4H5L10 0 5 4H-8Z" fill="'+color+'"/><path d="M-5 -3V3M-1 -3V3M3 -3V3" stroke="#112636" stroke-width="1.5"/></g>';
    }
    map.innerHTML=svg;
    el('mViews').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
    moveFleet();
  }
  function moveFleet(){
    for(const s of states()){
      const [x,y]=project([s.x,s.y]);
      el('ship'+s.v.id).setAttribute('transform','translate('+x+' '+y+') rotate('+s.angle+')');
    }
  }
  function renderRegister(){
    const affected=exposed(), list=states().filter(s=>!only||s.status==='Exposed');
    el('mCount').textContent=list.length+' of '+fleet26.length+' voyages · '+affected.length+' exposed to '+focus;
    el('mOnly').setAttribute('aria-pressed',String(only));
    el('mRows').innerHTML=list.map(({v,status,next,arrival,held})=>'<tr data-hit="'+v.id+'" data-picked="'+(v===selected)+'"><td><button aria-pressed="'+(v===selected)+'">'+v.name+'</button><small>'+v.id+'</small></td><td>'+v.origin+' → '+v.dest+'</td><td>'+v.cargo+'<small>'+v.teu+' TEU</small></td><td>'+ (held?'Holding · '+next:next||'Arrived')+'</td><td>'+stamp(arrival)+'</td><td class="'+(status==='Exposed'?'mAlert':'')+'">'+status+'</td></tr>').join('')||'<tr><td colspan="6">No upcoming crossings or arrivals here. Choose another watch point or show all voyages.</td></tr>';
    const cargo=affected.reduce((a,s)=>a+s.v.teu,0);
    el('mWatch').innerHTML='<strong>'+affected.length+' exposed · '+cargo.toLocaleString('en-GB')+' TEU</strong><p>'+(focus in passages?'Voyages still due to cross this passage.':'Inbound voyages still due at this port.')+' TEU measures container capacity.</p>';
  }
  function detail(){
    update29();
    const s=track27(selected,hours,focus,incident), v=s.v;
    const pair=(a,b)=>'<div class="mPair"><span>'+a+'</span><b>'+b+'</b></div>';
    el('mVessel').innerHTML='<div class="mEyebrow">Selected vessel &nbsp; / &nbsp; '+v.id+'</div><h2>'+v.name+'</h2><p>'+v.origin+' → '+v.dest+'</p>'+
      pair('Cargo',v.cargo+' · '+v.teu+' TEU')+pair(s.held?'Holding at':'Next stop',s.next||'Arrived')+
      pair('ETA · UTC',stamp(s.arrival))+ '<div id="mBar"><div style="width:'+100*s.fraction+'%"></div></div>'+
      pair('Voyage',Math.floor(100*s.fraction)+'% complete')+
      '<p><b>'+focus+'</b> · '+(s.status==='Exposed'?'Due '+stamp(s.etaAt(focus))+' UTC':s.status)+'</p>';
    el('mClock').textContent=stamp(hours)+' 2027 UTC';
    el('mHours').textContent='+'+hours.toFixed(1)+' h';
    el('mRange').value=hours;
    el('mPlay').textContent=hours>=72?'Replay':playing?'Pause':'Play';
  }
  function refresh(){chart();renderRegister();detail()}
  function choose(site){
    focus=site;el('mPoint').value=site;
    view=regionFor(site);
    const matches=exposed();
    if(!matches.some(s=>s.v===selected)&&matches.length)selected=matches[0].v;
    if(!matches.length)only=false;
    refresh();
  }
  function inspectVoyage(id){
    selected=fleet26.find(v=>v.id===id);
    view='Fleet';chart();detail();
    for(const row of el('mRows').querySelectorAll('tr[data-hit]')){
      row.dataset.picked=String(row.dataset.hit===id);
      row.querySelector('button').setAttribute('aria-pressed',row.dataset.picked);
    }
  }
  el('mPoint').innerHTML=[[passages,'Chokepoints'],[marinePorts,'Ports']].map(([group,label])=>'<optgroup label="'+label+'">'+Object.keys(group).map(k=>'<option>'+k+'</option>').join('')+'</optgroup>').join('');
  el('mPoint').onchange=e=>choose(e.target.value);
  el('marineTab').onclick=()=>{switchPanel('marine');refresh()};
  el('marine').addEventListener('click',e=>{
    const target=e.target.closest('[data-hit],[data-view]');
    if(!target)return;
    const {hit,view:area}=target.dataset;
    if(area==='Fleet'){view=area;chart()}
    else if(area)choose({Suez:'Suez Canal',Gulf:'Strait of Hormuz',Asia:'Strait of Malacca',Panama:'Panama Canal'}[area])
    else if(hit in sites)choose(hit);
    else inspectVoyage(hit);
  });
  el('mOnly').onclick=()=>{
    only=!only;
    if(only&&exposed().length&&!exposed().some(s=>s.v===selected))selected=exposed()[0].v;
    refresh();
  };
  el('mPlay').onclick=()=>{
    if(hours>=72){hours=0;playing=true;refresh()}
    else {playing=!playing;detail()}
  };
  const menu=el('mIncident'), duration=el('mDuration'), result=el('mImpact');
  menu.innerHTML=events27.map(([site,title])=>'<option>'+title+'</option>').join('');
  duration.innerHTML=[12,24,48,72,120,192,240,480,720,1080].map(h=>'<option value="'+h+'">'+h+' hours</option>').join('');
  const panel28=el('mRecovery'), objective28=el('mPriority'), pick28=el('mPick');
  const money28=n=>'€'+n.toLocaleString('en-GB');
  const riskMap29=new Map();
  function rank29(){
    const end=Number(duration.value);
    const rows=events27.map(([site],index)=>({...assess29(site,end),index}))
      .sort((a,b)=>b.score-a.score||b.cost-a.cost);
    el('rWindow').textContent=end+' h per scenario · 1 Jan 2027, 00:00 UTC';
    el('rGrid').innerHTML=rows.map(r=>{
      riskMap29.set(r.site,r);
      return '<button data-testsite="'+r.index+'" data-band="'+r.band+'" aria-pressed="'+(menu.selectedIndex===r.index)+'"><span>'+r.site+'</span><b>'+r.score+' <small>'+r.band+'</small></b><small>'+r.teu+' TEU · '+money28(r.cost)+'</small></button>';
    }).join('');
  }
  function report29(){
    const r=riskMap29.get(incident.site);
    el('rResponse').textContent=r.hits.length?responses29[r.site]:'Keep the original schedule. Reassess if the closure extends beyond the next arrival.';
    el('rSteps').innerHTML=timeline29(r).map(t=>'<li data-hour="'+t.h+'"><time>'+stamp(t.h)+'</time>'+t.label+'</li>').join('');
    el('rReport').hidden=false;
  }
  function update29(){
    if(!incident)return;
    const phase=hours>=incident.end?'Reopened':hits28.some(hit=>hit.due<=hours)?'Vessels waiting':'Closed · no vessel waiting yet';
    if(el('rPhase').textContent!==phase){
      el('rPhase').textContent=phase;
    }
    for(const li of el('rSteps').children){
      const reached=Number(li.dataset.hour)<=hours;
      if(li.dataset.reached!==String(reached))li.dataset.reached=String(reached);
    }
  }
  el('rGrid').onclick=e=>{
    const button=e.target.closest('button');
    if(!button)return;
    menu.selectedIndex=Number(button.dataset.testsite);
    el('mRun').click();
    el('rGrid').querySelector('[aria-pressed=true]').focus({preventScroll:true});
  };
  const peer30=el('ePeer'), span30=el('eSpan'), goal30=el('eGoal');
  peer30.innerHTML=events27.map(([site])=>'<option>'+site+'</option>').join('');
  span30.innerHTML=duration.innerHTML;
  goal30.innerHTML=objective28.innerHTML;
  function pair30(){
    return [brief30(incident.site,incident.end,goal30.value),brief30(peer30.value,Number(span30.value),goal30.value)];
  }
  function draw30(reset=false){
    if(!incident)return;
    if(reset){
      peer30.value=incident.site;
      span30.value=incident.end>72?'72':'192';
    }
    const duplicate=peer30.value===incident.site&&Number(span30.value)===incident.end;
    if(duplicate)span30.value=incident.end>72?'72':'192';
    el('eNote').textContent=duplicate?'Identical scenarios selected. Comparison adjusted to '+span30.value+' hours.':'';
    const [main,other]=pair30();
    el('eBody').innerHTML=briefBody30(main,other);
    const report=export30(main,other);
    const link=el('eSave');
    link.download='FreightScope-'+main.site.replaceAll(' ','-')+'-'+main.end+'h-'+main.key+'.html';
    link.href='data:text/html;charset=utf-8,'+encodeURIComponent(report);
    el('eFrame').srcdoc=report;
    el('ePanel').hidden=false;summary31();
  }
  peer30.onchange=span30.onchange=()=>draw30();
  goal30.onchange=()=>{objective28.value=goal30.value;draw30();compare28()};
  function compare28(){
    const hit=hits28.find(h=>h.v.id===pick28.value);
    if(!hit)return;
    const key=objective28.value;
    const {v,options,best,reason,speed}=recovery28(hit,incident.site,key);
    const other=options.find(o=>o!==best);
    const diff=other?other[key]-best[key]:0;
    const benefit={cost:money28(diff)+' lower estimated cost',hours:diff.toFixed(1)+' h earlier arrival',co2:diff.toFixed(2)+' t less CO₂'};
    el('mAdvice').textContent=best.label+' · '+(other?(diff===0?'Tie on selected priority':benefit[key])+' compared with '+(other.points?'the Cape route':'waiting')+'. ':'Only modelled option. ')+reason;
    el('mOptions').innerHTML=options.map(o=>'<tr data-best="'+(o===best)+'"><td><b>'+o.label+'</b><small>'+(o===best?'Recommended':'Alternative')+'</small></td><td>'+stamp(o.arrival)+'<small>+'+o.hours.toFixed(1)+' h</small></td><td>'+Math.round(o.extraNm).toLocaleString('en-GB')+' nm</td><td>'+money28(o.holding)+'</td><td>'+money28(o.bunker)+'</td><td>'+o.co2.toFixed(2)+' t</td><td><b>'+money28(o.cost)+'</b></td></tr>').join('');
    el('mBasis').textContent=v.origin+' → '+v.dest+' · '+v.teu+' TEU · Baseline ETA '+stamp(v.arrival)+' UTC · '+speed.toFixed(1)+' kn';
    preview28=other?options[1].points:null;
    el('mLegend28').hidden=!preview28;
    selected=v;only=false;view='Fleet';focus=incident.site;el('mPoint').value=focus;
    refresh();
  }
  pick28.onchange=compare28;
  objective28.onchange=()=>{goal30.value=objective28.value;draw30();compare28()};
  el('mDemo28').onclick=()=>{
    pane31('chart');menu.selectedIndex=1;duration.value='720';objective28.value='cost';el('mRun').click();
  };
  function pane31(name){
    for(const btn of el('views31').children){
      const on=btn.dataset.pane===name;
      btn.setAttribute('aria-pressed',String(on));
      el(btn.getAttribute('aria-controls')).hidden=!on;
    }
  }
  el('views31').onclick=e=>{
    if(e.target.dataset.pane)pane31(e.target.dataset.pane);
  };
  function summary31(){
    el('empty31').hidden=!!hits28.length;
    el('emptyBrief31').hidden=!!incident;
    if(!incident){
      el('summary31').textContent='Baseline schedule · Select a closure and run a scenario to see its impact.';
      return;
    }
    const b=brief30(incident.site,incident.end,goal30.value);
    el('summary31').innerHTML='<b>'+incident.site+' · '+incident.end+' h closure</b><span>'+b.rows.length+' delayed · '+b.teu+' TEU</span><span>'+money28(b.wait)+' waiting cost</span><strong>'+money28(Math.abs(b.net))+(b.net<0?' extra spend':' potential savings')+'</strong>';
  }
  function clear27(){
    el("ePanel").hidden=true;rank29();el("rReport").hidden=true;
    preview28=null;hits28=[];panel28.hidden=true;el("mLegend28").hidden=true;
    incident=null;hours=0;playing=false;only=false;
    summary31();result.textContent='Start a full closure at 1 Jan 2027, 00:00 UTC. Compare scheduled arrivals with the wait until reopening.';
    refresh();
  }
  menu.onchange=()=>{duration.value=events27[menu.selectedIndex][2];clear27()};
  duration.onchange=clear27;
  el('mClear').onclick=clear27;
  el('mRun').onclick=()=>{
    const [site,title]=events27[menu.selectedIndex];
    incident={site,end:Number(duration.value)};
    rank29();report29();goal30.value=objective28.value;draw30(true);
    playing=false;hours=0;only=false;
    const hits=fleet26.map(v=>impact27(v,incident)).filter(Boolean);
    preview28=null;hits28=hits;panel28.hidden=!hits.length;el('mLegend28').hidden=true;
    pick28.innerHTML=hits.map(h=>'<option value="'+h.v.id+'">'+h.v.name+'</option>').join('');
    const total=hits.reduce((a,b)=>a+b.cost,0);
    const cargo=hits.reduce((a,b)=>a+b.v.teu,0);
    const eur=n=>'€'+n.toLocaleString('en-GB');
    selected=hits[0]?.v||fleet26[0];
    choose(site);
    result.innerHTML='<strong>'+hits.length+' delayed · '+cargo+' TEU · '+eur(total)+' estimated holding cost</strong>'+
      '<small>'+title+' · Reopens '+stamp(incident.end)+' UTC · Forecast from 1 Jan 00:00 UTC</small>'+
      (hits.map(hit=>'<div class="mPair"><b>'+hit.v.name+' · +'+hit.delay.toFixed(1)+' h</b><span>Due at incident '+stamp(hit.due)+' · Destination ETA '+stamp(hit.v.arrival)+' → '+stamp(hit.arrival)+'</span><b>'+eur(hit.cost)+'</b></div>').join('')||
      'No scheduled crossing or arrival falls inside this closure.')+
      '<small>Assumed €0.50 per TEU per hour of waiting, rounded per vessel. No queue after reopening. Forecast covers the full voyage beyond the 72-hour playback.</small>';
    compare28();summary31();
  };
  menu.onchange();
  el('mReset').onclick=()=>{
    clear27();
    hours=0;playing=false;focus='Suez Canal';el('mPoint').value=focus;view='Fleet';selected=fleet26[0];only=false;refresh()
  };
  el('mRange').oninput=e=>{hours=Number(e.target.value);playing=false;if(only&&exposed().length&&!exposed().some(s=>s.v===selected))selected=exposed()[0].v;refresh()};
  reduce.addEventListener('change',()=>{if(reduce.matches){playing=false;detail()}},{signal});
  let last=performance.now(),lastDraw=0;
  function tick(now){
    const delta=Math.min(0.25,(now-last)/1000);
    last=now;
    if(!playing||el('marine').hidden||document.hidden||now-lastDraw<35)return;
    const signature=()=>String(incident && hours<incident.end)+states().map(s=>s.status+s.next+s.held).join('/');
    const before=signature();
    hours=Math.min(72,hours+Math.min(0.25,(now-lastDraw)/1000));
    if(hours>=72)playing=false;
    if(before!==signature()){
      if(only&&exposed().length&&!exposed().some(s=>s.v===selected))selected=exposed()[0].v;
      refresh();
    }
    else {moveFleet();if(Math.floor(hours*10)!==Math.floor((hours-delta)*10)||!playing)detail()}
    lastDraw=now;
  }
  const timer31=setInterval(()=>tick(performance.now()),40);
  signal.addEventListener('abort',()=>clearInterval(timer31),{once:true});
  el('open31').onclick=()=>el('marineTab').click();
  el('mRun').click();
}
