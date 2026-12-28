const fs=require('fs');const g=require(process.cwd()+'/assembled-graph.json');const t=require(process.cwd()+'/tour.normalized.json');
const steps=Array.isArray(t)?t:t.tour||t.steps;const by=new Map(g.nodes.map(n=>[n.id,n]));const m=new Map();
for(const s of steps)for(const id of s.nodeIds){const p=by.get(id)?.filePath;if(p&&!m.has(p))m.set(p,s.order)}
const l=[...m].map(([filePath,tourOrder])=>({filePath,tourOrder}));for(let i=0;i<l.length;i+=12)fs.writeFileSync('../tmp/lessons-'+(i/12+1)+'.json',JSON.stringify(l.slice(i,i+12)));
console.log(steps.length,'steps',l.length,'files')
