async function load(p){const r=await fetch(p);if(!r.ok)throw new Error(r.status);return r.json()}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function isCN(){const h=location.hostname;if(new URLSearchParams(location.search).has("cn"))return true;
 return !(h.endsWith("pages.dev")||h==="wgfystudio.loc.cc"||h==="localhost")}
