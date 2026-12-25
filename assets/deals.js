// 羊毛聚合 Deals Hub — 首页与 /deals 共用
const state={cat:"全部",tier:"全部",q:"",verifiedOnly:false,items:[]};
const $=id=>document.getElementById(id);
function verifiedLabel(v){return v==="source"?"✓ 官方来源 Verified":"待核实 Unverified"}
function deadlineLabel(i){
  if(i.permanent&&i.deadline)return "长期 · "+i.deadline;
  if(i.permanent)return "长期有效 Long-term";
  if(i.deadline)return "截止 "+i.deadline;
  return "截止未注明";
}
function card(i){
  return `<article class="card deal">
   <div class="badges"><span class="tier ${esc(i.tier)}">${esc(i.tier)} 级</span>
   <span class="chip-static">${esc(i.category||"其他")}</span>
   <span class="vbadge ${i.verified==="source"?"ok":""}">${verifiedLabel(i.verified)}</span></div>
   <h3>${esc(i.title)}</h3>
   ${i.benefit?`<p class="benefit">${esc(i.benefit)}</p>`:""}
   <p class="small">⏳ ${esc(deadlineLabel(i))}</p>
   ${i.riskNote?`<p class="risk">⚠ ${esc(i.riskNote)}</p>`:""}
   ${i.sourceUrl?`<p class="src"><a href="${esc(i.sourceUrl)}" target="_blank" rel="noopener noreferrer">来源 Source：${esc(i.sourceName||i.sourceUrl)} ↗</a></p>`:""}
  </article>`;
}
function matches(i){
  if(state.cat!=="全部"&&i.category!==state.cat)return false;
  if(state.tier!=="全部"&&i.tier!==state.tier)return false;
  if(state.verifiedOnly&&i.verified!=="source")return false;
  if(state.q){
    const hay=(i.title+" "+(i.benefit||"")+" "+(i.category||"")+" "+(i.sourceName||"")).toLowerCase();
    if(!hay.includes(state.q.toLowerCase()))return false;
  }
  return true;
}
function render(){
  const list=state.items.filter(matches);
  $("resultCount").textContent=`显示 ${list.length} / ${state.items.length} 条`;
  $("list").innerHTML=list.length?list.map(card).join(""):
    `<div class="card empty">没有符合条件的情报，换个关键词或清除筛选试试。<br><button class="btn" id="resetBtn">清除筛选 Reset</button></div>`;
  const rb=$("resetBtn"); if(rb)rb.onclick=resetFilters;
  document.querySelectorAll("#catBar .fchip").forEach(b=>b.classList.toggle("on",b.dataset.cat===state.cat));
  document.querySelectorAll("#tierBar .fchip").forEach(b=>b.classList.toggle("on",b.dataset.tier===state.tier));
}
function resetFilters(){
  state.cat="全部";state.tier="全部";state.q="";state.verifiedOnly=false;
  $("search").value="";$("verifiedOnly").checked=false;render();
}
function buildFilters(items){
  const cats=[...new Set(items.map(i=>i.category||"其他"))];
  const counts=c=>items.filter(i=>(i.category||"其他")===c).length;
  $("catBar").innerHTML=[`<button class="fchip on" data-cat="全部">全部 All · ${items.length}</button>`]
    .concat(cats.map(c=>`<button class="fchip" data-cat="${esc(c)}">${esc(c)} · ${counts(c)}</button>`)).join("");
  $("catBar").querySelectorAll(".fchip").forEach(b=>b.onclick=()=>{state.cat=b.dataset.cat;render()});
  $("tierBar").querySelectorAll(".fchip").forEach(b=>b.onclick=()=>{state.tier=b.dataset.tier;render()});
  $("search").addEventListener("input",e=>{state.q=e.target.value.trim();render()});
  $("verifiedOnly").addEventListener("change",e=>{state.verifiedOnly=e.target.checked;render()});
}
async function initDeals(){
  try{
    const cn=isCN();
    const d=await load(cn?"/data/deals-cn.json":"/data/deals.json");
    state.items=d.items||[];
    const sCount=state.items.filter(i=>i.tier==="S").length;
    const vCount=state.items.filter(i=>i.verified==="source").length;
    const catCount=new Set(state.items.map(i=>i.category)).size;
    $("meta").textContent=`数据日期 ${d.dataDate} · 每日更新 Updated daily${cn?" · 大陆镜像版（已过滤部分海外金融类目）":""}`;
    $("statTotal").textContent=state.items.length;
    $("statS").textContent=sCount;
    $("statVerified").textContent=vCount;
    $("statCats").textContent=catCount;
    const sItems=state.items.filter(i=>i.tier==="S").slice(0,8);
    $("sList").innerHTML=sItems.map(card).join("");
    $("sSection").hidden=sItems.length===0;
    buildFilters(state.items);
    render();
  }catch(e){
    $("meta").textContent="数据加载失败，请稍后刷新。Failed to load data.";
  }
}
document.addEventListener("DOMContentLoaded",initDeals);
