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
  for(const id of fields) if(state[id]!==undefined)$(id).value=state[id];
  if(!state.unlocked)owned.value='8';
  if(state.telescope===undefined)telescope.value=String(Math.max(0,Math.ceil((Number(owned.value)-4)/3)));
  if(!['1','5','10'].includes($('batch').value))$('batch').value='1';
  if(!Number.isInteger(Number($('steps').value))||Number($('steps').value)<1||Number($('steps').value)>10)$('steps').value='3';
  const data=state.planets && typeof state.planets==='object'?state.planets:{};
  const compact=n=>{if(!Number.isFinite(n))return '—';if(n===0)return '0';const abs=Math.abs(n);if(abs<1e-4)return n.toExponential(2);for(const [div,suf] of [[1e27,'Oc'],[1e24,'Sp'],[1e21,'Sx'],[1e18,'Qi'],[1e15,'Q'],[1e12,'T'],[1e9,'B'],[1e6,'M'],[1e3,'K']])if(abs>=div)return (n/div).toFixed(abs/div<10?2:1).replace(/\.0$/,'')+suf;return n.toLocaleString(undefined,{maximumFractionDigits:abs<1?4:2})};
  const num=v=>v===''||v===null||v===undefined?NaN:Number(v);
  const positive=v=>Number.isFinite(v)&&v>0;
  const level=(kind,n)=>{let x=n-1;return kind==='m'?.25+.1*x+.017*x*x:kind==='s'?1+.2*x+x*x/75:Math.round(5+2*x+.1*x*x)};
  const parseCash=s=>{const m=String(s).trim().replaceAll(',','').match(/^(\d+(?:\.\d+)?(?:e[+-]?\d+)?)([kmbtq]?)$/i);if(!m)return NaN;return Number(m[1])*({k:1e3,m:1e6,b:1e9,t:1e12,q:1e15}[m[2].toLowerCase()]||1)};
  const purchaseKey=x=>x.k==='telescope'?`telescope:${x.research}`:x.k==='project'?`project:${x.type}`:x.k==='slot'?`slot:${x.type}:${x.slots}`:x.k==='recipe'?`recipe:${x.type}:${x.index}`:x.k==='unlock'?`${x.i}:unlock:1`:`${x.i}:${x.k}:${x.level}:${x.quantity}`;
  let actionable=new Map(),lastAction='';
  const production=state.production&&typeof state.production==='object'?state.production:{};
  for(const type of ['smelter','crafter']){
    production[type]??={researched:false,slots:0,recipe:0,price:'',speed:'1',value:'1',unlocked:false,supply:{},stock:{}};
    const p=production[type];p.supply??={};p.stock??={};p.recipePrice??='';p.settingsOpen??=false;
    if(p.recipeOwned===undefined)p.recipeOwned=p.unlocked?Math.min(productionRecipes[type].length,Number(p.recipe)+1):0;
    if(p.researched&&Number(p.slots)<1)p.slots=1;
  }
  production.lines??=[];
  production.preferredVendor??=false;$('preferredVendor').checked=Boolean(production.preferredVendor);
  const hasRecipe=(type,index)=>Number(index)<Number(production[type].recipeOwned);
  const slotCostFor=(type,p,preferred)=>p.price?parseCash(p.price):(slotBaseCosts[type][Number(p.slots)+1]||NaN)*(preferred?.5:1);
  const recipeCostFor=(type,p)=>p.recipePrice?parseCash(p.recipePrice):recipeUnlockCosts[type][Number(p.recipeOwned)];
  const nextSlotPrice=type=>slotCostFor(type,production[type],production.preferredVendor);
  const nextRecipePrice=type=>recipeCostFor(type,production[type]);
  let layoutSide=state.layoutSide==='right'?'right':'left';
  function save(){try{localStorage.setItem('planetGalaxyV2',JSON.stringify({...Object.fromEntries(fields.map(id=>[id,$(id).value])),planets:data,production,layoutSide}))}catch{}}
  function renderLayout(){const swapped=layoutSide==='right';document.querySelector('.galaxyLayout').classList.toggle('swapped',swapped);$('swapSides').setAttribute('aria-pressed',String(swapped));$('swapSides').textContent=swapped?'Swap sides · upgrade plan right':'Swap sides · upgrade plan left'}
  function renderLines(){
    for(const type of ['smelter','crafter']){
      $('activeLines_'+type).innerHTML=production.lines.map((line,i)=>line.type===type?`<div class="lineRow"><select aria-label="Running ${type} recipe" data-line="${i}" data-line-field="recipe">${productionRecipes[type].map((r,j)=>`<option value="${j}" ${Number(line.recipe)===j?'selected':''}>${r[0]}</option>`).join('')}</select><input aria-label="Slots running ${line.type} recipe" type="number" inputmode="numeric" min="1" max="10" step="1" data-line="${i}" data-line-field="slots" value="${line.slots}"><button type="button" class="reset" data-remove-line="${i}" aria-label="Remove ${type} line">Remove</button></div>`:'').join('');
    }
  }
  function materialSummary(ores,plan=[]){
    const rates={...ores},available={...ores},demand={},namesUsed=new Set(),issues=[];
    for(const type of ['smelter','crafter']){const assigned=production.lines.filter(line=>line.type===type).reduce((sum,line)=>sum+Number(line.slots||0),0);if(assigned>Number(production[type].slots))issues.push(`${type}: ${assigned} assigned, ${production[type].slots} owned`)}
    for(const line of [...production.lines].sort((a,b)=>(a.type==='smelter'?0:1)-(b.type==='smelter'?0:1))){
      const recipe=productionRecipes[line.type]?.[Number(line.recipe)],slots=Number(line.slots),speed=num(production[line.type].speed);
      if(!recipe||!Number.isInteger(slots)||slots<1||!positive(speed)||!production[line.type].researched||!hasRecipe(line.type,line.recipe)||issues.some(message=>message.startsWith(line.type+':')))continue;
      const cycles=Math.min(slots*speed/recipe[2],...Object.entries(recipe[3]).map(([name,[amount]])=>(available[name]||0)/amount));
      rates[recipe[0]]=(rates[recipe[0]]||0)+cycles;available[recipe[0]]=(available[recipe[0]]||0)+cycles;
      for(const [name,[amount]] of Object.entries(recipe[3])){demand[name]=(demand[name]||0)+cycles*amount;available[name]=Math.max(0,(available[name]||0)-cycles*amount);namesUsed.add(name)}
    }
    for(const type of ['smelter','crafter']){
      if(!production[type].researched)for(const [name] of productionRequirements[type])namesUsed.add(name);
      if(hasRecipe(type,production[type].recipe)){const recipe=productionRecipes[type][Number(production[type].recipe)];if(recipe)for(const name of Object.keys(recipe[3]))namesUsed.add(name)}
    }
    const byProduct=new Map(Object.values(productionRecipes).flat().map(recipe=>[recipe[0],recipe]));
    function reserveIngredients(name,seen=new Set()){if(seen.has(name))return;seen.add(name);const recipe=byProduct.get(name);if(!recipe)return;for(const ingredient of Object.keys(recipe[3])){namesUsed.add(ingredient);reserveIngredients(ingredient,seen)}}
    for(const name of [...namesUsed])reserveIngredients(name);
    const locks=new Map();
    for(const [i,x] of plan.entries()){
      if(x.k==='telescope'){const seen=new Set();function markResearch(name){if(seen.has(name))return;seen.add(name);if(!locks.has(name))locks.set(name,[]);locks.get(name).push(i+1);namesUsed.add(name);const r=byProduct.get(name);if(r)Object.keys(r[3]).forEach(markResearch)}x.requirements.forEach(([name])=>markResearch(name));continue;}
      if(x.k!=='recipe'&&x.k!=='slot'&&x.k!=='project')continue;
      const recipe=productionRecipes[x.type]?.find(r=>r[0]===x.name);if(!recipe)continue;
      const seen=new Set();function mark(name){if(seen.has(name))return;seen.add(name);if(!locks.has(name))locks.set(name,[]);locks.get(name).push(i+1);namesUsed.add(name);const r=byProduct.get(name);if(r)Object.keys(r[3]).forEach(mark)}
      Object.keys(recipe[3]).forEach(mark);
    }
    const entries=Object.entries(rates).filter(([,rate])=>positive(rate)).sort((a,b)=>b[1]-a[1]);
    $('materialSummary').innerHTML=(issues.length?`<p class="note">Check active slots: ${issues.join(' · ')}. Those lines are excluded until their totals match the slots owned.</p>`:'')+(entries.length?entries.map(([name,rate])=>{
      const reserved=namesUsed.has(name),used=demand[name]||0,excess=Math.max(0,rate-used),sell=!reserved;
      const advice=sell?'Auto-sell 100%':used>0&&excess>0?`Keep for recipes · up to ${compact(excess)}/s surplus`:'Keep for recipes or research';
      const steps=locks.get(name)||[];
      return `<div class="materialItem ${sell?'sell':steps.length?'locked':''}">${steps.length?`<span class="materialLock" title="Reserved for purchase steps ${steps.join(', ')}">🔒 ${steps.join(',')}</span>`:''}<b>${name}</b><small>~${compact(rate)}/s producing</small><small>${advice}</small></div>`
    }).join(''):'<p class="tiny">Enter planet levels or add an active production line to see materials here.</p>');
  }
  function addOwnedSlot(type){
    const p=production[type];
    if(Number(p.slots)>=10)return;
    if(type==='crafter'&&!production.smelter.researched){production.smelter.researched=true;production.smelter.slots=Math.max(1,Number(production.smelter.slots)||0);}
    p.researched=true;p.slots=Math.max(0,Number(p.slots)||0)+1;p.price='';
    renderProduction();recalc();
  }
  $('quickSmelter').addEventListener('click',()=>addOwnedSlot('smelter'));
  $('quickCrafter').addEventListener('click',()=>addOwnedSlot('crafter'));
  function renderProduction(){
    $('productionGrid').innerHTML=['smelter','crafter'].map(type=>{
      const p=production[type],label=type==='smelter'?'Smelter':'Crafter',recipe=productionRecipes[type][Number(p.recipe)]||productionRecipes[type][0],requirements=productionRequirements[type];
      const stock=requirements.map(([name,amount])=>`<label class="field"><span>${name} on hand · need ${amount.toLocaleString()}</span><input type="text" inputmode="decimal" data-production="${type}" data-stock="${name}" value="${p.stock?.[name]??''}" placeholder="Optional"></label>`).join('');
      const inputs=Object.entries(recipe[3]).map(([name,[amount]])=>`<label class="field"><span>Spare ${name} / sec · ${amount.toLocaleString()} per ${recipe[0]}</span><input type="text" inputmode="decimal" data-production="${type}" data-supply="${name}" value="${p.supply?.[name]??''}" placeholder="After other slots"></label>`).join('');
      const nextIndex=Number(p.recipeOwned),next=productionRecipes[type][nextIndex],slotCost=nextSlotPrice(type);
      const nextRecipe=next?`<div class="quickActions"><span>Next recipe: <strong>${next[0]}</strong> · <b id="recipeCost_${type}">${compact(nextRecipePrice(type))}</b></span><button type="button" class="upgradeAction" data-unlock-recipe="${type}">Record unlock</button></div><small id="recipePriceInfo_${type}" class="tiny"></small>`:'<p class="tiny">All recipes in this calculator are unlocked.</p>';
      return `<div class="productionCard"><h3>${label}</h3><p class="tiny">${p.researched?`${p.slots} slot${Number(p.slots)===1?'':'s'} owned`:`Research needs ${requirements.map(([name,amount])=>`${amount.toLocaleString()} ${name}`).join(' + ')}`}</p>${p.researched?'':`<button type="button" class="upgradeAction" data-project="${type}">Mark research done</button>`}<details class="recipeUnlocks"><summary>Unlock recipes · ${nextIndex} owned</summary>${nextRecipe}</details><label class="field"><span>Recipe to sell with a new slot</span><select data-production="${type}" data-field="recipe">${productionRecipes[type].map((r,i)=>`<option value="${i}" ${Number(p.recipe)===i?'selected':''}>${r[0]}</option>`).join('')}</select></label><p class="tiny" id="slotPriceInfo_${type}"></p><div class="productionStatus" id="productionStatus_${type}"></div><div class="quickActions"><button type="button" class="upgradeAction" id="buySlot_${type}" data-slot="${type}" disabled>Record slot purchase</button><button type="button" class="upgradeAction" data-add-slot="${type}" ${Number(p.slots)>=10?'disabled':''}>+ Add owned slot</button></div><details class="productionSettings" data-settings-type="${type}" ${p.settingsOpen?'open':''}><summary>Settings and price overrides</summary>${p.researched?'':`<div class="ingredients">${stock}</div>`}<label class="field"><span>Slots owned</span><input type="number" inputmode="numeric" min="0" max="10" step="1" data-production="${type}" data-field="slots" value="${p.slots??0}"></label><label class="field"><span>Next slot price override</span><input type="text" inputmode="decimal" data-production="${type}" data-field="price" value="${p.price??''}" placeholder="${positive(slotCost)?`Suggested: ${compact(slotCost)}`:'Read from game'}"></label><label class="field"><span>Highest recipe unlocked</span><select data-production="${type}" data-field="recipeOwned"><option value="0" ${nextIndex===0?'selected':''}>None</option>${productionRecipes[type].map((r,i)=>`<option value="${i+1}" ${nextIndex===i+1?'selected':''}>${r[0]}</option>`).join('')}</select></label>${next?`<label class="field"><span>Next recipe price override</span><input type="text" inputmode="decimal" data-production="${type}" data-field="recipePrice" value="${p.recipePrice}" placeholder="Reference: ${compact(recipeUnlockCosts[type][nextIndex])}"></label>`:''}<div class="fields" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-top:12px"><label class="field"><span>Production speed ×</span><input type="number" min="0.001" step="any" data-production="${type}" data-field="speed" value="${p.speed??1}"></label><label class="field"><span>Output sale value ×</span><input type="number" min="0.001" step="any" data-production="${type}" data-field="value" value="${p.value??1}"></label></div><div class="ingredients">${inputs}</div></details><div class="cardLines"><div class="lineHeader"><strong>Running recipes</strong><button type="button" class="reset" data-add-line="${type}">+ Add ${type==='smelter'?'smelting':'crafting'} line</button></div><div id="activeLines_${type}"></div></div></div>`;
    }).join('');
    renderLines();
  }
  const freeSlots=(type,p,model)=>{const assigned=model.lines.filter(line=>line.type===type).reduce((sum,line)=>sum+Number(line.slots||0),0);return Math.max(0,Number(p.slots)-assigned)};
  function estimateOutput(type,p,index){
    const recipe=productionRecipes[type][index];if(!recipe)return null;
    const [name,sale,seconds,ingredients]=recipe,speed=num(p.speed),value=num(p.value);
    const inputs=Object.entries(ingredients).map(([item,[amount,inputValue]])=>({amount,inputValue,rate:parseCash(p.supply?.[item]||'')}));
    if(!positive(speed)||!positive(value)||inputs.some(x=>!positive(x.rate)))return null;
    const margin=sale*value-inputs.reduce((sum,x)=>sum+x.amount*x.inputValue,0);
    if(!positive(margin))return null;
    const cycles=Math.min(speed/seconds,...inputs.map(x=>x.rate/x.amount));
    return positive(cycles)?{name,cycles,valueGain:cycles*margin}:null;
  }
  function recipeCandidate(type,model,budget){
    const p=model[type],index=Number(p.recipeOwned),recipe=productionRecipes[type][index];
    if(!p.researched||!recipe)return null;
    const output=estimateOutput(type,p,index),cost=recipeCostFor(type,p),needsSlot=freeSlots(type,p,model)===0;
    const slotPrice=needsSlot?slotCostFor(type,p,model.preferredVendor):0,pathCost=cost+slotPrice;
    if(!output||!positive(cost)||!positive(pathCost))return null;
    return {k:'recipe',type,index,cost,pathCost,needsSlot,gain:output.cycles,valueGain:output.valueGain,score:output.valueGain/pathCost,affordable:pathCost<=budget,name:output.name};
  }
  function productionCandidate(type,budget){
    const p=production[type],recipe=productionRecipes[type][Number(p.recipe)];if(!recipe)return null;
    const [name,sale,seconds,ingredients]=recipe,price=nextSlotPrice(type),speed=num(p.speed),value=num(p.value),slots=Number(p.slots);
    const stock=productionRequirements[type].map(([item,need])=>({item,need,have:parseCash(p.stock?.[item]||'')}));
    const ready=stock.every(x=>Number.isFinite(x.have)&&x.have>=x.need);
    let status='';if(!p.researched)status=`Research ${type} first. ${ready?'Materials entered cover this project.':'Enter your stock to check the project materials.'}${type==='crafter'&&!production.smelter.researched?' Smelter research is required first.':''}`;
    else if(!hasRecipe(type,p.recipe))status=`Unlock ${name} first. Recipes must be purchased in order; the next one is shown above.`;
    else if(!Number.isInteger(slots)||slots<1||slots>=10)status='Enter 1–9 slots already owned.';
    else if(freeSlots(type,p,production)>0)status='An existing slot is free. Assign it to a production line before buying another.';
    else if(!positive(price))status='Enter the next slot price from the game; this slot has no confirmed estimate.';
    else if(!positive(speed)||!positive(value))status='Speed and output sale value multipliers must be above zero.';
    const supplies=Object.entries(ingredients).map(([item,[amount,inputValue]])=>({item,amount,inputValue,rate:parseCash(p.supply?.[item]||'')}));
    if(!status&&supplies.some(x=>!Number.isFinite(x.rate)))status='Open Settings and price overrides to enter spare ingredients after existing production.';
    const margin=sale*value-supplies.reduce((sum,x)=>sum+x.amount*x.inputValue,0);
    if(!status&&margin<=0)status='Selling these ingredients directly is worth at least as much as this output at the entered value.';
    if(!status&&supplies.some(x=>x.rate<=0))status='No spare ingredients are available for another active slot.';
    const cycles=!status?Math.min(speed/seconds,...supplies.map(x=>x.rate/x.amount)):0;
    if(!status&&cycles<=0)status='This slot cannot run with the entered spare ingredients.';
    if(!status)status=`${name}: ${compact(cycles)} made/s · +${compact(cycles*margin)} net base value/s after ingredient sale value. ${price<=budget?'Within cash budget.':'Above cash budget.'}`;
    $('productionStatus_'+type).textContent=status;
    $('buySlot_'+type).disabled=!p.researched||!hasRecipe(type,p.recipe)||!positive(price)||!positive(cycles)||margin<=0||price>budget;
    if(!cycles||price>budget)return null;
    const valueGain=cycles*margin;
    return {k:'slot',type,slots,cost:price,valueGain,gain:cycles,score:valueGain/price,affordable:true,name};
  }
  function projectCandidate(type,model,budget){
    const p=model[type]; if(p.researched||(type==='crafter'&&!model.smelter.researched))return null;
    if(!productionRequirements[type].every(([item,need])=>parseCash(p.stock?.[item]||'')>=need))return null;
    const output=estimateOutput(type,p,0),cost=Number(p.recipeOwned)>0?0:recipeCostFor(type,p);
    if(!output||!Number.isFinite(cost)||cost>budget)return null;
    return {k:'project',type,name:output.name,cost:0,pathCost:cost,valueGain:output.valueGain,gain:output.cycles,score:output.valueGain/Math.max(1,cost),affordable:true};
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
    const names=x.k==='telescope'?x.requirements.map(r=>r[0]):x.k==='project'?productionRequirements[x.type].map(r=>r[0]):x.k==='recipe'||x.k==='slot'?Object.keys(productionRecipes[x.type][x.k==='recipe'?x.index:Number(prod[x.type].recipe)][3]):[];
    return names.every(name=>materialAvailable(name,count,prod));
  }
  function forecastChoices(model){
    const picks=[],{planets,production:prod,count,budget,batch,mul,unlockMul,global,tel}=model;
    for(const type of ['smelter','crafter']){
      const project=projectCandidate(type,prod,budget);if(project)picks.push(project);const p=prod[type],recipe=recipeCandidate(type,prod,budget);if(recipe)picks.push(recipe);
      if(!p.researched||Number(p.slots)<1||Number(p.slots)>=10||Number(p.recipe)>=Number(p.recipeOwned)||freeSlots(type,p,prod)>0)continue;
      const output=estimateOutput(type,p,Number(p.recipe)),cost=slotCostFor(type,p,prod.preferredVendor);
      if(output&&positive(cost))picks.push({k:'slot',type,slots:Number(p.slots),cost,gain:output.cycles,valueGain:output.valueGain,score:output.valueGain/cost,affordable:cost<=budget,name:output.name});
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
    else if(x.k==='project'){const p=model.production[x.type];p.researched=true;p.slots=Math.max(1,Number(p.slots));p.recipe=0;}
    else if(x.k==='recipe'){const p=model.production[x.type];p.recipeOwned=x.index+1;p.recipe=x.index;p.recipePrice='';if(!x.needsSlot)model.production.lines.push({type:x.type,recipe:x.index,slots:1})}
    else if(x.k==='slot'){const p=model.production[x.type];p.slots=Number(p.slots)+1;p.price='';model.production.lines.push({type:x.type,recipe:Number(p.recipe),slots:1});for(const [name,[amount]] of Object.entries(productionRecipes[x.type][Number(p.recipe)][3]))p.supply[name]=String(Math.max(0,parseCash(p.supply[name]||'0')-amount*x.gain))}
    else if(x.k==='unlock'){model.planets[x.i]={m:'1',s:'1',c:'1'};model.count++}
    else{const p=model.planets[x.i],old=num(p[x.k]),key='actual'+x.k.toUpperCase(),displayed=num(p[key]);if(positive(displayed))p[key]=String(displayed*level(x.k,x.level)/level(x.k,old));p[x.k]=String(x.level)}
  }
  function rows(){
    const count=Number(owned.value);
    $('planetRows').innerHTML=names.slice(0,count).map((name,i)=>{const v=data[i]||{};const field=(key,label)=>`<label class="field"><span>${label}</span><input data-planet="${i}" data-key="${key}" type="number" inputmode="decimal" min="${'msc'.includes(key)?1:0.000001}" step="any" value="${v[key]??''}" placeholder="${'msc'.includes(key)?'Level':'Optional'}"></label>`;
      return `<article class="planetRow"><div class="planetHead"><div class="planetLabel"><img class="planetThumb" src="${(i+1)<=5?"./assets/"+(i+1)+".png":"./assets/planet-placeholder.svg"}" alt="" loading="lazy"><strong>${i+1} · ${name}</strong></div><small id="gain_${i}">Enter levels</small></div><div class="levelInputs">${field('m','Mining level')}${field('s','Speed level')}${field('c','Cargo level')}</div><div id="state_${i}" class="rowStatus"></div><details><summary>Displayed stats / bonuses</summary><div class="overrides">${field('actualM','Mine / sec')}${field('actualS','Ship speed')}${field('actualC','Cargo')}</div><div class="extraOverrides">${field('value','Ore value ×')}${field('distance','Distance estimate')}</div></details></article>`}).join('');
    save();recalc();
  }
  function recalc(){
    $('quickSmelter').textContent=`+ Add smelter (${production.smelter.researched?production.smelter.slots:0} owned)`; $('quickCrafter').textContent=`+ Add crafter (${production.crafter.researched?production.crafter.slots:0} owned)`;
    $('quickSmelter').disabled=Number(production.smelter.slots)>=10; $('quickCrafter').disabled=Number(production.crafter.slots)>=10;
    $('productionCounts').textContent=['smelter','crafter'].map(t=>`${production[t].researched?production[t].slots:0} ${t}${Number(production[t].slots)===1?'':'s'}`).join(' · ');
    $('bestHeading').textContent=`Best ${$('steps').value} purchases`;
    actionable=new Map();$('actionNotice').textContent=lastAction;
    const batch=Number($('batch').value);document.querySelectorAll('[data-batch]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.batch)===batch)));
    save();const count=Number(owned.value),tel=num(telescope.value),mul=num($('priceMult').value),unlockMul=num($('unlockMult').value),global={m:num($('globalMine').value),s:num($('globalSpeed').value),c:num($('globalCargo').value)};
    const budgetText=$('budget').value.trim(),budget=budgetText?parseCash(budgetText):Infinity;
    if(!positive(mul)||!positive(unlockMul)||Object.values(global).some(x=>!positive(x))||(budgetText&&(!Number.isFinite(budget)||budget<0))){$('expansion').innerHTML='';$('galaxyResults').innerHTML='<p class="note">Check the price multipliers, global bonuses, and available cash.</p>';return}
    for(const type of ['smelter','crafter']){
      const slotCost=nextSlotPrice(type),recipeCost=nextRecipePrice(type),p=production[type];
      $('slotPriceInfo_'+type).textContent=positive(slotCost)?`Using ${compact(slotCost)} for slot ${Number(p.slots)+1}${p.price?' (your override)':' (community estimate)'}.`:'No known price for this slot; enter its in-game price.';
      const button=document.querySelector(`[data-unlock-recipe="${type}"]`);
      if(button){button.disabled=!p.researched||!positive(recipeCost)||recipeCost>budget;$('recipeCost_'+type).textContent=compact(recipeCost);$('recipePriceInfo_'+type).textContent=`${p.recipePrice?'Using your price. ':''}${Number.isFinite(budget)&&recipeCost>budget?'Above available cash.':''}`}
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
    const picks=[];for(const type of ['smelter','crafter']){const project=projectCandidate(type,production,budget);if(project)picks.push(project);const slot=productionCandidate(type,budget),recipe=recipeCandidate(type,production,budget);if(slot)picks.push(slot);if(recipe)picks.push(recipe)}let completed=0,ores={};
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
    materialSummary(ores);
    if(nextIndex<names.length&&nextIndex+1<=visible){
      const i=nextIndex,cost=unlock[i]*unlockMul,stats={m:.25*global.m,s:global.s,c:5*global.c};
      const transport=stats.s*stats.c*1000/(7.2*distance[i]),gain=Math.min(stats.m,transport),valueGain=gain*oreValue[i];
      if(positive(cost)&&positive(gain))picks.push({i,k:'unlock',level:1,cost,gain,valueGain,score:valueGain/cost,affordable:cost<=budget,balanced:transport>=stats.m});
    }
    const research=telescopeCandidate(count,tel,budget,unlockMul,global);if(research)picks.push(research);
    picks.sort((a,b)=>b.score-a.score||b.valueGain-a.valueGain);
    const affordable=picks.filter(x=>x.affordable&&requirementsReady(x,count,production));
    affordable.forEach(x=>actionable.set(purchaseKey(x),x));
    const header=`<p class="tiny">${completed} of ${count} owned planets ready · ${affordable.length} affordable choices</p>`;
    if(!completed&&picks.length===0){$('galaxyResults').innerHTML=header+'<div class="note">Enter the three current levels on your planets to compare upgrades. Telescope research is shown above when the next group is hidden.</div>';return}
    if(!affordable.length){$('galaxyResults').innerHTML=header+`<div class="note">${budgetText?'No income path fits that budget.':'No single purchase increases delivered value now. Check planet levels or production inputs.'}</div>`;return}
    const model={planets:JSON.parse(JSON.stringify(data)),production:JSON.parse(JSON.stringify(production)),count,budget,batch,mul,unlockMul,global,tel};
    const plan=[];let pendingSlot=null,pendingPlanet=false;
    for(let j=0;j<Number($('steps').value);j++){
      const options=j===0?affordable:forecastChoices(model);
      const x=(pendingPlanet?options.find(choice=>choice.k==='unlock'):pendingSlot?options.find(choice=>choice.k==='slot'&&choice.type===pendingSlot):null)||options[0];
      if(!x)break;plan.push(x);pendingPlanet=x.k==='telescope';pendingSlot=x.k==='recipe'&&x.needsSlot?x.type:null;applyForecast(x,model);
    }
    materialSummary(ores,plan);
    const labels={m:'Mining',s:'Ship speed',c:'Cargo'};
    $('galaxyResults').innerHTML=header+plan.map((x,j)=>{
      const direct=affordable.find(a=>purchaseKey(a)===purchaseKey(x));
      const productionPick=x.k==='slot'||x.k==='recipe'||x.k==='project';
      const title=x.k==='telescope'?`Research Telescope ${x.research}`:x.k==='project'?`Research ${x.type} (first slot)`:x.k==='recipe'?`Unlock ${x.name} recipe`:x.k==='slot'?`Buy ${x.type} slot for ${x.name}`:x.k==='unlock'?`Unlock ${x.i+1} · ${names[x.i]}`:`${x.i+1} · ${names[x.i]} — ${labels[x.k]} ${x.from} → ${x.level}`;
      const price=x.k==='telescope'?`${telescopeMaterials[x.research]} · then planet ${compact(x.pathCost)}${x.unknown?' · partial material valuation':''}`:x.k==='project'?`Research materials · recipe path ${compact(x.pathCost)}`:x.k==='recipe'?`Recipe ${compact(x.cost)}${x.needsSlot?` · then slot ${compact(x.pathCost-x.cost)}`:''}`:`Price ${compact(x.cost)}`;
      return `<div class="pick ${j===0?'best':'futureStep'}"><div class="rankItem">${productionPick?'<span class="planetThumb" style="display:grid;place-items:center;font-size:24px" aria-hidden="true">⚙</span>':`<img class="planetThumb" src="${(x.i+1)<=5?"./assets/"+(x.i+1)+".png":"./assets/planet-placeholder.svg"}" alt="" loading="lazy">`}<div class="rankBody"><strong>${j+1}. ${title}</strong><small>${price} · +${compact(x.valueGain)} ${productionPick?'net ':''}base value/s${x.k==='telescope'?' after buying planet (stock not checked)':x.k==='recipe'?' once producing':''}</small><div class="badges"><span>${compact(x.score)} value/s per $${x.k==='recipe'&&x.needsSlot?' for both purchases':''}</span>${x.k==='unlock'?'<span>New planet</span>':''}${x.k==='recipe'?'<span>Recipe path</span>':''}${x.k==='slot'?'<span>Production slot</span>':''}</div></div></div>${`<div class="rankActions"><span class="tiny">${x.k==='telescope'?'Verify research materials in game':x.k==='project'?'Research project':x.k==='recipe'&&x.needsSlot?'First buy the recipe; the slot follows':x.k==='unlock'?'One planet':x.k==='slot'?'One slot':`×${x.quantity} levels`}</span><button type="button" class="upgradeAction" data-purchase="${purchaseKey(x)}" ${direct?'':'disabled title="Requires earlier purchases or more cash"'}>${x.k==='telescope'||x.k==='project'?'Mark researched':x.k==='recipe'?'Record recipe unlock':x.k==='slot'?'Record slot purchase':x.k==='unlock'?'Mark unlocked':`Upgrade ×${x.quantity}`}</button>${direct?'':'<small>Requires earlier purchases</small>'}</div>`}</div>`
    }).join('')+(plan.length<Number($('steps').value)?'<p class="tiny">Further steps need more cash, research, planet levels, or production details.</p>':'');
  }
  $('planetRows').addEventListener('input',e=>{const input=e.target;if(!input.matches('[data-planet][data-key]'))return;const i=Number(input.dataset.planet),key=input.dataset.key;data[i]??={};data[i][key]=input.value;recalc()});
  function confirmPurchase(key){
    const x=actionable.get(key);if(!x)return;
    if(x.k==='telescope'){confirmResearch(x.research);return;}
    if(x.k==='project'){const p=production[x.type];p.researched=true;p.slots=Math.max(1,Number(p.slots));p.recipe=0;renderProduction();recalc();return}
    if(x.k==='recipe'){confirmRecipe(x.type);return}
    const budgetText=$('budget').value.trim();
    if(x.k==='slot'){
      const p=production[x.type];if(Number(p.slots)!==x.slots)return;p.slots=x.slots+1;p.price='';lastAction=`Recorded ${x.type} slot ${p.slots}. Check the next slot price and update spare ingredient supply before comparing again.`;
    }else if(x.k==='unlock'){
      if(Number(owned.value)!==x.i||x.i+1>4+Number(telescope.value)*3)return;
      data[x.i]={m:'1',s:'1',c:'1'};owned.value=String(x.i+1);
      lastAction=`Recorded ${names[x.i]} as unlocked at level 1. The next purchase is recalculated.`;
    }else{
      const planet=data[x.i],oldLevel=num(planet?.[x.k]);if(oldLevel+x.quantity!==x.level)return;
      const overrideKey='actual'+x.k.toUpperCase(),displayed=num(planet[overrideKey]);
      if(positive(displayed))planet[overrideKey]=String(Number((displayed*level(x.k,x.level)/level(x.k,oldLevel)).toPrecision(10)));
      planet[x.k]=String(x.level);
      lastAction=`Recorded ${names[x.i]} ${({m:'Mining',s:'Ship Speed',c:'Cargo'})[x.k]} ${oldLevel} → ${x.level}. The next purchase is recalculated.`;
    }
    if(budgetText){const remaining=Math.max(0,parseCash(budgetText)-x.cost);$('budget').value=String(remaining);lastAction+=` Estimated remaining cash: ${compact(remaining)}.`}
    if(x.k==='slot'){renderProduction();renderLines()}rows();
  }
  function confirmResearch(value){
    const next=Number(value);if(next!==Number(telescope.value)+1)return;
    telescope.value=String(next);lastAction=`Recorded Telescope ${next} as researched. The next planet is now visible in the planner.`;recalc();
  }
  function confirmRecipe(type){
    const p=production[type],index=Number(p.recipeOwned),recipe=productionRecipes[type][index],cost=nextRecipePrice(type),budgetText=$('budget').value.trim(),budget=budgetText?parseCash(budgetText):Infinity;
    if(!p.researched||!recipe||!positive(cost)||cost>budget)return;
    p.recipeOwned=index+1;p.recipe=index;p.recipePrice='';lastAction=`Recorded ${recipe[0]} recipe unlock for ${compact(cost)}. The next recipe price is now shown.`;
    if(budgetText){$('budget').value=String(Math.max(0,budget-cost));lastAction+=` Estimated remaining cash: ${compact(parseCash($('budget').value))}.`}
    renderProduction();renderLines();recalc();
  }
  document.querySelector('.galaxy').addEventListener('click',e=>{const button=e.target instanceof Element?e.target.closest('button[data-purchase],button[data-research],button[data-batch],button[data-project],button[data-slot],button[data-unlock-recipe]'):null;if(!button)return;if(button.dataset.purchase)confirmPurchase(button.dataset.purchase);else if(button.dataset.research)confirmResearch(button.dataset.research);else if(button.dataset.project){const type=button.dataset.project;if(type==='crafter'&&!production.smelter.researched)return;production[type].researched=true;production[type].slots=Math.max(1,Number(production[type].slots)||0);lastAction=`Recorded ${type} research and the first slot. Check recipe unlock prices and spare ingredients.`;renderProduction();recalc()}else if(button.dataset.unlockRecipe)confirmRecipe(button.dataset.unlockRecipe);else if(button.dataset.slot){const type=button.dataset.slot;confirmPurchase(`slot:${type}:${production[type].slots}`)}else{$('batch').value=button.dataset.batch;recalc()}});
  $('productionGrid').addEventListener('input',e=>{const input=e.target;if(!(input instanceof HTMLElement)||!input.dataset.production)return;const p=production[input.dataset.production],value=input.type==='checkbox'?input.checked:input.value;if(input.dataset.field)p[input.dataset.field]=value;else if(input.dataset.stock)p.stock[input.dataset.stock]=value;else if(input.dataset.supply)p.supply[input.dataset.supply]=value;if(input.dataset.field==='recipe'||input.dataset.field==='recipeOwned'){if(input.dataset.field==='recipeOwned')p.recipePrice='';renderProduction();renderLines()}recalc()});
  $('productionGrid').addEventListener('change',e=>{const input=e.target;if(input instanceof HTMLInputElement&&input.type==='checkbox')recalc()});
  $('productionGrid').addEventListener('toggle',e=>{const detail=e.target;if(detail instanceof HTMLDetailsElement&&detail.dataset.settingsType)production[detail.dataset.settingsType].settingsOpen=detail.open},true);
  $('preferredVendor').addEventListener('change',e=>{production.preferredVendor=e.target.checked;renderProduction();recalc()});
  $('productionGrid').addEventListener('input',e=>{const input=e.target;if(!(input instanceof HTMLElement)||input.dataset.line===undefined)return;const line=production.lines[Number(input.dataset.line)];if(!line)return;line[input.dataset.lineField]=input.value;recalc()});
  $('productionGrid').addEventListener('click',e=>{const button=e.target instanceof Element?e.target.closest('button[data-add-line],button[data-remove-line],button[data-add-slot]'):null;if(!button)return;if(button.dataset.addSlot){addOwnedSlot(button.dataset.addSlot);return}if(button.dataset.addLine)production.lines.push({type:button.dataset.addLine,recipe:0,slots:1});else production.lines.splice(Number(button.dataset.removeLine),1);renderLines();recalc()});
  $('swapSides').addEventListener('click',()=>{layoutSide=layoutSide==='left'?'right':'left';renderLayout();save()});
  document.addEventListener('wheel',e=>{const input=e.target;if(input instanceof HTMLInputElement&&input.type==='number'&&document.activeElement===input)input.blur()},{passive:true});
  $('fillOnes').addEventListener('click',()=>{for(let i=0;i<Number(owned.value);i++){data[i]??={};for(const k of ['m','s','c'])if(data[i][k]===undefined||data[i][k]==='')data[i][k]='1'}rows()});
  $('clearGalaxy').addEventListener('click',()=>{for(const key of Object.keys(data))delete data[key];lastAction='';$('batch').value='1';$('priceMult').value='1';$('unlockMult').value='1';$('budget').value='';telescope.value=String(Math.max(0,Math.ceil((Number(owned.value)-4)/3)));for(const id of ['globalMine','globalSpeed','globalCargo'])$(id).value='1';rows()});
  owned.addEventListener('change',()=>{const required=Math.max(0,Math.ceil((Number(owned.value)-4)/3));if(Number(telescope.value)<required)telescope.value=String(required);rows()});
  for(const id of fields.filter(x=>x!=='unlocked'&&x!=='batch'))$(id).addEventListener(id==='telescope'?'change':'input',recalc);
  renderLayout();renderProduction();renderLines();rows();
  window.addEventListener('pageshow',()=>{$('preferredVendor').checked=Boolean(production.preferredVendor);renderProduction();renderLines();recalc()});
})();
