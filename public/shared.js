export const VERSION = '3.1.0';
export const PLACEHOLDER = '{search_keyword}';
export const MAX_PROVIDERS = 64;
const STORE_KEY = 'horniboy:v3';
export const DEFAULT_SITES = Object.freeze([
  {name:'Hornbach DE', template:'https://www.hornbach.de/s/{search_keyword}?f.dsall=im+Markt+vorrätig&isInitialRequest=false'},
  {name:'Bauhaus DE', template:'https://www.bauhaus.info/suche/produkte?text={search_keyword}'},
  {name:'Sonderpreis Baumarkt', template:'https://www.sonderpreis-baumarkt.de/search?q={search_keyword}&search-button=&lang=de_DE'},
  {name:'OBI AT', template:'https://www.obi.at/search/{search_keyword}/'},
  {name:'OBI DE', template:'https://www.obi.de/search/{search_keyword}/'},
]);
export const DEFAULT_GROUPS = Object.freeze([{"id":"g1","name":"Baumarkt AT","active":true},{"id":"g2","name":"Baumarkt DE","active":true},{"id":"g3","name":"3D Druck","active":true},{"id":"g4","name":"Online Marktplätze","active":true},{"id":"g5","name":"Elektronik","active":true},{"id":"g6","name":"Werkzeug","active":true}]);
const LEGACY_PRESETS = [{"name":"OBI AT","template":"https://www.obi.at/search/{search_keyword}?_availability=store","groupId":"g1","enabled":false},{"name":"Bauhaus AT","template":"https://www.bauhaus.at/search?q={search_keyword}","groupId":"g1","enabled":false},{"name":"Lagerhaus","template":"https://www.lagerhaus.at/marktplatz/suche?q={search_keyword}","groupId":"g1","enabled":false},{"name":"Hornbach DE","template":"https://www.hornbach.de/s/{search_keyword}?f.dsall=im+Markt+vorrätig&isInitialRequest=false","groupId":"g2","enabled":false},{"name":"Bauhaus DE","template":"https://www.bauhaus.info/search?availability=561&page=1&q={search_keyword}","groupId":"g2","enabled":false},{"name":"OBI DE","template":"https://www.obi.de/search/{search_keyword}?_availability=store","groupId":"g2","enabled":false},{"name":"toom","template":"https://toom.de/suche?q={search_keyword}","groupId":"g2","enabled":false},{"name":"Hellweg","template":"https://www.hellweg.de/search?s={search_keyword}","groupId":"g2","enabled":false},{"name":"hagebau","template":"https://www.hagebau.de/search/?q={search_keyword}","groupId":"g2","enabled":false},{"name":"Sonderpreis","template":"https://www.sonderpreis-baumarkt.de/search?q={search_keyword}&search-button=&lang=de_DE","groupId":"g2","enabled":false},{"name":"3DJake","template":"https://www.3djake.de/search?q={search_keyword}","groupId":"g3","enabled":false},{"name":"Filamentwelt","template":"https://www.filamentwelt.de/search?s={search_keyword}","groupId":"g3","enabled":false},{"name":"Prusa","template":"https://www.prusa3d.com/search/?q={search_keyword}","groupId":"g3","enabled":false},{"name":"Anycubic","template":"https://store.anycubic.com/search?q={search_keyword}","groupId":"g3","enabled":false},{"name":"Printables","template":"https://www.printables.com/search?q={search_keyword}","groupId":"g3","enabled":false},{"name":"Thingiverse","template":"https://www.thingiverse.com/search?q={search_keyword}&type=things","groupId":"g3","enabled":false},{"name":"MakerWorld","template":"https://makerworld.com/en/search?q={search_keyword}","groupId":"g3","enabled":false},{"name":"Cults3D","template":"https://cults3d.com/de/suche?q={search_keyword}","groupId":"g3","enabled":false},{"name":"MyMiniFactory","template":"https://www.myminifactory.com/search/?q={search_keyword}","groupId":"g3","enabled":false},{"name":"Amazon DE","template":"https://www.amazon.de/s?k={search_keyword}","groupId":"g4","enabled":false},{"name":"eBay DE","template":"https://www.ebay.de/sch/i.html?_nkw={search_keyword}","groupId":"g4","enabled":false},{"name":"Willhaben","template":"https://www.willhaben.at/iad/kaufen-und-verkaufen/marktplatz?keyword={search_keyword}","groupId":"g4","enabled":false},{"name":"Geizhals","template":"https://geizhals.de/?fs={search_keyword}","groupId":"g4","enabled":false},{"name":"idealo","template":"https://www.idealo.de/preisvergleich/MainSearchProductCategory.html?q={search_keyword}","groupId":"g4","enabled":false},{"name":"Conrad","template":"https://www.conrad.de/de/Search.html?search={search_keyword}","groupId":"g5","enabled":false},{"name":"Reichelt","template":"https://www.reichelt.de/index.html?ACTION=446&s={search_keyword}","groupId":"g5","enabled":false},{"name":"Contorion","template":"https://www.contorion.de/search?q={search_keyword}","groupId":"g6","enabled":false}];
export function groupFor(site) {
  const name=site.name.toLowerCase();
  if(name==='sonderpreis baumarkt')return 'g2';
  return LEGACY_PRESETS.find(p=>p.name.toLowerCase()===name)?.groupId||null;
}
export function freshGroups(){return DEFAULT_GROUPS.map(g=>({...g}));}
export function effectiveSites(sites,groups){
  const active=new Set(groups.filter(g=>g.active).map(g=>g.id));
  return sites.filter(s=>s.enabled&&(!active.size||!s.groupId||active.has(s.groupId)));
}
export function restorePresets(sites){
  const names=new Set(sites.map(s=>s.name.toLowerCase()));
  const templates=new Set(sites.map(s=>s.template));
  const result=[...sites];
  for(const p of LEGACY_PRESETS){
    if(result.length>=MAX_PROVIDERS)break;
    if(names.has(p.name.toLowerCase())||templates.has(p.template)||!validTemplate(p.template)||p.name==='Sonderpreis'&&names.has('sonderpreis baumarkt'))continue;
    result.push({...p});names.add(p.name.toLowerCase());templates.add(p.template);
  }
  return result;
}
export function validTemplate(template) {
  if (typeof template !== 'string' || template.length > 2048 || !template.startsWith('https://') || template.split(PLACEHOLDER).length !== 2 || /[\u0000-\u0020\\]/.test(template)) return false;
  if (template.slice(8).split(/[/?#]/)[0].includes(PLACEHOLDER)) return false;
  if (template.split('#')[1]?.includes(PLACEHOLDER)) return false;
  try {
    const url = new URL(template.replace(PLACEHOLDER,'test'));
    return url.protocol === 'https:' && !url.username && !url.password && !url.port && !url.hash && !!url.hostname;
  } catch { return false; }
}
export function makeSearchURL(template, query) {
  if (!validTemplate(template)) throw new Error('Invalid HTTPS search template');
  if (typeof query !== 'string' || !query.trim() || query.length > 200) throw new Error('Search term must contain 1–200 characters');
  return new URL(template.replace(PLACEHOLDER,encodeURIComponent(query.trim()))).href;
}
export function parseSites(text) {
  const lines = String(text).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if (!lines.length || lines.length > MAX_PROVIDERS) throw new Error('Enter 1–'+MAX_PROVIDERS+' sites.');
  const seen = new Set();
  return lines.map((line,i)=>{
    const parts = line.split('|').map(x=>x.trim());
    const template = parts.length === 1 ? parts[0] : parts[1];
    if (parts.length > 2 || !validTemplate(template)) throw new Error('Line '+(i+1)+': invalid HTTPS URL or missing {search_keyword}.');
    if (seen.has(template)) throw new Error('Line '+(i+1)+': duplicate URL template.');
    seen.add(template);
    const name = (parts.length === 1 ? new URL(template.replace(PLACEHOLDER,'test')).hostname.replace(/^www\./,'') : parts[0]);
    if (!name || name.length > 80) throw new Error('Line '+(i+1)+': name must have 1–80 characters.');
    return {name,template,enabled:true};
  });
}
export function formatSites(sites) { return sites.map(s=>s.name+' | '+s.template).join('\n'); }
export function freshSites() { return DEFAULT_SITES.map(s=>({...s,enabled:true})); }
export function sanitizeState(value) {
  if (!value || typeof value !== 'object') return {sites:restorePresets(freshSites().map(s=>({...s,groupId:groupFor(s)}))),history:[],groups:freshGroups()};
  let sites;
  try {
    sites = parseSites(formatSites(value.sites));
    sites = sites.map(s=>({...s,enabled:value.sites.find(v=>v.template===s.template)?.enabled!==false}));
  } catch { sites = freshSites(); }
  const history = Array.isArray(value.history) ? [...new Set(value.history.filter(s=>typeof s==='string'&&s.trim()&&s.length<=200))].slice(0,10) : [];
  const groups=Array.isArray(value.groups)?value.groups.filter(g=>g&&typeof g.id==='string'&&typeof g.name==='string'&&g.name.trim()&&g.name.length<=80).slice(0,64).map(g=>({id:g.id,name:g.name,active:g.active!==false})):freshGroups();
  const ids=new Set(groups.map(g=>g.id));
  sites=sites.map(s=>{const previous=value.sites?.find?.(v=>v.template===s.template);const groupId=previous&&Object.hasOwn(previous,'groupId')?previous.groupId:groupFor(s);return {...s,groupId:ids.has(groupId)?groupId:null};});
  if(!Array.isArray(value.groups))sites=restorePresets(sites);
  return {sites,history,groups};
}
export function nextHistory(history, query) { return [query,...history.filter(x=>x.toLowerCase()!==query.toLowerCase())].slice(0,10); }
export function node(tag,text='',className='') {
  const e=document.createElement(tag);
  if(text) e.textContent=text;
  if(className) e.className=className;
  return e;
}
export const $ = id=>document.getElementById(id);
export function button(label,fn) {
  const b=node('button',label); b.type='button'; b.addEventListener('click',fn); return b;
}
export function link(label,url) {
  const a=node('a',label);
  try { const u=new URL(url); if(u.protocol!=='https:' || u.username || u.password) throw Error(); a.href=u.href; a.target='_blank'; a.rel='noopener noreferrer'; }
  catch { a.removeAttribute('href'); }
  return a;
}
export function createUI({edition, note, settingsNote, onSearch, onSettingsChange}) {
  let state;
  const events=[];
  let searchSequence=0;
  function record(kind, detail) {
    // Callers must pass technical fields only, not product search strings or URLs.
    events.push({at:new Date().toISOString(),kind,detail});
    if(events.length>100)events.shift();
    if($('debugDialog').open) refreshDebug();
  }
  try {state=sanitizeState(JSON.parse(localStorage.getItem(STORE_KEY)||'null'));}
  catch {state=sanitizeState(null);record('storage','Saved settings unavailable; using defaults');}
  function save() {try{localStorage.setItem(STORE_KEY,JSON.stringify(state));}catch{record('storage','Unable to save browser settings');}}
  function status(text){$('status').textContent=text;}
  function report(){return {version:VERSION,edition,online:navigator.onLine,secureContext:window.isSecureContext,sites:state.sites.length,enabled:state.sites.filter(s=>s.enabled).length,events:[...events]};}
  function refreshDebug(){$('debugOutput').textContent=JSON.stringify(report(),null,2);}
  function renderHistory(){
    $('history').replaceChildren(node('strong','Search history:'));
    for(const term of state.history) $('history').append(button(term,()=>{$('searchInput').value=term;void search();}));
  }
  function renderGroups(){
    const ribbon=$('groups');ribbon.replaceChildren(node('strong','Groups:'));
    const all=button('All',()=>{const enable=!state.groups.every(g=>g.active);state.groups.forEach(g=>g.active=enable);save();renderGroups();renderControls();});
    all.setAttribute('aria-pressed',String(state.groups.every(g=>g.active)));ribbon.append(all);
    for(const g of state.groups){
      const b=button(g.name,()=>{g.active=!g.active;save();renderGroups();renderControls();});
      b.setAttribute('aria-pressed',String(g.active));ribbon.append(b);
    }
    ribbon.append(button('Manage groups',()=>{renderGroupEditor();$('groupDialog').showModal();}));
  }
  function renderGroupEditor(){
    const list=$('groupList');list.replaceChildren();
    for(const g of state.groups){
      const row=node('div','','group-row'),input=node('input');input.value=g.name;input.maxLength=80;input.setAttribute('aria-label','Rename '+g.name);
      input.addEventListener('change',()=>{const name=input.value.trim();if(name){g.name=name;save();renderGroups();renderControls();}else input.value=g.name;});
      const del=button('Delete',()=>{if(del.dataset.armed!=='yes'){del.dataset.armed='yes';del.textContent='Confirm delete';return;}state.groups=state.groups.filter(x=>x.id!==g.id);state.sites.forEach(s=>{if(s.groupId===g.id)s.groupId=null;});save();renderGroups();renderControls();renderGroupEditor();});
      row.append(input,del);list.append(row);
    }
    const assignments=$('groupAssignments');assignments.replaceChildren();
    for(const site of state.sites){
      const label=node('label',site.name),select=node('select');
      const none=node('option','Ungrouped');none.value='';select.append(none);
      for(const g of state.groups){const o=node('option',g.name);o.value=g.id;select.append(o);}
      select.value=site.groupId||'';select.setAttribute('aria-label','Group for '+site.name);
      select.addEventListener('change',()=>{site.groupId=select.value||null;save();renderControls();});
      label.append(select);assignments.append(label);
    }
  }
  $('addGroup').addEventListener('click',()=>{const input=$('newGroup'),name=input.value.trim();if(!name||state.groups.length>=64)return;state.groups.push({id:crypto.randomUUID(),name,active:true});input.value='';save();renderGroups();renderControls();renderGroupEditor();});
  $('closeGroups').addEventListener('click',()=>$('groupDialog').close());
  function renderControls(){
    $('controls').replaceChildren(node('strong','Sites:'));
    const visible=new Set(effectiveSites(state.sites.map(s=>({...s,enabled:true})),state.groups).map(s=>s.template));
    state.sites.forEach(s=>{
      const label=node('label'),cb=node('input');cb.type='checkbox';cb.checked=s.enabled;label.hidden=!visible.has(s.template);label.title=state.groups.find(g=>g.id===s.groupId)?.name||'Ungrouped';
      cb.addEventListener('change',()=>{s.enabled=cb.checked;save();onSettingsChange?.();});
      label.append(cb,document.createTextNode(s.name));$('controls').append(label);
    });
  }
  async function search(){
    const q=$('searchInput').value.trim().slice(0,200), sites=effectiveSites(state.sites,state.groups);
    if(!q){status('Enter a search term.');return;}
    if(!sites.length){status('Enable at least one website in the selected groups.');return;}
    const sequence=++searchSequence;
    state.history=nextHistory(state.history,q);save();renderHistory();
    record('search',{providers:sites.length});
    try{await onSearch({query:q,sites,sequence,current:()=>sequence===searchSequence});}
    catch(error){if(sequence===searchSequence)status('Search failed. Open Debug for details.');record('search-error',{name:error?.name||'Error',code:error?.code||'SEARCH_FAILED'});}
  }
  $('edition').textContent=edition;$('footer-note').textContent=note;$('settingsNote').textContent=settingsNote||'';
  $('search-bar').addEventListener('submit',e=>{e.preventDefault();void search();});
  $('clearHistoryBtn').addEventListener('click',()=>{state.history=[];save();renderHistory();});
  $('settingsBtn').addEventListener('click',()=>{$('siteList').value=formatSites(state.sites);$('settingsError').textContent='';$('settingsDialog').showModal();});
  $('restoreBtn').addEventListener('click',()=>{$('siteList').value=formatSites(freshSites());});
  $('restorePresets').addEventListener('click',()=>{try{const current=parseSites($('siteList').value);$('siteList').value=formatSites(restorePresets(current));}catch(e){$('settingsError').textContent=e.message;}});
  $('cancelSettings').addEventListener('click',()=>$('settingsDialog').close());
  $('settingsForm').addEventListener('submit',e=>{
    e.preventDefault();
    try{const sites=parseSites($('siteList').value);state.sites=sites.map(s=>{const previous=state.sites.find(v=>v.template===s.template);return {...s,enabled:previous?.enabled!==false,groupId:previous?previous.groupId:(state.groups.some(g=>g.id===groupFor(s))?groupFor(s):null)};});save();renderControls();$('settingsDialog').close();onSettingsChange?.();status('Website list saved. Search again to use the new list.');}
    catch(error){$('settingsError').textContent=error.message;}
  });
  $('debugBtn').addEventListener('click',()=>{refreshDebug();$('debugDialog').showModal();});
  $('closeDebug').addEventListener('click',()=>$('debugDialog').close());
  $('copyDebug').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(JSON.stringify(report(),null,2));}catch{record('clipboard','Copy unavailable; use Download JSON');}});
  $('downloadDebug').addEventListener('click',()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(report(),null,2)],{type:'application/json'}));const a=node('a');a.href=u;a.download='horniboy-debug.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);});
  window.addEventListener('error',e=>record('browser-error',{name:e.error?.name||'Error',line:e.lineno||null}));
  window.addEventListener('unhandledrejection',e=>record('browser-rejection',{name:e.reason?.name||'Error'}));
  window.addEventListener('offline',()=>record('network','Offline'));
  window.addEventListener('online',()=>record('network','Online'));
  renderHistory();renderGroups();renderControls();status('Ready. Enter one search term to check your selected sites.');
  record('ready',edition);
  if(new URLSearchParams(location.search).get('debug')==='1'){$('debugDialog').showModal();refreshDebug();}
  return {status,record,report,search,sites:()=>state.sites,clear:()=>{searchSequence++;},query:()=>$('searchInput').value.trim()};
}
export function panel(site) {
  const root=node('section','','panel'), head=node('header','','panel-head'), body=node('div','','panel-body'), badge=node('span','Waiting','tag');
  head.append(node('h2',site.name),badge);root.append(head,body);
  return {root,head,body,badge,setStatus(text,kind=''){badge.textContent=text;badge.className='tag '+kind;}};
}
