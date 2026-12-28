const fs=require('fs'),path=require('path'),{execSync}=require('child_process');
const I=path.resolve('.ua/intermediate'),rd=f=>JSON.parse(fs.readFileSync(path.join(I,f),'utf8'));
const g=rd('assembled-graph.json'),scan=rd('scan-result.json'),ids=new Set(g.nodes.map(n=>n.id));
let layers=rd('layers.json');layers=layers.layers||layers;
for(const l of layers){l.nodeIds=(l.nodeIds||l.nodes).map(x=>x.id||x).filter(x=>ids.has(x));l.id=l.id||'layer:'+l.name.toLowerCase().replace(/\W+/g,'-')}
try{let c=rd('container-labels.json');c=Array.isArray(c)?c:c.layers||c.containers;for(const e of c){const l=layers.find(x=>x.id===e.layerId);if(l)l.containerLabels=e.labels.map(x=>({name:x.name,nodeIds:x.nodeIds.filter(i=>ids.has(i))})).filter(x=>x.name&&x.nodeIds.length>=2)}}catch(e){console.log('sem labels',e.message)}
let t=rd('tour.normalized.json');t=Array.isArray(t)?t:t.tour||t.steps;
const out={version:'1.0.0',project:{name:scan.name||scan.projectName||'LetCook',languages:scan.languages,frameworks:scan.frameworks,description:scan.description||scan.projectDescription,analyzedAt:new Date().toISOString(),gitCommitHash:execSync('git rev-parse HEAD').toString().trim()},nodes:g.nodes,edges:g.edges,layers,tour:t};
fs.writeFileSync(path.join(I,'assembled-graph.json'),JSON.stringify(out,null,2));
// lições
const files={};for(const f of fs.readdirSync(I).filter(f=>/^code-lessons(\.detailed\.\d+)?\.json$/.test(f)).sort()){const d=rd(f);for(const [k,v] of Object.entries(d.files||d))if(!(k in files)&&v&&typeof v==='object')files[k]=v}
const top=new Map();for(const n of g.nodes)if(n.filePath&&!['function','class'].includes(n.type)&&!top.has(n.filePath))top.set(n.filePath,n);
const orders=new Set(t.map(s=>s.order));for(const k of Object.keys(files))if(!top.has(k))delete files[k];
let det=Object.keys(files).length;
for(const [p,n] of top){const e=files[p]||(files[p]={overview:n.summary,sections:[]});e.sections=(e.sections||[]).filter(s=>{const r=s.lineRange;return Array.isArray(r)&&Number.isInteger(r[0])&&Number.isInteger(r[1])&&r[0]>=1&&r[0]<=r[1]}).slice(0,10);if(e.tourOrder!==undefined&&!orders.has(e.tourOrder))delete e.tourOrder;e.overview=e.overview||n.summary}
fs.writeFileSync(path.join(I,'code-lessons.normalized.json'),JSON.stringify({version:1,generatedAt:new Date().toISOString(),files},null,2));
console.log('licoes detalhadas',det,'so overview',top.size-det,'labels',layers.reduce((a,l)=>a+(l.containerLabels?.length||0),0));
const c=(a,k)=>a.reduce((m,x)=>(m[x[k]]=(m[x[k]]||0)+1,m),{});
console.log('nodes',g.nodes.length,c(g.nodes,'type'));console.log('edges',g.edges.length,c(g.edges,'type'));console.log(layers.map(l=>l.name+' '+l.nodeIds.length).join(' | '),'tour',t.length);
