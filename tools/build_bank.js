// Build + validate the question bank.
// Source:  bank_src/<role-slug>/<type-slug>/*.json  (arrays of compact rows)
// Output:  bank/<role-slug>/<type-slug>.json  and  bank/manifest.json
// Row format: [topic, difficulty E|M|H, format, question, "concept;concept", reference answer]
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const ROLES = { 'backend-developer': 'Backend Developer', 'frontend-developer': 'Frontend Developer', 'data-scientist': 'Data Scientist' };
const TYPES = { technical: 'Technical', hr: 'HR', project: 'Project Discussion', problem: 'Problem Solving', mixed: 'Mixed' };
const CATEGORY = { technical: 'Technical', hr: 'HR', project: 'Project Discussion', problem: 'Problem Solving', mixed: 'Mixed' };
const DIFF = { E: 'Easy', M: 'Medium', H: 'Hard' };
const MIN = 100, SEMANTIC = 0.6;
const STOP = new Set('the a an is are was were of to and in for on with you your how what explain describe would do does it this that can be as at by from or if when which why should i we have has had use used using between about into than then them their there these those will'.split(' '));
function stem(w){ if(w.length>5){ if(w.endsWith('ing')) return w.slice(0,-3); if(w.endsWith('ies')) return w.slice(0,-3)+'y'; if(w.endsWith('es')) return w.slice(0,-2); if(w.endsWith('ed')) return w.slice(0,-2); } if(w.length>3&&w.endsWith('s')&&!w.endsWith('ss')) return w.slice(0,-1); return w; }
function words(t){ return t.toLowerCase().replace(/[^a-z0-9\s]/g,' ').split(/\s+/).filter(w=>w&&!STOP.has(w)).map(stem); }
function jac(a,b){ const A=new Set(a),B=new Set(b); let i=0; A.forEach(w=>{ if(B.has(w)) i++; }); const u=new Set([...A,...B]).size; return u? i/u:0; }
const manifest = { generatedAt: new Date().toISOString(), min: MIN, roles: {} };
for(const [rslug, rname] of Object.entries(ROLES)){
  const entry = { role: rname, types: {}, total: 0, complete: false };
  for(const [tslug, tname] of Object.entries(TYPES)){
    const dir = path.join(ROOT,'bank_src',rslug,tslug);
    const rows = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f=>f.endsWith('.json')).sort().flatMap(f=>JSON.parse(fs.readFileSync(path.join(dir,f),'utf8'))) : [];
    const kept = [], seenExact = new Set(), sig = [];
    let exact = 0, semantic = 0, invalid = 0;
    for(const r of rows){
      if(!Array.isArray(r) || r.length<6 || !DIFF[r[1]] || r.slice(0,6).some(x=>typeof x!=='string'||!x.trim()) || r[3].trim().length<25 || r[5].trim().length<30){ invalid++; continue; }
      const key = r[3].toLowerCase().replace(/[^a-z0-9]/g,'');
      if(seenExact.has(key)){ exact++; continue; }
      const w = words(r[3]);
      if(sig.some(s=>jac(s,w)>=SEMANTIC)){ semantic++; continue; }
      seenExact.add(key); sig.push(w);
      const n = kept.length+1;
      const concepts = r[4].split(';').map(s=>s.trim()).filter(Boolean);
      kept.push({ id: `${rslug}.${tslug}.${String(n).padStart(4,'0')}`, role: rname, type: tname, category: CATEGORY[tslug], topic: r[0], difficulty: DIFF[r[1]], format: r[2], question: r[3].trim(), expectedConcepts: concepts, evaluationCriteria: ['Covers: '+concepts.slice(0,4).join(', '), 'Technically accurate and specific to a '+rname, 'Clear, structured explanation with a practical example or trade-off'], reference: r[5].trim(), followUp: true, tags: [rslug, tslug, r[0].toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''), r[2].toLowerCase()] });
    }
    if(kept.length){ fs.mkdirSync(path.join(ROOT,'bank',rslug),{recursive:true}); fs.writeFileSync(path.join(ROOT,'bank',rslug,tslug+'.json'), JSON.stringify(kept)); }
    entry.types[tslug] = { label: tname, valid: kept.length, submitted: rows.length, exactDuplicates: exact, semanticDuplicates: semantic, invalid, reachedMin: kept.length>=MIN, status: kept.length>=MIN ? 'complete' : (kept.length? 'in progress':'not started') };
    entry.total += kept.length;
  }
  entry.complete = Object.values(entry.types).every(t=>t.reachedMin) && entry.total >= MIN*5;
  manifest.roles[rslug] = entry;
}
fs.writeFileSync(path.join(ROOT,'bank','manifest.json'), JSON.stringify(manifest));
for(const [k,v] of Object.entries(manifest.roles)) for(const [t,x] of Object.entries(v.types)) console.log(k.padEnd(20),t.padEnd(10),'valid',String(x.valid).padStart(4),'/',x.submitted,'exactDup',x.exactDuplicates,'semDup',x.semanticDuplicates,'invalid',x.invalid,x.status);
