(() => {
  const names='Balor|Drasta|Anadius|Dholen|Verr|Newton|Widow|Acheron|Yangtze|Solveig|Imir|Relic|Nith|Batalla|Micah|Pranas|Castellus|Gorgon|Parnitha|Orisoni|Theseus|Zelene|Han|Strennus|Osun|Ploitari|Elysta|Tikkun|Satent|Urla Rast|Vular|Nibiru|Xena|Rupert|Pax|Ivyra|Utritis|Dosie|Zulu|Unicae|Dune|Naraka|Daedalus|Clovis|Zero'.split('|');
  const distance=[2498,2643,2635,2635,2775,2917,3057,3201,3203,3473,3605,3887,4162,4595,4861,5137,5555,5556,6249,6650,7083,7495,7912,8064,8313,8777,9365,9774,9887,10137,10324,10524,10851,10970,10971,11491,16649,17429,18230,19053,19896,20761,21646,22552,23480];
  const unlock=[100,200,500,1250,5000,9000,15000,25000,40000,75000,150000,250000,400000,800000,1.5e6,3e6,6e6,12e6,25e6,50e6,100e6,200e6,400e6,800e6,1.6e9,3.2e9,6.4e9,12.5e9,25e9,50e9,100e9,250e9,600e9,1.5e12,4e12,10e12,25e12,62e12,160e12,400e12,1e15,2.5e15,6.2e15,15e15,40e15];
  const prices={Cu:1,Fe:2,Pb:4,Si:8,Al:17,Ag:36,Au:75,Di:160,Pt:340,Ti:730,Ir:1600,Pd:3500,Os:7800,Rh:17500,In:4e4,Qu:92e3,Sc:215e3};
  const mix=[
    'Cu100','Cu80 Fe20','Cu50 Fe50','Fe80 Pb20','Pb50 Fe30 Cu20','Pb100','Fe40 Cu40 Si20','Si60 Cu40','Si80 Al20','Al50 Si30 Pb20',
    'Al100','Pb45 Si35 Ag20','Ag80 Al20','Cu40 Fe40 Au20','Au50 Ag50','Au100','Al40 Si35 Di25','Di80 Pb20','Au70 Pt30','Pt70 Di30',
    'Pt100','Ag70 Ti30','Ti70 Di20 Au10','Ti70 Pt30','Al60 Ir40','Ir50 Di50','Ir100','Ir40 Ti35 Pd25','Pd60 Ti40','Pd90 Di10',
    'Pd70 Os30','Os60 Ir40','Os100','Pd55 Os30 Rh15','Rh50 Pt50','Rh100','Rh130 In10','In50 Os50','In100','In80 Qu20',
    'Os60 Qu40','Qu100','Qu60 In25 Sc15','Sc50 Qu50','Sc100'
  ];
  const oreValue=mix.map(entry=>entry.split(' ').reduce((sum,part)=>{const [,ore,share]=part.match(/^([A-Za-z]+)(\d+)$/);return sum+(prices[ore]||0)*Number(share)/100},0));
  // Base sale values, ingredients, and seconds per item. Players enter their effective speed and spare supply.
  const productionRecipes={
    smelter:[['Copper Bar',1450,20,{Copper:[1000,1]}],['Iron Bar',3000,30,{Iron:[1000,2]}],['Lead Bar',6100,40,{Lead:[1000,4]}],['Silicon Bar',12500,60,{Silicon:[1000,8]}],['Aluminum Bar',27600,80,{Aluminum:[1000,17]}],['Silver Bar',60000,120,{Silver:[1000,36]}],['Gold Bar',120000,180,{Gold:[1000,75]}]],
    crafter:[['Copper Wire',10000,60,{'Copper Bar':[5,1450]}],['Iron Nail',20000,120,{'Iron Bar':[5,3000]}],['Battery',70000,240,{'Copper Wire':[2,10000],'Copper Bar':[10,1450]}],['Hammer',135000,480,{'Iron Nail':[2,20000],'Lead Bar':[5,6100]}],['Glass',220000,720,{'Silicon Bar':[10,12500]}],['Circuit',620000,1200,{'Silicon Bar':[5,12500],'Aluminum Bar':[5,27600],'Copper Wire':[10,10000]}]]
  };
  const recipeUnlockCosts={smelter:[1000,3000,9000,25000,75000,225000,500000],crafter:[10000,20000,50000,100000,200000,400000]};
  // Sparse community reports: missing later slots deliberately require the in-game price.
  const slotBaseCosts={smelter:{2:50000,3:500000,4:10000000,5:5000000000,6:100000000000},crafter:{2:1000000,3:100000000}};
  const productionRequirements={smelter:[['Copper',600],['Iron',250]],crafter:[['Lead',5000],['Iron Bar',5]]};
  const telescopeMaterials=[null,'1,500 Iron + 5 Copper Bars','5 Lead Bars + 500 Silicon','10 Iron Nails + 15 Silicon Bars','5 Hammers + 20 Aluminum Bars','3 Circuits + 10 Gold Bars','3 Lasers + 25 Bronze Bars','3 Solar Panels + 20 Platinum Bars','3 Laser Torches + 10 Titanium Bars','3 Advanced Batteries + 10 Iridium Bars','3 Thermal Scanners + 10 Palladium Bars','3 Advanced Computers + 10 Osmium Bars','3 Navigation Modules + 10 Rhodium Bars','3 Radio Towers + 10 Inerton Alloys','5 Motors + 10 Scrith Alloys'];
  const $=id=>document.getElementById(id), fields=['unlocked','telescope','priceMult','unlockMult','budget','globalMine','globalSpeed','globalCargo','batch','steps'];
  const state=(()=>{try{return JSON.parse(localStorage.getItem('planetGalaxyV2')||'{}')}catch{return {}}})();
  const owned=$('unlocked'); names.forEach((name,i)=>owned.add(new Option(`${i+1} · ${name}`,String(i+1))));
  const telescope=$('telescope');for(let i=0;i<=14;i++)telescope.add(new Option(i?`Telescope ${i} · planets ${i*3+2}–${Math.min(i*3+4,46)} visible`:'None · planets 1–4 visible',String(i)));
  for(const id of fields) if(id!=='steps'&&state[id]!==undefined)$(id).value=state[id];
  $('combinePlan').checked=Boolean(state.combinePlan);
  if($('numberFormat')&&state.numberFormat)$('numberFormat').value=state.numberFormat;
  if(!state.unlocked)owned.value='8';
  if(state.telescope===undefined)telescope.value=String(Math.max(0,Math.ceil((Number(owned.value)-4)/3)));
  if(!['1','5','10'].includes($('batch').value))$('batch').value='1';
  const stepsCount=()=>{const n=Number($('steps').value);return Number.isFinite(n)?Math.min(50,Math.max(1,Math.floor(n))):3};
  function setSteps(n){const value=Math.min(50,Math.max(1,Math.floor(Number.isFinite(Number(n))?Number(n):3)));$('steps').innerHTML=[...new Set([1,3,5,10,20,50,value])].sort((a,b)=>a-b).map(step=>`<option value="${step}">${step}</option>`).join('');$('steps').value=String(value)}
  setSteps(state.steps??$('steps').value);
  const data=state.planets && typeof state.planets==='object'?state.planets:{};
  const compact=n=>{if(!Number.isFinite(n))return '—';if(n===0)return '0';const abs=Math.abs(n);if($('numberFormat')?.value==='scientific'&&abs>=1000)return n.toExponential(2).replace(/e\+/,'e');if(abs<1e-4)return n.toExponential(2);for(const [div,suf] of [[1e27,'Oc'],[1e24,'Sp'],[1e21,'Sx'],[1e18,'Qi'],[1e15,'Q'],[1e12,'T'],[1e9,'B'],[1e6,'M'],[1e3,'K']])if(abs>=div)return (n/div).toFixed(abs/div<10?2:1).replace(/\.0$/,'')+suf;return n.toLocaleString(undefined,{maximumFractionDigits:abs<1?4:2})};
  const num=v=>v===''||v===null||v===undefined?NaN:Number(v);
  const positive=v=>Number.isFinite(v)&&v>0;
  const level=(kind,n)=>{let x=n-1;return kind==='m'?.25+.1*x+.017*x*x:kind==='s'?1+.2*x+x*x/75:Math.round(5+2*x+.1*x*x)};
  const parseCash=s=>{const m=String(s).trim().replaceAll(',','').match(/^(\d+(?:\.\d+)?(?:e[+-]?\d+)?)([kmbtq]?)$/i);if(!m)return NaN;return Number(m[1])*({k:1e3,m:1e6,b:1e9,t:1e12,q:1e15}[m[2].toLowerCase()]||1)};
  const purchaseKey=x=>x.k==='assign'?'assign:'+x.type+':'+x.line+':'+x.index:x.k==='telescope'?`telescope:${x.research}`:x.k==='project'?`project:${x.type}`:x.k==='slot'?`slot:${x.type}:${x.slots}`:x.k==='recipe'?`recipe:${x.type}:${x.index}`:x.k==='unlock'?`${x.i}:unlock:1`:`${x.i}:${x.k}:${x.level}:${x.quantity}`;
  let actionable=new Map(),lastAction='',combinedSnapshot=null;
  let toastTimer,notifiedAction='';
  function showAction(){if(!lastAction)return;const toast=$('actionToast');if(!toast)return;toast.textContent=lastAction;toast.hidden=false;notifiedAction=lastAction;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{toast.hidden=true},4500)}
  const production=state.production&&typeof state.production==='object'?state.production:{};
  for(const type of ['smelter','crafter']){
    production[type]??={researched:false,slots:0,recipe:0,price:'',speed:'1',value:'1',unlocked:false,supply:{},stock:{}};
    const p=production[type];p.supply??={};p.stock??={};p.recipePrice??='';p.settingsOpen??=false;
    if(p.recipeOwned===undefined)p.recipeOwned=p.researched&&p.unlocked?Math.min(productionRecipes[type].length,Number(p.recipe)+1):0;
    p.recipeOwned=p.researched?Math.max(1,Number(p.recipeOwned)||0):0;
    if(!Number.isFinite(Number(p.slots))||Number(p.slots)<0)p.slots=0;
  }
  // Migrate older saves where one line could represent several slots.
  const savedLines=Array.isArray(production.lines)?production.lines:[];
  production.lines=[];
  for(const type of ['smelter','crafter']){
    const target=Math.max(0,Math.min(10,Math.floor(Number(production[type].slots)||0)));
    production[type].slots=target;
    const individual=savedLines.filter(line=>line.type===type).flatMap(line=>
      Array.from({length:Math.max(1,Math.min(10,Math.floor(Number(line.slots)||1)))},()=>({type,recipe:line.recipe??null,slots:1})));
    production.lines.push(...individual.slice(0,target));
    for(let i=individual.length;i<target;i++)production.lines.push({type,recipe:null,slots:1});
  }
  production.preferredVendor??=false;$('preferredVendor').checked=Boolean(production.preferredVendor);
  const hasRecipe=(type,index)=>Number(index)<Number(production[type].recipeOwned);
  const slotCostFor=(type,p,preferred)=>p.price?parseCash(p.price):(slotBaseCosts[type][Number(p.slots)+1]||NaN)*(preferred?.5:1);
  const recipeCostFor=(type,p)=>p.recipePrice?parseCash(p.recipePrice):recipeUnlockCosts[type][Number(p.recipeOwned)];
  const nextSlotPrice=type=>slotCostFor(type,production[type],production.preferredVendor);
  const nextRecipePrice=type=>recipeCostFor(type,production[type]);
  let layoutSide=state.layoutSide==='right'?'right':'left';
  function save(){try{localStorage.setItem('planetGalaxyV2',JSON.stringify({...Object.fromEntries(fields.map(id=>[id,$(id).value])),planets:data,production,layoutSide,combinePlan:$('combinePlan').checked,numberFormat:$('numberFormat')?.value||'compact'}))}catch{}}
  function renderLayout(){const swapped=layoutSide==='right';document.querySelector('.galaxyLayout').classList.toggle('swapped',swapped);$('swapSides').setAttribute('aria-pressed',String(swapped));$('swapSides').textContent=swapped?'Swap sides · upgrade plan right':'Swap sides · upgrade plan left'}
  function renderLines(){
    for(const type of ['smelter','crafter']){
      const owned=Math.max(0,Math.min(productionRecipes[type].length,Number(production[type].recipeOwned)||0));
      $('activeLines_'+type).innerHTML=production.lines.map((line,i)=>line.type===type?`<div class="lineRow"><span class="slotLabel">Slot ${production.lines.slice(0,i+1).filter(item=>item.type===type).length}</span><select aria-label="Recipe for ${type} slot" data-line="${i}" data-line-field="recipe"><option value="" ${line.recipe===null||line.recipe===''?'selected':''}>Select unlocked recipe</option>${productionRecipes[type].slice(0,owned).map((r,j)=>`<option value="${j}" ${Number(line.recipe)===j&&line.recipe!==null&&line.recipe!==''?'selected':''}>${r[0]}</option>`).join('')}</select><button type="button" class="lineRemove" data-remove-line="${i}" aria-label="Remove ${type} slot ${production.lines.slice(0,i+1).filter(item=>item.type===type).length}" title="Remove slot">×</button></div>`:'').join('');
    }
  }
  function materialSummary(ores,plan=[]){
    const rates={...ores},available={...ores},demand={},namesUsed=new Set(),issues=[],idleLines=[],idleByType={smelter:{count:0,needs:new Set()},crafter:{count:0,needs:new Set()}};
    for(const type of ['smelter','crafter']){const assigned=production.lines.filter(line=>line.type===type).reduce((sum,line)=>sum+Number(line.slots||0),0);if(assigned>Number(production[type].slots))issues.push(`${type}: ${assigned} assigned, ${production[type].slots} owned`)}
    for(const line of [...production.lines].sort((a,b)=>(a.type==='smelter'?0:1)-(b.type==='smelter'?0:1))){
      const recipe=line.recipe===null||line.recipe===''?null:productionRecipes[line.type]?.[Number(line.recipe)],slots=Number(line.slots),speed=num(production[line.type].speed);
      if(!recipe||!Number.isInteger(slots)||slots<1||!positive(speed)||!production[line.type].researched||!hasRecipe(line.type,line.recipe)||issues.some(message=>message.startsWith(line.type+':')))continue;
      const cycles=Math.min(slots*speed/recipe[2],...Object.entries(recipe[3]).map(([name,[amount]])=>(available[name]||0)/amount));
      if(!positive(cycles)){
        const missing=Object.keys(recipe[3]).filter(name=>!positive(available[name]||0));
        idleByType[line.type].count++;missing.forEach(name=>idleByType[line.type].needs.add(name));
        const ordinal=production.lines.slice(0,production.lines.indexOf(line)+1).filter(item=>item.type===line.type).length;
        idleLines.push(`${line.type} ${ordinal} · ${recipe[0]}: no ${missing.join(' or ')} available from active lines`);
        continue;
      }
      rates[recipe[0]]=(rates[recipe[0]]||0)+cycles;available[recipe[0]]=(available[recipe[0]]||0)+cycles;
      for(const [name,[amount]] of Object.entries(recipe[3])){demand[name]=(demand[name]||0)+cycles*amount;available[name]=Math.max(0,(available[name]||0)-cycles*amount);namesUsed.add(name)}
    }
    // An idle line consumes nothing. Its missing ingredients remain auto-sell by default
    // unless an upcoming plan step explicitly reserves them.
    const byProduct=new Map(Object.values(productionRecipes).flat().map(recipe=>[recipe[0],recipe]));
    const locks=new Map();
    for(const [i,x] of plan.entries()){
      if(x.k==='telescope'){const seen=new Set();function markResearch(name){if(seen.has(name))return;seen.add(name);if(!locks.has(name))locks.set(name,[]);locks.get(name).push(x.planNumber||i+1);namesUsed.add(name);const r=byProduct.get(name);if(r)Object.keys(r[3]).forEach(markResearch)}x.requirements.forEach(([name])=>markResearch(name));continue;}
      if(x.k!=='recipe'&&x.k!=='slot'&&x.k!=='project'&&x.k!=='assign')continue;
      const recipe=productionRecipes[x.type]?.find(r=>r[0]===x.name);if(!recipe)continue;
      const seen=new Set();function mark(name){if(seen.has(name))return;seen.add(name);if(!locks.has(name))locks.set(name,[]);locks.get(name).push(x.planNumber||i+1);namesUsed.add(name);const r=byProduct.get(name);if(r)Object.keys(r[3]).forEach(mark)}
      Object.keys(recipe[3]).forEach(mark);
      if(x.k==='project')productionRequirements[x.type].forEach(([name])=>mark(name));
    }
    const saleValues=new Map(Object.values(productionRecipes).flat().map(r=>[r[0],r[1]]));
    Object.entries(oreNamesByCode).forEach(([code,name])=>saleValues.set(name,prices[code]));
    const outputMultiplier=name=>{for(const type of ['smelter','crafter'])if(productionRecipes[type].some(r=>r[0]===name))return positive(num(production[type].value))?num(production[type].value):1;return 1};
    const rawNames=new Set();
    for(const entry of mix.slice(0,Number(owned.value)))for(const part of entry.split(' '))rawNames.add(oreNamesByCode[part.match(/^[A-Za-z]+/)[0]]);
    const tiers=[{label:'Raw',type:'raw',names:Object.keys(prices).map(code=>oreNamesByCode[code]).filter(name=>rawNames.has(name))},...['smelter','crafter'].map(type=>({label:type==='smelter'?'Smelted':'Crafted',type,names:production[type].researched?productionRecipes[type].slice(0,Number(production[type].recipeOwned)).map(recipe=>recipe[0]):[]}))];
    const items=tiers.flatMap(tier=>tier.names.map(name=>{
      const rate=rates[name]||0;
      const used=demand[name]||0,excess=Math.max(0,rate-used);
      const steps=locks.get(name)||[],sell=steps.length===0&&!namesUsed.has(name),sale=(saleValues.get(name)||0)*outputMultiplier(name);
      const advice=sell?'Auto-sell 100%':`Keep 100% · auto-sell off${excess>0?' (surplus accumulates)':''}`;
      const status=sell?positive(rate)?'Auto-sell':'Auto-sell when produced':steps.length?`Keep · step ${steps.join(', ')}`:'Keep · recipe';
      const lock=steps.length?`<span class="materialLock" title="Reserved for purchase steps ${steps.join(', ')}">🔒 ${steps.join(',')}</span>`:'';
      const css=`materialItem ${sell?'sell':steps.length?'locked':'recipeKeep'}`;
      const icon=`<span class="materialStateIcon" aria-hidden="true">${sell?'↗':steps.length?'🔒':'⚙'}</span>`;
      return {tier:tier.type,compact:`<span class="${css}" title="${status}">${icon}<b>${name}</b><small class="materialCompact">${status}</small>${lock}</span>`,detail:`<div class="${css}">${icon}${lock}<b>${name}</b><small class="materialDetail">Sale price ${compact(sale)} each · ${compact(rate)}/s · est. selling income ${compact(sell?rate*sale:0)}/s</small><small class="materialDetail">${positive(rate)?advice:'Not producing · '+advice}</small></div>`};
    }));
    $('materialSummary').innerHTML=tiers.map(tier=>{
      const visible=items.filter(item=>item.tier===tier.type),idle=idleByType[tier.type];
      const warning=idle?.count?`<span class="materialIssue">⚠ ${idle.count} idle · need ${[...idle.needs].join(', ')}</span>`:'';
      return `<span class="materialTier"><b class="materialTierLabel">${tier.label}</b><span class="materialTierItems">${visible.length?visible.map(item=>item.compact).join(''):'<small class="tierEmpty">None unlocked</small>'}${warning}</span></span>`;
    }).join('');
    if($('materialDetails'))$('materialDetails').innerHTML=(issues.length?`<p class="note">Check active slots: ${issues.join(' · ')}. Those lines are excluded until their totals match the slots owned.</p>`:'')+tiers.map(tier=>`<section class="materialTierDetails"><h3>${tier.label}</h3><div class="materialTierItems">${items.filter(item=>item.tier===tier.type).map(item=>item.detail).join('')||'<span class="tierEmpty">None unlocked</span>'}</div></section>`).join('');
    if($('productionWarnings'))$('productionWarnings').textContent=idleLines.length?`Idle lines — ${idleLines.join('; ')}. A smelter switch is recommended only if the whole production chain earns more; higher-value bars may be worth keeping.`:'';
  }
  function addOwnedSlot(type){
    const p=production[type],first=!p.researched;
    if(Number(p.slots)>=10||type==='crafter'&&!production.smelter.researched)return;
    const price=first?0:nextSlotPrice(type),budgetText=$('budget').value.trim(),budget=budgetText?parseCash(budgetText):Infinity;
    if(!first&&budgetText&&(!positive(price)||price>budget))return;
    if(first){p.recipeOwned=1;p.quickAutoResearch=true}
    p.researched=true;p.slots=Math.max(0,Number(p.slots)||0)+1;p.price='';
    production.lines.push({type,recipe:null,slots:1});
    if(budgetText&&positive(price))$('budget').value=String(Math.max(0,budget-price));
    lastAction=first?'Recorded '+type+' research and its first slot.':'Recorded '+type+' slot '+p.slots+(positive(price)?' for '+compact(price):' (price not entered)')+'.';
    renderProduction();document.querySelector('.production')?.setAttribute('open','');if(first)recalc(Boolean(combinedSnapshot));else if(combinedSnapshot)finishPurchase();else recalc();
  }
  function removeOwnedSlot(type,chosenIndex){
    const p=production[type];if(Number(p.slots)<1)return;
    p.slots=Number(p.slots)-1;
    const index=production.lines.findLastIndex(line=>line.type===type&&(line.recipe===null||line.recipe===''));
    const fallback=production.lines.findLastIndex(line=>line.type===type);
    const i=Number.isInteger(chosenIndex)&&production.lines[chosenIndex]?.type===type?chosenIndex:index>=0?index:fallback;
    if(i>=0)production.lines.splice(i,1);
    if(p.slots===0&&Number(p.recipeOwned)<=1&&p.quickAutoResearch&&(type==='crafter'||!production.crafter.researched)){p.researched=false;p.recipeOwned=0;p.quickAutoResearch=false}
    p.price='';lastAction='Removed one '+type+' slot. Production recommendations have been recalculated.';
    renderProduction();recalc();
  }
  function renderProduction(){
    $('productionGrid').innerHTML=['smelter','crafter'].map(type=>{
      const p=production[type],label=type==='smelter'?'Smelter':'Crafter',requirements=productionRequirements[type];
      const nextIndex=Math.max(0,Math.min(productionRecipes[type].length,Number(p.recipeOwned)||0));
      const locked=productionRecipes[type].slice(nextIndex);
      const stock=requirements.map(([name,amount])=>`<label class="field"><span>${name} on hand · need ${amount.toLocaleString()}</span><input type="text" inputmode="decimal" data-production="${type}" data-stock="${name}" value="${p.stock?.[name]??''}" placeholder="Optional"></label>`).join('');
      const ingredients=[...new Set(productionRecipes[type].flatMap(r=>Object.keys(r[3])))];
      const supplies=ingredients.map(name=>`<label class="field"><span>Spare ${name} / sec</span><input type="text" inputmode="decimal" data-production="${type}" data-supply="${name}" value="${p.supply?.[name]??''}" placeholder="After active lines"></label>`).join('');
      const nextPrice=nextSlotPrice(type),recipePrice=nextRecipePrice(type);
      return `<div class="productionCard"><h3>${label}</h3><p class="tiny">${p.researched?`${p.slots} slots owned · ${nextIndex} recipes unlocked`:`Research needs ${requirements.map(([name,n])=>`${n.toLocaleString()} ${name}`).join(' + ')}`}</p>
        <div class="quickActions"><button type="button" class="upgradeAction" data-add-slot="${type}">Unlock ${p.researched?'next '+type+' slot':'first '+type+' slot'} · ${p.researched?positive(nextPrice)?compact(nextPrice):'enter price':'research materials'}</button><small id="slotPriceInfo_${type}" class="tiny"></small></div>
        <div class="quickActions">${locked.length?`<button type="button" class="upgradeAction" data-unlock-recipe="${type}">Unlock next recipe: ${locked[0][0]} · ${compact(recipePrice)}</button><small id="recipePriceInfo_${type}" class="tiny"></small>`:'<span class="tiny">All listed recipes unlocked.</span>'}</div>
        <details class="productionSettings" data-settings-type="${type}" ${p.settingsOpen?'open':''}><summary>Settings and price overrides</summary>${p.researched?'':`<div class="ingredients">${stock}</div>`}
          <label class="field"><span>Next slot price override</span><input type="text" data-production="${type}" data-field="price" value="${p.price??''}" placeholder="In-game price"></label>
          <label class="field"><span>Highest recipe unlocked</span><select data-production="${type}" data-field="recipeOwned"><option value="0">None</option>${productionRecipes[type].map((r,i)=>`<option value="${i+1}" ${nextIndex===i+1?'selected':''}>${r[0]}</option>`).join('')}</select></label>
          <label class="field"><span>Next recipe price override</span><input type="text" data-production="${type}" data-field="recipePrice" value="${p.recipePrice??''}" placeholder="In-game price"></label>
          <div class="fields"><label class="field"><span>Speed ×</span><input type="number" min="0.001" step="any" data-production="${type}" data-field="speed" value="${p.speed??1}"></label><label class="field"><span>Sale value ×</span><input type="number" min="0.001" step="any" data-production="${type}" data-field="value" value="${p.value??1}"></label></div><div class="ingredients">${supplies}</div>
        </details><div class="cardLines"><strong>Production lines</strong><div id="activeLines_${type}"></div></div></div>`;
    }).join('');
    renderLines();
  }
  const materialPanel=$('materialPanel');
  materialPanel?.addEventListener('focusout',()=>setTimeout(()=>{if(!materialPanel.contains(document.activeElement))materialPanel.open=false},0));
  document.addEventListener('pointerdown',event=>{if(materialPanel?.open&&!materialPanel.contains(event.target))materialPanel.open=false});
  const freeSlots=(type,p,model)=>{
    const lines=model.lines.filter(line=>line.type===type);
    return Math.max(0,Number(p.slots)-lines.length)+lines.filter(line=>line.recipe===null||line.recipe==='').length;
  };
  const lineNumber=(lines,type,index)=>lines.slice(0,index+1).filter(line=>line.type===type).length;
  // Model ore actually delivered by owned planets, then consume ingredients for assigned lines.
  // A supplied spare rate overrides the estimate because it is measured after existing lines.
  function spareRates(context,excludedLine=-1,consumed=null){
    const rates={};
    for(let i=0;i<context.count;i++){
      const v=context.planets[i]||{},lv={m:num(v.m),s:num(v.s),c:num(v.c)};
      if(Object.values(lv).some(x=>!Number.isInteger(x)||x<1||x>500))continue;
      const stats={};for(const k of ['m','s','c'])stats[k]=positive(num(v['actual'+k.toUpperCase()]))?num(v['actual'+k.toUpperCase()]):level(k,lv[k])*context.global[k];
      const d=positive(num(v.distance))?num(v.distance):distance[i];
      if(!positive(d)||Object.values(stats).some(x=>!positive(x)))continue;
      const delivered=Math.min(stats.m,stats.s*stats.c*1000/(7.2*d));
      for(const part of mix[i].split(' ')){const [,code,share]=part.match(/^([A-Za-z]+)(\d+)$/);const name=oreNamesByCode[code];rates[name]=(rates[name]||0)+delivered*Number(share)/100}
    }
    for(const type of ['smelter','crafter'])context.production.lines.forEach((line,i)=>{
      if(i===excludedLine||line.type!==type||line.recipe===null||line.recipe===''||!context.production[type].researched||!hasRecipeIn(context.production,type,line.recipe))return;
      const recipe=productionRecipes[type][Number(line.recipe)],speed=num(context.production[type].speed);
      if(!recipe||!positive(speed))return;
      const cycles=Math.min(speed/recipe[2],...Object.entries(recipe[3]).map(([name,[amount]])=>(rates[name]||0)/amount));
      if(!positive(cycles))return;
      for(const [name,[amount]] of Object.entries(recipe[3])){consumed?.add(name);rates[name]=Math.max(0,(rates[name]||0)-cycles*amount)}
      rates[recipe[0]]=(rates[recipe[0]]||0)+cycles;
    });
    return rates;
  }
  const hasRecipeIn=(prod,type,index)=>Number(index)<Number(prod[type].recipeOwned);
  const hasActiveProducer=(prod,name)=>['smelter','crafter'].some(type=>prod[type].researched&&prod.lines.some(line=>line.type===type&&line.recipe!==null&&line.recipe!==''&&hasRecipeIn(prod,type,line.recipe)&&productionRecipes[type][Number(line.recipe)]?.[0]===name));
  function saleRate(context){
    const kept=new Set();
    const rates=spareRates(context,-1,kept);
    // Auto-sell is 100% or off. Only ingredients actually consumed by running lines are kept.
    return Object.entries(rates).reduce((sum,[name,rate])=>{
      if(kept.has(name))return sum;
      const recipeType=['smelter','crafter'].find(type=>productionRecipes[type].some(recipe=>recipe[0]===name));
      const base=recipeType?productionRecipes[recipeType].find(recipe=>recipe[0]===name)[1]:prices[Object.keys(oreNamesByCode).find(code=>oreNamesByCode[code]===name)]||0;
      return sum+rate*base*(recipeType?positive(num(context.production[recipeType].value))?num(context.production[recipeType].value):1:1);
    },0);
  }
  function estimateOutput(type,p,index,context,excludedLine=-1){
    const recipe=productionRecipes[type][index];if(!recipe)return null;
    const [name,sale,seconds,ingredients]=recipe,speed=num(p.speed),value=num(p.value);
    const available=spareRates(context,excludedLine);
    const inputs=Object.entries(ingredients).map(([item,[amount,baseValue]])=>{
      const producer=['smelter','crafter'].find(t=>productionRecipes[t].some(r=>r[0]===item));
      const inputValue=baseValue*(producer?positive(num(context.production[producer].value))?num(context.production[producer].value):1:1);
      const measured=parseCash(p.supply?.[item]||'');
      // Stored bars are finite. A spare-rate override counts only while an active line makes that ingredient.
      return {amount,inputValue,rate:positive(measured)&&(!producer||hasActiveProducer(context.production,item)&&positive(available[item]||0))?measured:available[item]||0};
    });
    if(!positive(speed)||!positive(value)||inputs.some(x=>!positive(x.rate)))return null;
    const margin=sale*value-inputs.reduce((sum,x)=>sum+x.amount*x.inputValue,0);
    const cycles=Math.min(speed/seconds,...inputs.map(x=>x.rate/x.amount));
    return positive(cycles)?{name,cycles,valueGain:cycles*margin}:null;
  }
  function recipeCandidate(type,model,budget,context){
    const p=model[type],index=Number(p.recipeOwned),recipe=productionRecipes[type][index];
    if(!p.researched||!recipe)return null;
    const output=estimateOutput(type,p,index,context),cost=recipeCostFor(type,p),needsSlot=freeSlots(type,p,model)===0;
    const slotPrice=needsSlot?slotCostFor(type,p,model.preferredVendor):0,pathCost=cost+slotPrice;
    if(!output||!positive(cost)||!positive(pathCost))return null;
    const line=needsSlot?-1:model.lines.findIndex(l=>l.type===type&&(l.recipe===null||l.recipe===''));
    const lines=model.lines.map((current,i)=>i===line?{...current,recipe:index}:current);
    if(line<0)lines.push({type,recipe:index,slots:1});
    const changed={...context,production:{...context.production,[type]:{...p,recipeOwned:index+1,slots:needsSlot?Number(p.slots)+1:p.slots},lines}};
    const valueGain=saleRate(changed)-saleRate(context);
    if(!positive(valueGain))return null;
    return {k:'recipe',type,index,line,cost,pathCost,needsSlot,gain:output.cycles,valueGain,score:valueGain/pathCost,affordable:pathCost<=budget,name:output.name};
  }
  function productionCandidate(type,model,budget,context,requestedIndex=null){
    const p=model[type],slots=Number(p.slots),price=slotCostFor(type,p,model.preferredVendor);
    const assigned=model.lines.filter(l=>l.type===type).reduce((n,l)=>n+Number(l.slots||0),0);
    if(!p.researched||slots<1||slots>=10||assigned<slots||freeSlots(type,p,model)>0||!positive(price)||price>budget)return null;
    const options=productionRecipes[type].slice(0,Number(p.recipeOwned)).map((r,index)=>{
      if(requestedIndex!==null&&index!==requestedIndex)return null;
      const output=estimateOutput(type,p,index,context);
      if(!output)return null;
      const changed={...context,production:{...context.production,[type]:{...p,slots:slots+1},lines:[...model.lines,{type,recipe:index,slots:1}]}};
      const valueGain=saleRate(changed)-saleRate(context);
      return positive(valueGain)?{k:'slot',type,index,slots,cost:price,gain:output.cycles,valueGain,score:valueGain/price,affordable:true,name:r[0]}:null;
    }).filter(Boolean);
    return options.sort((a,b)=>b.score-a.score)[0]||null;
  }
  function assignmentCandidate(type,model,count,context){
    const p=model[type];if(!p.researched)return null;
    const choices=[],before=saleRate(context);
    model.lines.forEach((line,lineIndex)=>{
      if(line.type!==type)return;
      for(let index=0;index<Number(p.recipeOwned);index++){
        if(line.recipe!==null&&line.recipe!==''&&Number(line.recipe)===index)continue;
        const recipe=productionRecipes[type][index],output=estimateOutput(type,p,index,context,lineIndex);
        if(!output||!Object.keys(recipe[3]).every(name=>materialAvailable(name,count,model)))continue;
        const changed={...context,production:{...context.production,lines:context.production.lines.map((current,i)=>i===lineIndex?{...current,recipe:index}:current)}};
        const valueGain=saleRate(changed)-before;
        if(valueGain>0)choices.push({k:'assign',type,index,line:lineIndex,name:recipe[0],cost:0,valueGain,gain:output.cycles,score:valueGain,affordable:true});
      }
    });
    return choices.sort((a,b)=>b.valueGain-a.valueGain)[0]||null;
  }
  function projectCandidate(type,model,budget,context){
    const p=model[type]; if(p.researched||(type==='crafter'&&!model.smelter.researched))return null;
    if(!productionRequirements[type].every(([item,need])=>parseCash(p.stock?.[item]||'')>=need))return null;
    const output=estimateOutput(type,p,0,context);
    if(!output)return null;
    const changed={...context,production:{...context.production,[type]:{...p,researched:true,slots:1,recipeOwned:1},lines:[...model.lines,{type,recipe:0,slots:1}]}};
    const valueGain=saleRate(changed)-saleRate(context);
    if(!positive(valueGain))return null;
    const materialCost=productionRequirements[type].reduce((sum,[name,amount])=>{
      const recipe=Object.values(productionRecipes).flat().find(r=>r[0]===name);
      const oreCode=Object.keys(oreNamesByCode).find(code=>oreNamesByCode[code]===name);
      return sum+amount*(recipe?.[1]||prices[oreCode]||0);
    },0);
    return {k:'project',type,name:output.name,cost:0,pathCost:materialCost,valueGain,gain:output.cycles,score:valueGain/Math.max(1,materialCost),affordable:true};
  }
  function telescopeCandidate(count,tel,budget,unlockMul,global){
    if(count>=names.length||count!==4+tel*3||!telescopeMaterials[tel+1])return null;
    const i=count, pathCost=unlock[i]*unlockMul;
    const gain=Math.min(.25*global.m,global.s*5*global.c*1000/(7.2*distance[i]));
    const valueGain=gain*oreValue[i];
    if(!positive(pathCost)||!positive(valueGain)||pathCost>budget)return null;
    const requirements=telescopeMaterials[tel+1].split(' + ').map(part=>{const m=part.match(/^([\d,]+) (.+)$/);return [m[2].replace(/(Bars|Nails|Hammers|Circuits|Lasers|Panels|Torches|Batteries|Scanners|Computers|Modules|Towers|Motors|Alloys)$/,v=>v==='Batteries'?'Battery':v.slice(0,-1)),Number(m[1].replace(/,/g,''))]});
    const values=new Map(Object.values(productionRecipes).flat().map(r=>[r[0],r[1]]));
    const oreNames=['Copper','Iron','Lead','Silicon','Aluminum','Silver','Gold','Diamond','Platinum','Titanium','Iridium','Palladium','Osmium','Rhodium','Inerton','Quadium','Scrith'];
    oreNames.forEach((name,j)=>values.set(name,Object.values(prices)[j]));
    const unknown= requirements.some(([name])=>!values.has(name));
    const materialCost=requirements.reduce((sum,[name,n])=>sum+n*(values.get(name)||0),0);
    return {k:'telescope',i,research:tel+1,cost:0,pathCost,materialCost,unknown,requirements,gain,valueGain,score:valueGain/(pathCost+materialCost),affordable:true};
  }
  // Availability is evaluated against the owned planets and recipes at each step.
  const oreNamesByCode={Cu:'Copper',Fe:'Iron',Pb:'Lead',Si:'Silicon',Al:'Aluminum',Ag:'Silver',Au:'Gold',Di:'Diamond',Pt:'Platinum',Ti:'Titanium',Ir:'Iridium',Pd:'Palladium',Os:'Osmium',Rh:'Rhodium',In:'Inerton',Qu:'Quadium',Sc:'Scrith'};
  function materialAvailable(name,count,prod,seen=new Set()){
    if(seen.has(name))return false;
    if(Object.values(oreNamesByCode).includes(name))return mix.slice(0,count).some(entry=>entry.split(' ').some(part=>oreNamesByCode[part.match(/^[A-Za-z]+/)[0]]===name));
    for(const type of ['smelter','crafter']){
      const index=productionRecipes[type].findIndex(r=>r[0]===name),p=prod[type];
      if(index>=0)return !!p.researched&&Number(p.slots)>0&&index<Number(p.recipeOwned)&&Object.keys(productionRecipes[type][index][3]).every(n=>materialAvailable(n,count,prod,new Set([...seen,name])));
    }
    return false;
  }
  function requirementsReady(x,count,prod){
    const names=x.k==='telescope'?x.requirements.map(r=>r[0]):x.k==='project'?productionRequirements[x.type].map(r=>r[0]):x.k==='recipe'||x.k==='slot'||x.k==='assign'?Object.keys(productionRecipes[x.type][x.index][3]):[];
    return names.every(name=>materialAvailable(name,count,prod));
  }
  function forecastChoices(model){
    const picks=[],{planets,production:prod,count,budget,batch,mul,unlockMul,global,tel}=model;
    for(const type of ['smelter','crafter']){
      const project=projectCandidate(type,prod,budget,model);if(project)picks.push(project);const p=prod[type],recipe=recipeCandidate(type,prod,budget,model);if(recipe)picks.push(recipe);
      const slot=productionCandidate(type,prod,budget,model),assign=assignmentCandidate(type,prod,count,model);if(slot)picks.push(slot);if(assign)picks.push(assign);
    }
    for(let i=0;i<count;i++){
      const v=planets[i]||{},lv={m:num(v.m),s:num(v.s),c:num(v.c)};
      if(Object.values(lv).some(x=>!Number.isInteger(x)||x<1||x>500))continue;
      const stats={},factor={};for(const k of ['m','s','c']){const base=level(k,lv[k]),displayed=num(v['actual'+k.toUpperCase()]);stats[k]=positive(displayed)?displayed:base*global[k];factor[k]=stats[k]/base}
      const d=positive(num(v.distance))?num(v.distance):distance[i],value=positive(num(v.value))?num(v.value):1;
      const transport=st=>st.s*st.c*1000/(7.2*d),before=Math.min(stats.m,transport(stats));
      for(const k of ['m','s','c']){
        const nextLevel=lv[k]+batch,next={...stats,[k]:level(k,nextLevel)*factor[k]},gain=Math.max(0,Math.min(next.m,transport(next))-before);
        const cost=unlock[i]/20*1.3**(lv[k]-1)*((1.3**batch-1)/.3)*mul,valueGain=gain*oreValue[i]*value;
        if(positive(gain)&&positive(cost)&&Number.isFinite(cost))picks.push({i,k,from:lv[k],level:nextLevel,quantity:batch,cost,gain,valueGain,score:valueGain/cost,affordable:cost<=budget,balanced:transport(next)>=next.m});
      }
    }
    if(count<names.length&&count+1<=4+tel*3){
      const i=count,cost=unlock[i]*unlockMul,stats={m:.25*global.m,s:global.s,c:5*global.c};
      const carried=stats.s*stats.c*1000/(7.2*distance[i]),gain=Math.min(stats.m,carried),valueGain=gain*oreValue[i];
      if(positive(cost)&&positive(gain))picks.push({i,k:'unlock',level:1,cost,gain,valueGain,score:valueGain/cost,affordable:cost<=budget,balanced:carried>=stats.m});
    }
    const research=telescopeCandidate(count,tel,budget,unlockMul,global);if(research)picks.push(research);
    return picks.filter(x=>x.affordable&&requirementsReady(x,count,prod)).sort((a,b)=>b.score-a.score||b.valueGain-a.valueGain);
  }
  function applyForecast(x,model){
    model.budget-=x.cost;
    if(x.k==='telescope'){model.tel=x.research;}
    else if(x.k==='project'){const p=model.production[x.type];p.researched=true;p.recipeOwned=Math.max(1,Number(p.recipeOwned)||0);p.slots=Math.max(1,Number(p.slots));if(!model.production.lines.some(l=>l.type===x.type))model.production.lines.push({type:x.type,recipe:0,slots:1});}
    else if(x.k==='recipe'){const p=model.production[x.type];p.recipeOwned=x.index+1;p.recipePrice='';if(!x.needsSlot){const line=model.production.lines.find(l=>l.type===x.type&&(l.recipe===null||l.recipe===''));if(line)line.recipe=x.index}}
    else if(x.k==='assign'){model.production.lines[x.line].recipe=x.index}
    else if(x.k==='slot'){const p=model.production[x.type];p.slots=Number(p.slots)+1;p.price='';model.production.lines.push({type:x.type,recipe:x.index,slots:1})}
    else if(x.k==='unlock'){model.planets[x.i]={m:'1',s:'1',c:'1'};model.count++}
    else{const p=model.planets[x.i],old=num(p[x.k]),key='actual'+x.k.toUpperCase(),displayed=num(p[key]);if(positive(displayed))p[key]=String(displayed*level(x.k,x.level)/level(x.k,old));p[x.k]=String(x.level)}
  }
  function rows(refresh=true){
    const count=Number(owned.value);
    $('planetRows').innerHTML=names.slice(0,count).map((name,i)=>{const v=data[i]||{};const field=(key,label)=>`<label class="field"><span>${label}</span><input data-planet="${i}" data-key="${key}" type="number" inputmode="decimal" min="${'msc'.includes(key)?1:0.000001}" step="any" value="${v[key]??''}" placeholder="${'msc'.includes(key)?'Level':'Optional'}"></label>`;
      return `<article class="planetRow"><div class="planetHead"><div class="planetLabel"><img class="planetThumb" src="${(i+1)<=5?"./assets/"+(i+1)+".png":"./assets/planet-placeholder.svg"}" alt="" loading="lazy"><strong>${i+1} · ${name}</strong></div><small id="gain_${i}">Enter levels</small></div><div class="levelInputs">${field('m','Mining level')}${field('s','Speed level')}${field('c','Cargo level')}</div><div id="state_${i}" class="rowStatus"></div><details><summary>Displayed stats / bonuses</summary><div class="overrides">${field('actualM','Mine / sec')}${field('actualS','Ship speed')}${field('actualC','Cargo')}</div><div class="extraOverrides">${field('value','Ore value ×')}${field('distance','Distance estimate')}</div></details></article>`}).join('');
    save();if(refresh)recalc();
  }
  function recalc(preserveCombined=false){
    const frozen=preserveCombined===true?combinedSnapshot:null;
    if(!frozen)combinedSnapshot=null;
    $('productionCounts').textContent=['smelter','crafter'].map(t=>`${production[t].researched?production[t].slots:0} ${t}${Number(production[t].slots)===1?'':'s'}`).join(' · ');
    $('bestHeading').textContent=`Best ${stepsCount()} purchases`;
    $('stepMinus').disabled=stepsCount()<=1;$('stepPlus').disabled=stepsCount()>=50;
    if(!frozen)actionable=new Map();$('actionNotice').textContent=lastAction;if(lastAction&&lastAction!==notifiedAction)showAction();
    const batch=Number($('batch').value);document.querySelectorAll('[data-batch]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.batch)===batch)));
    save();const count=Number(owned.value),tel=num(telescope.value),mul=num($('priceMult').value),unlockMul=num($('unlockMult').value),global={m:num($('globalMine').value),s:num($('globalSpeed').value),c:num($('globalCargo').value)};
    const budgetText=$('budget').value.trim(),budget=budgetText?parseCash(budgetText):Infinity;
    if(!positive(mul)||!positive(unlockMul)||Object.values(global).some(x=>!positive(x))||(budgetText&&(!Number.isFinite(budget)||budget<0))){$('expansion').innerHTML='';$('galaxyResults').innerHTML='<p class="note">Check the price multipliers, global bonuses, and available cash.</p>';return}
    for(const type of ['smelter','crafter']){
      const slotCost=nextSlotPrice(type),recipeCost=nextRecipePrice(type),p=production[type];
      const slotButton=document.querySelector(`[data-add-slot="${type}"]`);
      if(slotButton){
        const first=!p.researched;
        slotButton.textContent=`Unlock ${first?'first '+type+' slot':'next '+type+' slot'} · ${first?'research materials':positive(slotCost)?compact(slotCost):'enter price'}`;
        slotButton.disabled=Number(p.slots)>=10||type==='crafter'&&!production.smelter.researched||!first&&Number.isFinite(budget)&&(!positive(slotCost)||slotCost>budget);
        $('slotPriceInfo_'+type).textContent=type==='crafter'&&!production.smelter.researched?'Research smelter first.':!first&&!positive(slotCost)?'Enter the in-game slot price in settings to compare this purchase.':p.price?'Using your in-game price.':'';
      }
      const button=document.querySelector(`[data-unlock-recipe="${type}"]`);
      if(button){
        button.disabled=!p.researched||!positive(recipeCost)||recipeCost>budget;
        button.textContent=`Unlock next recipe: ${productionRecipes[type][Number(p.recipeOwned)][0]} · ${compact(recipeCost)}`;
        $('recipePriceInfo_'+type).textContent=Number.isFinite(budget)&&recipeCost>budget?'Above available cash.':p.recipePrice?'Using your in-game price.':'';
      }
    }
    const visible=4+tel*3,nextIndex=count;
    let expansion='';
    if(visible<count)expansion='<div class="note">Your Telescope setting does not cover your highest unlocked planet. Select the latest Telescope you researched.</div>';
    else if(nextIndex<names.length){
      const nextCost=unlock[nextIndex]*unlockMul,canSee=nextIndex+1<=visible;
      expansion=canSee?`<div class="pick best"><div class="rankItem"><img class="planetThumb" src="${(nextIndex+1)<=5?"./assets/"+(nextIndex+1)+".png":"./assets/planet-placeholder.svg"}" alt=""><div class="rankBody"><strong>Unlock ${nextIndex+1} · ${names[nextIndex]}</strong><small>Visible now · estimated price ${compact(nextCost)}${Number.isFinite(budget)?nextCost<=budget?' · within budget':' · above budget':''}</small></div></div><p class="tiny">Its immediate ore value is compared with upgrades below.</p>${nextCost<=budget?`<div class="rankActions"><span></span><button type="button" class="upgradeAction" data-purchase="${nextIndex}:unlock:1">Mark unlocked</button></div>`:''}</div>`:
        `<div class="pick best"><div class="rankItem"><img class="planetThumb" src="${(nextIndex+1)<=5?"./assets/"+(nextIndex+1)+".png":"./assets/planet-placeholder.svg"}" alt=""><div class="rankBody"><strong>Research Telescope ${tel+1}</strong><small>Reveals planets ${visible+1}–${Math.min(visible+3,46)}</small></div></div><p class="tiny">Reference materials: ${telescopeMaterials[tel+1]||'Check the current research screen'}. Verify in game. Then buy ${nextIndex+1} · ${names[nextIndex]} for about ${compact(nextCost)}.</p><div class="rankActions"><span></span><button type="button" class="upgradeAction" data-research="${tel+1}">Mark researched</button></div></div>`;
      if(canSee&&tel<14)expansion+=`<p class="tiny">Later: Telescope ${tel+1} reveals planets ${visible+1}–${Math.min(visible+3,46)}. Reference materials: ${telescopeMaterials[tel+1]} (verify in game).</p>`;
    }else expansion='<div class="note">Planet 46 and later need more reliable distance estimates before they can be ranked. Use the in-game Telescope and bottleneck indicators for further expansion.</div>';
    $('expansion').innerHTML=expansion;
    const productionContext={planets:data,production,count,budget,batch,mul,unlockMul,global,tel};
    const picks=[];for(const type of ['smelter','crafter']){const project=projectCandidate(type,production,budget,productionContext);if(project)picks.push(project);const slot=productionCandidate(type,production,budget,productionContext),recipe=recipeCandidate(type,production,budget,productionContext),assign=assignmentCandidate(type,production,count,productionContext);if(slot)picks.push(slot);if(recipe)picks.push(recipe);if(assign)picks.push(assign)}let completed=0,ores={};
    for(let i=0;i<count;i++){
      const v=data[i]||{}, lv={m:num(v.m),s:num(v.s),c:num(v.c)};
      const badge=$('gain_'+i),stateLabel=$('state_'+i);
      if(Object.values(lv).some(x=>!Number.isInteger(x)||x<1||x>500)){badge.textContent='Enter levels';stateLabel.textContent='Mining, speed and cargo levels are needed.';stateLabel.className='rowStatus';continue}
      let stats={},factor={};let invalid=false;
      for(const k of ['m','s','c']){const base=level(k,lv[k]),override=num(v['actual'+k.toUpperCase()]);const current=positive(override)?override:base*global[k];if(!positive(current)){invalid=true;break}stats[k]=current;factor[k]=current/base}
      const d=positive(num(v.distance))?num(v.distance):distance[i],value=positive(num(v.value))?num(v.value):1;
      if(invalid||!positive(d)){badge.textContent='Check stats';continue}
      completed++;
      const transport=st=>st.s*st.c*1000/(7.2*d),baseT=transport(stats),baseDelivery=Math.min(stats.m,baseT),ratio=baseT/stats.m;
      for(const part of mix[i].split(' ')){const [,ore,share]=part.match(/^([A-Za-z]+)(\d+)$/);const oreNames={Cu:'Copper',Fe:'Iron',Pb:'Lead',Si:'Silicon',Al:'Aluminum',Ag:'Silver',Au:'Gold',Di:'Diamond',Pt:'Platinum',Ti:'Titanium',Ir:'Iridium',Pd:'Palladium',Os:'Osmium',Rh:'Rhodium',In:'Inerton',Qu:'Quadium',Sc:'Scrith'};ores[oreNames[ore]]=(ores[oreNames[ore]]||0)+baseDelivery*Number(share)/100}
      badge.textContent=ratio>=1?'Mining limited':'Transport limited';stateLabel.textContent=`${compact(stats.m)} mined/s · ${compact(baseT)} carried/s · ${compact(oreValue[i]*value)} base $/ore`;
      stateLabel.className='rowStatus'+(ratio<1?' alert':'');
      for(const k of ['m','s','c']){
        const nextLevel=lv[k]+batch,next={...stats,[k]:level(k,nextLevel)*factor[k]};const nextT=transport(next),gain=Math.max(0,Math.min(next.m,nextT)-baseDelivery),cost=unlock[i]/20*1.3**(lv[k]-1)*((1.3**batch-1)/.3)*mul;
        if(!Number.isFinite(cost)||cost<=0||!Number.isFinite(gain)||gain<=0)continue;
        const valueGain=gain*oreValue[i]*value;
        picks.push({i,k,from:lv[k],level:nextLevel,quantity:batch,cost,gain,valueGain,score:valueGain/cost,affordable:cost<=budget,balanced:nextT>=next.m,ratio});
      }
    }
    if(nextIndex<names.length&&nextIndex+1<=visible){
      const i=nextIndex,cost=unlock[i]*unlockMul,stats={m:.25*global.m,s:global.s,c:5*global.c};
      const transport=stats.s*stats.c*1000/(7.2*distance[i]),gain=Math.min(stats.m,transport),valueGain=gain*oreValue[i];
      if(positive(cost)&&positive(gain))picks.push({i,k:'unlock',level:1,cost,gain,valueGain,score:valueGain/cost,affordable:cost<=budget,balanced:transport>=stats.m});
    }
    const research=telescopeCandidate(count,tel,budget,unlockMul,global);if(research)picks.push(research);
    picks.sort((a,b)=>b.score-a.score||b.valueGain-a.valueGain);
    const affordable=picks.filter(x=>x.affordable&&requirementsReady(x,count,production));
    if(!frozen)affordable.forEach(x=>actionable.set(purchaseKey(x),x));
    materialSummary(ores,frozen?frozen.plan.filter(x=>!recordedIn(x,currentPlanView())):[]);
    if(frozen){updateCombinedControls();return}
    const header=`<p class="tiny">${completed} of ${count} owned planets ready · ${affordable.length} affordable choices</p>`;
    if(!completed&&picks.length===0){$('galaxyResults').innerHTML=header+'<div class="note">Enter the three current levels on your planets to compare upgrades. Telescope research is shown above when the next group is hidden.</div>';return}
    if(!affordable.length){$('galaxyResults').innerHTML=header+`<div class="note">${budgetText?'No income path fits that budget.':'No single purchase increases delivered value now. Check planet levels or production inputs.'}</div>`;return}
    const model={planets:JSON.parse(JSON.stringify(data)),production:JSON.parse(JSON.stringify(production)),count,budget,batch,mul,unlockMul,global,tel};
    const initialModel=JSON.parse(JSON.stringify(model));
    const plan=[];let pendingSlot=null,pendingPlanet=false;
    for(let j=0;j<stepsCount();j++){
      const options=j===0?affordable:forecastChoices(model);
      const forced=pendingPlanet?options.find(choice=>choice.k==='unlock'):pendingSlot?productionCandidate(pendingSlot.type,model.production,model.budget,model,pendingSlot.index):null;
      const x=pendingSlot&&!forced?null:forced||options[0];
      if(!x)break;
      if(pendingSlot&&forced){x.pathAlreadyCounted=true;x.valueGain=0;x.score=0}
      x.planNumber=j+1;plan.push(x);pendingPlanet=x.k==='telescope';pendingSlot=x.k==='recipe'&&x.needsSlot?{type:x.type,index:x.index}:null;applyForecast(x,model);
    }
    const visibleMaterials=view=>{
      const result=new Set();
      for(const entry of mix.slice(0,view.count))for(const part of entry.split(' '))result.add(oreNamesByCode[part.match(/^[A-Za-z]+/)[0]]);
      for(const type of ['smelter','crafter'])if(view.production[type].researched)productionRecipes[type].slice(0,Number(view.production[type].recipeOwned)).forEach(recipe=>result.add(recipe[0]));
      return result;
    };
    const stepIngredients=x=>x.k==='telescope'?x.requirements.map(([name])=>name):x.k==='project'?[...productionRequirements[x.type].map(([name])=>name),...Object.keys(productionRecipes[x.type][0][3])]:x.k==='recipe'&&x.needsSlot?[]:['recipe','slot','assign'].includes(x.k)?Object.keys(productionRecipes[x.type][x.index][3]):[];
    const reservedLater=steps=>{
      const reserved=new Set(),byOutput=new Map(Object.values(productionRecipes).flat().map(recipe=>[recipe[0],recipe]));
      const include=name=>{if(reserved.has(name))return;reserved.add(name);const recipe=byOutput.get(name);if(recipe)Object.keys(recipe[3]).forEach(include)};
      for(const step of steps)stepIngredients(step).forEach(include);
      return reserved;
    };
    const sequence=initialModel;
    for(let j=0;j<plan.length;j++){
      const x=plan[j],beforeVisible=visibleMaterials(sequence),beforeUsed=new Set();spareRates(sequence,-1,beforeUsed);
      const off=[...new Set(stepIngredients(x))].filter(name=>beforeVisible.has(name)&&!beforeUsed.has(name));
      applyForecast(x,sequence);
      const afterVisible=visibleMaterials(sequence),afterUsed=new Set();spareRates(sequence,-1,afterUsed);
      const future=reservedLater(plan.slice(j+1));
      const on=[...new Set([...beforeUsed].filter(name=>!afterUsed.has(name)),...off.filter(name=>!afterUsed.has(name)),...[...afterVisible].filter(name=>!beforeVisible.has(name)&&!afterUsed.has(name)))].filter(name=>afterVisible.has(name)&&!future.has(name));
      x.autoSellSteps={off,on};
    }
    materialSummary(ores,plan);
    // A future ship or cargo level may have no gain until earlier mining is bought.
    // It is still a valid independent purchase at its current price.
    const independentlyAvailable=x=>{
      if(!['m','s','c'].includes(x.k)||x.i>=count)return null;
      const levelNow=num(data[x.i]?.[x.k]);
      return Number.isInteger(levelNow)&&x.from===levelNow&&x.level===levelNow+x.quantity&&x.cost<=budget?x:null;
    };
    const labels={m:'Mining',s:'Ship speed',c:'Cargo'};
    // Group the display while retaining chronological order in the plan.
    const groups=[],groupsByKey=new Map(),combined=$('combinePlan').checked;
    for(let j=0;j<plan.length;j++){
      const x=plan[j],key=combined&&['m','s','c'].includes(x.k)?`${x.i}:${x.k}`:`step:${j}`;
      if(!groupsByKey.has(key)){const group=[];groupsByKey.set(key,group);groups.push(group)}
      groupsByKey.get(key).push({x,j});
    }
    const planetStep=x=>Number.isInteger(x.i)&&x.k!=='telescope';
    if(combined)groups.sort((a,b)=>{
      const ax=a[0].x,bx=b[0].x,ap=planetStep(ax),bp=planetStep(bx);
      if(ap!==bp)return ap?1:-1;
      if(!ap)return a[0].j-b[0].j;
      return ax.i-bx.i||({unlock:0,m:1,s:2,c:3}[ax.k]??4)-({unlock:0,m:1,s:2,c:3}[bx.k]??4);
    });
    const styleFor=(x,alternate)=>{
      const colors={m:['#48c797','#a6e268'],s:['#64a9ee','#a492ff'],c:['#e8ae65','#f58f88'],unlock:['#b49cff','#db8fea'],telescope:['#b49cff','#db8fea'],recipe:['#d88ddd','#f0a6ca'],slot:['#d88ddd','#f0a6ca'],project:['#d88ddd','#f0a6ca'],assign:['#d88ddd','#f0a6ca']};
      const pair=colors[x.k]||colors.m;
      return `--step-border:${pair[alternate?1:0]};--step-bg:${alternate?'#182235':'#102c35'}`;
    };
    const renderAutoSell=(x,number)=>{
      const changes=x.autoSellSteps;if(!changes?.off.length&&!changes?.on.length)return '';
      const afterLabel=['project','recipe','slot'].includes(x.k)?'After selecting the recommended recipe':'After';
      return `<div class="autoSellReminder"><strong>Auto-sell substeps · plan step ${number}</strong>${changes.off.length?`<span>Before: turn OFF auto-sell for ${changes.off.join(', ')}.</span>`:''}${changes.on.length?`<span>${afterLabel}: turn ON auto-sell for ${changes.on.join(', ')}.</span>`:''}</div>`;
    };
    const renderItem=(x,j,style)=>{
      const direct=affordable.find(a=>purchaseKey(a)===purchaseKey(x))||independentlyAvailable(x);
      if(direct)actionable.set(purchaseKey(x),direct);
      const productionPick=x.k==='slot'||x.k==='recipe'||x.k==='project'||x.k==='assign';
      const title=x.k==='assign'?'Select '+x.name+' on '+x.type+' line '+lineNumber(model.production.lines,x.type,x.line):x.k==='telescope'?`Research Telescope ${x.research}`:x.k==='project'?`Research ${x.type} (first slot)`:x.k==='recipe'?`Unlock ${x.name} recipe`:x.k==='slot'?`Unlock ${x.type} slot ${x.slots+1} · select ${x.name} for best return`:x.k==='unlock'?`Unlock ${x.i+1} · ${names[x.i]}`:`${x.i+1} · ${names[x.i]} — ${labels[x.k]} ${x.from} → ${x.level}`;
      const price=x.k==='assign'?'No purchase · change line recipe':x.k==='telescope'?`${telescopeMaterials[x.research]} · then planet ${compact(x.pathCost)}${x.unknown?' · partial material valuation':''}`:x.k==='project'?`Research materials worth ${compact(x.pathCost)} · first recipe included`:x.k==='recipe'?`Recipe ${compact(x.cost)}${x.needsSlot?` · then slot ${compact(x.pathCost-x.cost)}`:''}`:`Price ${compact(x.cost)}`;
      const outcome=x.pathAlreadyCounted?'Completes the recipe path above; income was counted there':`+${compact(x.valueGain)} ${productionPick?'net ':''}base value/s${j>0?' projected after earlier steps':''}${x.k==='telescope'?' after buying planet (stock not checked)':x.k==='recipe'?' once producing':''}`;
      const scoreLabel=x.pathAlreadyCounted?'Recipe and slot scored together above':x.k==='assign'?'No purchase · recipe change':`${compact(x.score)} value/s per $${x.k==='recipe'&&x.needsSlot?' for both purchases':''}`;
      const direction=x.k==='recipe'&&!x.needsSlot&&x.line>=0?`Unlock, then select on ${x.type} line ${lineNumber(model.production.lines,x.type,x.line)}`:x.k==='project'?`Select ${x.name} on ${x.type} line 1 after research`:x.k==='slot'?`One slot · select ${x.name} on ${x.type} line ${x.slots+1}`:x.k==='telescope'?'Verify research materials in game':x.k==='recipe'&&x.needsSlot?'First buy the recipe; the slot follows':x.k==='unlock'?'One planet':x.k==='assign'?'Change line recipe':`×${x.quantity} levels`;
      return `<div class="pick planPick ${j===0?'best':'futureStep'}" style="${style}"><div class="rankItem">${productionPick?'<span class="planetThumb" style="display:grid;place-items:center;font-size:24px" aria-hidden="true">⚙</span>':`<img class="planetThumb" src="${(x.i+1)<=5?"./assets/"+(x.i+1)+".png":"./assets/planet-placeholder.svg"}" alt="" loading="lazy">`}<div class="rankBody"><strong>${combined?'':`${j+1}. `}${title}</strong><small>${price} · ${outcome}</small><div class="badges"><span>${scoreLabel}</span>${x.k==='unlock'?'<span>New planet</span>':''}${x.k==='recipe'?'<span>Recipe path</span>':''}${x.k==='slot'?'<span>Production slot</span>':''}</div>${combined?'':renderAutoSell(x,j+1)}</div></div><div class="rankActions"><span class="tiny">${direction}</span><button type="button" class="upgradeAction" data-purchase="${purchaseKey(x)}" ${direct?'':'disabled title="Requires earlier purchases or more cash"'}>${x.k==='telescope'||x.k==='project'?'Mark researched':x.k==='recipe'?'Record recipe unlock':x.k==='slot'?'Unlock slot':x.k==='assign'?'Select recipe':x.k==='unlock'?'Mark unlocked':`Upgrade ×${x.quantity}`}</button>${direct?'':'<small>Requires earlier purchases</small>'}</div></div>`;
    };
    let priorPlanet=null,alternate=false;
    const renderedGroups=groups.map((group,groupIndex)=>{
      const {x}=group[0],start=group[0].j;
      if(planetStep(x)&&priorPlanet!==null&&x.i!==priorPlanet)alternate=!alternate;
      if(planetStep(x))priorPlanet=x.i;
      const style=styleFor(x,alternate);
      if(!combined)return renderItem(x,start,style);
      const last=group.at(-1).x,totalCost=group.reduce((sum,item)=>sum+item.x.cost,0),totalGain=group.reduce((sum,item)=>sum+item.x.valueGain,0);
      const levels=['m','s','c'].includes(x.k)?`<span class="combinedLevel">From level ${x.from} → <strong>Level ${last.level}</strong> (+${last.level-x.from})</span>`:'';
      const groupTitle=['m','s','c'].includes(x.k)?`${x.i+1} · ${names[x.i]} — ${labels[x.k]} ×${group.length} upgrades`:x.k==='unlock'?`Unlock ${x.i+1} · ${names[x.i]}`:x.k==='telescope'?`Research Telescope ${x.research}`:x.k==='project'?`Research ${x.type}`:x.k==='assign'?`Select ${x.name} on ${x.type}`:x.k==='slot'?`Unlock ${x.type} slot`:x.k==='recipe'?`Unlock ${x.name} recipe`:'Planned step';
      const icon=planetStep(x)?`<img class="planetThumb" src="${(x.i+1)<=5?"./assets/"+(x.i+1)+".png":"./assets/planet-placeholder.svg"}" alt="" loading="lazy">`:'<span class="planetThumb" aria-hidden="true">⚙</span>';
      const details=group.map(item=>renderItem(item.x,item.j,style)).join('');
      const groupButton=['m','s','c'].includes(x.k)?`<button type="button" class="upgradeAction groupUpgrade" data-upgrade-group="${groupIndex}">Upgrade all · ${compact(totalCost)}</button>`:`<button type="button" class="upgradeAction groupUpgrade" data-purchase="${purchaseKey(x)}">${x.k==='telescope'||x.k==='project'?'Mark researched':x.k==='recipe'?'Record recipe unlock':x.k==='slot'?'Unlock slot':x.k==='assign'?'Select recipe':'Mark unlocked'}</button>`;
      return `<div class="combinedGroup" style="${style}"><details class="combinedPick ${start===0?'best':'futureStep'}"><summary><div class="rankItem">${icon}<div class="rankBody"><strong>${groupTitle}</strong>${levels}<small>Cash ${compact(totalCost)} · +${compact(totalGain)} base value/s projected</small></div></div></summary>${group.map(item=>renderAutoSell(item.x,item.j+1)).join('')}<div class="combinedSteps">${details}</div></details>${groupButton}</div>`;
    });
    let rendered='';
    if(combined){let activePlanet=null,productionSection=false;for(let i=0;i<groups.length;i++){
      const x=groups[i][0].x,planet=planetStep(x)?x.i:null;
      if(planet===null&&!productionSection){rendered+='<section class="researchPlanGroup"><h3>Research &amp; production</h3>';productionSection=true}
      if(planet!==null&&productionSection){rendered+='</section>';productionSection=false}
      if(activePlanet!==null&&planet!==activePlanet)rendered+='</section>';
      if(planet!==null&&planet!==activePlanet)rendered+=`<section class="planetPlanGroup"><h3>${planet+1} · ${names[planet]}</h3>`;
      rendered+=renderedGroups[i];activePlanet=planet;
    }if(activePlanet!==null||productionSection)rendered+='</section>';
    }else rendered=renderedGroups.join('');
    const cashCost=plan.reduce((sum,x)=>sum+x.cost,0);
    const researchValue=plan.reduce((sum,x)=>sum+(x.k==='telescope'?x.materialCost:x.k==='project'?x.pathCost:0),0);
    const total=combined?`<div class="planTotal"><strong>Original plan total for ${plan.length} step${plan.length===1?'':'s'}: ${compact(cashCost+researchValue)}</strong><small>Cash purchases ${compact(cashCost)}${researchValue?` · Research materials valued at ${compact(researchValue)} (estimated, not extra cash)`:''} · Press Refresh plan for a new total</small><button type="button" class="upgradeAction" data-upgrade-plan>Upgrade all planned · ${compact(cashCost)} cash</button></div>`:'';
    $('galaxyResults').innerHTML=header+total+rendered+(plan.length<stepsCount()?'<p class="tiny">Further steps need more cash, research, planet levels, or production details.</p>':'');
    if(combined){combinedSnapshot={plan,groups,completed:new Set()};for(const x of plan)actionable.set(purchaseKey(x),x);updateCombinedControls()}
  }
  $('planetRows').addEventListener('input',e=>{const input=e.target;if(!input.matches('[data-planet][data-key]'))return;const i=Number(input.dataset.planet),key=input.dataset.key;data[i]??={};data[i][key]=input.value;recalc()});
  const cashNow=()=>{const value=$('budget').value.trim();return value?parseCash(value):Infinity};
  function canApply(x){
    if(!x||x.cost>cashNow())return false;
    if(['m','s','c'].includes(x.k))return x.i<Number(owned.value)&&Number(data[x.i]?.[x.k])===x.from;
    if(x.k==='unlock')return Number(owned.value)===x.i&&x.i+1<=4+Number(telescope.value)*3;
    if(x.k==='telescope')return Number(telescope.value)+1===x.research;
    if(x.k==='assign'){const line=production.lines[x.line];return line?.type===x.type&&Number(production[x.type].recipeOwned)>x.index&&(line.recipe===null||line.recipe===''||Number(line.recipe)!==x.index)}
    if(x.k==='recipe')return production[x.type].researched&&Number(production[x.type].recipeOwned)===x.index;
    if(x.k==='slot')return Number(production[x.type].slots)===x.slots&&Number(production[x.type].recipeOwned)>x.index;
    if(x.k==='project')return !production[x.type].researched&&(x.type!=='crafter'||production.smelter.researched)&&productionRequirements[x.type].every(([name,need])=>parseCash(production[x.type].stock?.[name]||'')>=need);
    return false;
  }
  function recordedIn(x,view){
    if(combinedSnapshot?.completed.has(purchaseKey(x)))return true;
    if(['m','s','c'].includes(x.k))return Number(view.planets[x.i]?.[x.k])>=x.level;
    if(x.k==='unlock')return view.count>=x.i+1;
    if(x.k==='telescope')return view.tel>=x.research;
    if(x.k==='project')return !!view.production[x.type].researched;
    if(x.k==='recipe')return Number(view.production[x.type].recipeOwned)>x.index;
    if(x.k==='slot')return Number(view.production[x.type].slots)>x.slots;
    if(x.k==='assign'){const recipe=view.production.lines[x.line]?.recipe;return recipe!==null&&recipe!==''&&Number(recipe)===x.index}
    return false;
  }
  function currentPlanView(){return {planets:data,production,count:Number(owned.value),tel:Number(telescope.value),cash:cashNow()}}
  function previewWholePlan(){
    const view=currentPlanView(),sim={planets:JSON.parse(JSON.stringify(view.planets)),production:JSON.parse(JSON.stringify(view.production)),count:view.count,tel:view.tel,cash:view.cash};
    const pending=[];
    for(const x of combinedSnapshot.plan){
      if(recordedIn(x,sim))continue;
      const available=x.cost<=sim.cash&&(
        ['m','s','c'].includes(x.k)?x.i<sim.count&&Number(sim.planets[x.i]?.[x.k])===x.from:
        x.k==='unlock'?sim.count===x.i&&x.i+1<=4+sim.tel*3:
        x.k==='telescope'?sim.tel+1===x.research:
        x.k==='project'?!sim.production[x.type].researched&&(x.type!=='crafter'||sim.production.smelter.researched)&&productionRequirements[x.type].every(([name,need])=>parseCash(sim.production[x.type].stock?.[name]||'')>=need):
        x.k==='recipe'?sim.production[x.type].researched&&Number(sim.production[x.type].recipeOwned)===x.index:
        x.k==='slot'?Number(sim.production[x.type].slots)===x.slots&&Number(sim.production[x.type].recipeOwned)>x.index:
        x.k==='assign'?sim.production.lines[x.line]?.type===x.type&&Number(sim.production[x.type].recipeOwned)>x.index:false);
      if(!available)return {blocked:x,pending};
      pending.push(x);sim.cash-=x.cost;
      if(['m','s','c'].includes(x.k)){
        const planet=sim.planets[x.i],old=num(planet[x.k]),key='actual'+x.k.toUpperCase(),displayed=num(planet[key]);
        if(positive(displayed))planet[key]=String(Number((displayed*level(x.k,x.level)/level(x.k,old)).toPrecision(10)));
        planet[x.k]=String(x.level);
      }else if(x.k==='unlock'){sim.planets[x.i]={m:'1',s:'1',c:'1'};sim.count++}
      else if(x.k==='telescope')sim.tel=x.research;
      else if(x.k==='project'){const p=sim.production[x.type];p.researched=true;p.recipeOwned=Math.max(1,Number(p.recipeOwned)||0);p.slots=Math.max(1,Number(p.slots)||0);if(!sim.production.lines.some(l=>l.type===x.type))sim.production.lines.push({type:x.type,recipe:null,slots:1})}
      else if(x.k==='recipe'){sim.production[x.type].recipeOwned=x.index+1;sim.production[x.type].recipePrice=''}
      else if(x.k==='slot'){const p=sim.production[x.type];p.slots=x.slots+1;p.price='';sim.production.lines.push({type:x.type,recipe:null,slots:1})}
      else if(x.k==='assign')sim.production.lines[x.line].recipe=x.index;
    }
    return {pending,sim};
  }
  function remainingGroup(group){
    if(!group?.length||!['m','s','c'].includes(group[0].x.k))return null;
    const pending=group.map(({x})=>x).filter(x=>Number(data[x.i]?.[x.k])<x.level);
    if(!pending.length)return [];
    let current=Number(data[pending[0].i]?.[pending[0].k]);
    for(const x of pending){if(x.i>=Number(owned.value)||x.from!==current)return null;current=x.level}
    return pending.reduce((sum,x)=>sum+x.cost,0)<=cashNow()?pending:null;
  }
  function updateCombinedControls(){
    if(!combinedSnapshot)return;
    $('actionNotice').textContent=lastAction;
    const view=currentPlanView();
    for(const button of document.querySelectorAll('#galaxyResults [data-purchase]')){
      const x=combinedSnapshot.plan.find(item=>purchaseKey(item)===button.dataset.purchase);
      const done=x&&recordedIn(x,view);
      button.disabled=done||!canApply(x);
      if(done)button.textContent='Recorded';
    }
    for(const button of document.querySelectorAll('#galaxyResults [data-upgrade-group]')){
      const pending=remainingGroup(combinedSnapshot.groups[Number(button.dataset.upgradeGroup)]);
      button.disabled=!pending?.length;
      button.textContent=pending?.length?`Upgrade all · ${compact(pending.reduce((sum,x)=>sum+x.cost,0))}`:pending?'All recorded':'Upgrade all · prerequisites or cash needed';
    }
    const whole=document.querySelector('#galaxyResults [data-upgrade-plan]');
    if(whole){const pending=combinedSnapshot.plan.filter(x=>!recordedIn(x,view));whole.disabled=!pending.length;whole.textContent=pending.length?`Upgrade all planned · ${compact(pending.reduce((sum,x)=>sum+x.cost,0))} cash`:'All planned steps recorded'}
  }
  function finishPurchase(){
    showAction();
    if(combinedSnapshot){
      rows(false);
      const rawProduction={...production,lines:[]},global={m:num($('globalMine').value),s:num($('globalSpeed').value),c:num($('globalCargo').value)};
      materialSummary(spareRates({planets:data,production:rawProduction,count:Number(owned.value),global}),combinedSnapshot.plan.filter(x=>!recordedIn(x,currentPlanView())));
      updateCombinedControls();
    }
    else rows();
  }
  function recordPlanetUpgrade(x){
    if(!canApply(x)||!['m','s','c'].includes(x.k))return false;
    const planet=data[x.i],oldLevel=num(planet[x.k]);
    const overrideKey='actual'+x.k.toUpperCase(),displayed=num(planet[overrideKey]);
    if(positive(displayed))planet[overrideKey]=String(Number((displayed*level(x.k,x.level)/level(x.k,oldLevel)).toPrecision(10)));
    planet[x.k]=String(x.level);
    if($('budget').value.trim())$('budget').value=String(Math.max(0,cashNow()-x.cost));
    return true;
  }
  function upgradeGroup(index){
    if(!combinedSnapshot)return;
    const pending=remainingGroup(combinedSnapshot.groups[index]);if(!pending?.length)return;
    for(const x of pending){if(!recordPlanetUpgrade(x))break;combinedSnapshot.completed.add(purchaseKey(x))}
    lastAction=`Recorded ${pending.length} ${['m','s','c'].includes(pending[0].k)?{m:'mining',s:'ship speed',c:'cargo'}[pending[0].k]:'planet'} upgrade${pending.length===1?'':'s'} on ${names[pending[0].i]}. Refresh plan when ready.`;
    finishPurchase();
  }
  function upgradeWholePlan(){
    if(!combinedSnapshot)return;
    const result=previewWholePlan();
    if(result.blocked){lastAction=`Cannot record the whole plan: step ${combinedSnapshot.plan.indexOf(result.blocked)+1} needs earlier upgrades, research, materials, or more cash. No steps were recorded.`;showAction();updateCombinedControls();return}
    if(!result.pending.length)return;
    const cost=result.pending.reduce((sum,x)=>sum+x.cost,0);
    if(!window.confirm(`Record all ${result.pending.length} remaining planned steps for ${compact(cost)} cash? Confirm only after purchasing or researching them in the game.`))return;
    for(const key of Object.keys(data))delete data[key];Object.assign(data,result.sim.planets);
    Object.assign(production,result.sim.production);
    owned.value=String(result.sim.count);telescope.value=String(result.sim.tel);
    if($('budget').value.trim())$('budget').value=String(result.sim.cash);
    result.pending.forEach(x=>combinedSnapshot.completed.add(purchaseKey(x)));
    lastAction=`Recorded ${result.pending.length} planned steps for ${compact(cost)} cash. Refresh plan when ready.`;
    renderProduction();renderLines();finishPurchase();
  }
  function confirmPurchase(key){
    const x=actionable.get(key);if(!x)return;
    if(combinedSnapshot&&!canApply(x))return;
    if(combinedSnapshot)combinedSnapshot.completed.add(key);
    if(x.k==='assign'){if(!production.lines[x.line]||production.lines[x.line].type!==x.type)return;production.lines[x.line].recipe=x.index;lastAction='Selected '+x.name+' on '+x.type+' line '+lineNumber(production.lines,x.type,x.line)+'.';renderLines();finishPurchase();return;}
    if(x.k==='telescope'){confirmResearch(x.research);return;}
    if(x.k==='project'){const p=production[x.type];if(!p.researched)p.recipeOwned=1;p.researched=true;p.slots=Math.max(1,Number(p.slots));if(!production.lines.some(l=>l.type===x.type))production.lines.push({type:x.type,recipe:null,slots:1});lastAction=`Recorded ${x.type} research and its first recipe.`;renderProduction();renderLines();recalc(Boolean(combinedSnapshot));return}
    if(x.k==='recipe'){confirmRecipe(x.type);return}
    const budgetText=$('budget').value.trim();
    if(x.k==='slot'){
      const p=production[x.type];if(Number(p.slots)!==x.slots)return;p.slots=x.slots+1;p.price='';production.lines.push({type:x.type,recipe:null,slots:1});lastAction=`Recorded ${x.type} slot ${p.slots}. Check the next slot price and update spare ingredient supply before comparing again.`;
    }else if(x.k==='unlock'){
      if(Number(owned.value)!==x.i||x.i+1>4+Number(telescope.value)*3)return;
      data[x.i]={m:'1',s:'1',c:'1'};owned.value=String(x.i+1);
      lastAction=`Recorded ${names[x.i]} as unlocked at level 1.`;
    }else{
      const oldLevel=num(data[x.i]?.[x.k]);
      if(!recordPlanetUpgrade(x))return;
      lastAction=`Recorded ${names[x.i]} ${({m:'Mining',s:'Ship Speed',c:'Cargo'})[x.k]} ${oldLevel} → ${x.level}.`;
    }
    if(budgetText&&['slot','unlock'].includes(x.k))$('budget').value=String(Math.max(0,parseCash(budgetText)-x.cost));
    if(budgetText)lastAction+=` Estimated remaining cash: ${compact(parseCash($('budget').value))}.`;
    if(x.k==='slot'){renderProduction();renderLines()}if(x.k==='unlock'){rows(false);recalc(Boolean(combinedSnapshot))}else finishPurchase();
  }
  function confirmResearch(value){
    const next=Number(value);if(next!==Number(telescope.value)+1)return;
    telescope.value=String(next);lastAction=`Recorded Telescope ${next} as researched. The next planet is now visible in the planet list.`;recalc(Boolean(combinedSnapshot));
  }
  function confirmRecipe(type){
    const p=production[type],index=Number(p.recipeOwned),recipe=productionRecipes[type][index],cost=nextRecipePrice(type),budgetText=$('budget').value.trim(),budget=budgetText?parseCash(budgetText):Infinity;
    if(!p.researched||!recipe||!positive(cost)||cost>budget)return;
    p.recipeOwned=index+1;p.recipePrice='';lastAction=`Recorded ${recipe[0]} recipe unlock for ${compact(cost)}. The next recipe price is now shown.`;
    if(budgetText){$('budget').value=String(Math.max(0,budget-cost));lastAction+=` Estimated remaining cash: ${compact(parseCash($('budget').value))}.`}
    renderProduction();renderLines();recalc(Boolean(combinedSnapshot));
  }
  document.querySelector('.galaxy').addEventListener('click',e=>{const button=e.target instanceof Element?e.target.closest('button[data-purchase],button[data-upgrade-group],button[data-upgrade-plan],button[data-research],button[data-batch],button[data-project],button[data-slot],button[data-unlock-recipe]'):null;if(!button)return;if(button.dataset.upgradePlan!==undefined)upgradeWholePlan();else if(button.dataset.upgradeGroup!==undefined)upgradeGroup(Number(button.dataset.upgradeGroup));else if(button.dataset.purchase)confirmPurchase(button.dataset.purchase);else if(button.dataset.research)confirmResearch(button.dataset.research);else if(button.dataset.project){const type=button.dataset.project;if(type==='crafter'&&!production.smelter.researched)return;production[type].recipeOwned=1;production[type].researched=true;production[type].slots=Math.max(1,Number(production[type].slots)||0);if(!production.lines.some(l=>l.type===type))production.lines.push({type,recipe:null,slots:1});lastAction=`Recorded ${type} research and the first slot. Check recipe unlock prices and spare ingredients.`;renderProduction();renderLines();recalc(Boolean(combinedSnapshot))}else if(button.dataset.unlockRecipe)confirmRecipe(button.dataset.unlockRecipe);else if(button.dataset.slot){addOwnedSlot(button.dataset.slot)}else{$('batch').value=button.dataset.batch;recalc()}});
  $('productionGrid').addEventListener('input',e=>{const input=e.target;if(!(input instanceof HTMLElement)||!input.dataset.production)return;const p=production[input.dataset.production],value=input.type==='checkbox'?input.checked:input.value;if(input.dataset.field)p[input.dataset.field]=value;else if(input.dataset.stock)p.stock[input.dataset.stock]=value;else if(input.dataset.supply)p.supply[input.dataset.supply]=value;if(input.dataset.field==='recipeOwned'){p.recipePrice='';renderProduction()}recalc()});
  $('productionGrid').addEventListener('change',e=>{const input=e.target;if(input instanceof HTMLInputElement&&input.type==='checkbox')recalc()});
  $('productionGrid').addEventListener('toggle',e=>{const detail=e.target;if(detail instanceof HTMLDetailsElement&&detail.dataset.settingsType)production[detail.dataset.settingsType].settingsOpen=detail.open},true);
  $('preferredVendor').addEventListener('change',e=>{production.preferredVendor=e.target.checked;renderProduction();recalc()});
  $('productionGrid').addEventListener('input',e=>{const input=e.target;if(!(input instanceof HTMLElement)||input.dataset.line===undefined)return;const line=production.lines[Number(input.dataset.line)];if(!line)return;if(input.dataset.lineField!=='recipe')return;line.recipe=input.value===''?null:Number(input.value);recalc()});
  $('productionGrid').addEventListener('click',e=>{const button=e.target instanceof Element?e.target.closest('button[data-add-line],button[data-remove-line],button[data-add-slot]'):null;if(!button)return;if(button.dataset.addSlot){addOwnedSlot(button.dataset.addSlot);return}if(button.dataset.addLine){addOwnedSlot(button.dataset.addLine);return}if(button.dataset.removeLine!==undefined){const i=Number(button.dataset.removeLine),line=production.lines[i];if(line&&window.confirm('Remove this '+line.type+' slot and its production line?'))removeOwnedSlot(line.type,i)}});
  $('swapSides').addEventListener('click',()=>{layoutSide=layoutSide==='left'?'right':'left';renderLayout();save()});
  document.addEventListener('wheel',e=>{const input=e.target;if(input instanceof HTMLInputElement&&input.type==='number'&&document.activeElement===input)input.blur()},{passive:true});
  $('fillOnes').addEventListener('click',()=>{for(let i=0;i<Number(owned.value);i++){data[i]??={};for(const k of ['m','s','c'])if(data[i][k]===undefined||data[i][k]==='')data[i][k]='1'}rows()});
  $('clearGalaxy').addEventListener('click',()=>{for(const key of Object.keys(data))delete data[key];lastAction='';$('batch').value='1';$('priceMult').value='1';$('unlockMult').value='1';$('budget').value='';telescope.value=String(Math.max(0,Math.ceil((Number(owned.value)-4)/3)));for(const id of ['globalMine','globalSpeed','globalCargo'])$(id).value='1';rows()});
  $('sellGalaxy')?.addEventListener('click',()=>{
    if(!window.confirm('Sell this galaxy and reset planets, telescope, smelters, crafters, recipes and cash? Your number display and global bonuses will stay saved.'))return;
    for(const key of Object.keys(data))delete data[key];
    data[0]={m:'1',s:'1',c:'1'};
    owned.value='1';telescope.value='0';$('budget').value='';
    for(const type of ['smelter','crafter'])Object.assign(production[type],{
      researched:false,slots:0,recipeOwned:0,recipe:0,price:'',recipePrice:'',speed:'1',value:'1',stock:{},supply:{},settingsOpen:false,quickAutoResearch:false
    });
    production.lines=[];production.preferredVendor=false;$('preferredVendor').checked=false;
    lastAction='Galaxy sold. New run started with Balor at level 1.';
    renderProduction();rows();
  });
  owned.addEventListener('change',()=>{const required=Math.max(0,Math.ceil((Number(owned.value)-4)/3));if(Number(telescope.value)<required)telescope.value=String(required);rows()});
  $('steps').addEventListener('change',()=>{setSteps(stepsCount());recalc()});
  $('stepMinus').addEventListener('click',()=>{setSteps(stepsCount()-1);recalc()});
  $('stepPlus').addEventListener('click',()=>{setSteps(stepsCount()+1);recalc()});
  $('combinePlan').addEventListener('change',recalc);
  $('refreshPlan').addEventListener('click',recalc);
  for(const id of fields.filter(x=>x!=='unlocked'&&x!=='batch'&&x!=='steps'))$(id).addEventListener(id==='telescope'?'change':'input',recalc);
  $('numberFormat')?.addEventListener('change',recalc);
  $('exportCode').addEventListener('click',()=>{
    save();const saved=localStorage.getItem('planetGalaxyV2');
    if(!saved){$('transferStatus').textContent='Could not read saved progress in this browser.';return}
    const bytes=new TextEncoder().encode(saved);
    let binary='';for(const byte of bytes)binary+=String.fromCharCode(byte);
    $('shareCode').value='PB1.'+btoa(binary).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    $('transferStatus').textContent='Share code ready. Copy it to your other device.';
  });
  $('copyCode').addEventListener('click',async()=>{
    const code=$('shareCode').value;if(!code){$('transferStatus').textContent='Generate a share code first.';return}
    try{await navigator.clipboard.writeText(code);$('transferStatus').textContent='Share code copied.'}
    catch{$('shareCode').select();$('transferStatus').textContent='Select and copy the code above.'}
  });
  $('importProgress').addEventListener('click',()=>{
    try{
      const code=$('importCode').value.trim();if(!/^PB1\.[A-Za-z0-9_-]+$/.test(code)||code.length>150000)throw Error('Invalid or oversized share code.');
      const body=code.slice(4).replace(/-/g,'+').replace(/_/g,'/');
      const bytes=Uint8Array.from(atob(body),char=>char.charCodeAt(0));
      const parsed=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
      if(!parsed||typeof parsed!=='object'||Array.isArray(parsed)||!parsed.planets||!parsed.production||!Number.isInteger(Number(parsed.unlocked))||Number(parsed.unlocked)<1||Number(parsed.unlocked)>45||!Number.isInteger(Number(parsed.steps))||Number(parsed.steps)<1||Number(parsed.steps)>50)throw Error('Share code has incomplete progress.');
      const valid=(value,depth=0)=>{if(depth>8)return false;if(value===null||typeof value==='boolean')return true;if(typeof value==='number')return Number.isFinite(value);if(typeof value==='string')return value.length<=1000&&!/[<>"'`]/.test(value);if(typeof value!=='object')return false;const entries=Object.entries(value);return entries.length<1000&&entries.every(([key,item])=>/^[A-Za-z0-9_ -]{1,64}$/.test(key)&&valid(item,depth+1))};
      if(!valid(parsed)||!['left','right',undefined].includes(parsed.layoutSide)||!['compact','scientific',undefined].includes(parsed.numberFormat)||!Number.isInteger(Number(parsed.telescope))||Number(parsed.telescope)<0||Number(parsed.telescope)>14||!parsed.production.smelter||!parsed.production.crafter||!Array.isArray(parsed.production.lines)||parsed.production.lines.length>20)throw Error('Share code contains invalid progress.');
      if(!window.confirm('Replace the saved progress on this device with the imported progress?'))return;
      localStorage.setItem('planetGalaxyV2',JSON.stringify(parsed));
      $('transferStatus').textContent='Progress imported. Reloading…';window.location.reload();
    }catch(error){$('transferStatus').textContent=error.message||'Could not import this code.'}
  });
  renderLayout();renderProduction();renderLines();rows();
  window.addEventListener('pageshow',()=>{$('preferredVendor').checked=Boolean(production.preferredVendor);renderProduction();renderLines();recalc()});
})();
