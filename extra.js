(()=>{
const css=document.createElement("style");
css.textContent="nav{flex-wrap:wrap}.wkb{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}.wkb button{padding:7px 12px;border-radius:999px;border:1px solid var(--line);background:#fff;cursor:pointer;font:inherit}.wkb button[aria-pressed=true]{background:var(--blue);color:#fff;border-color:var(--blue)}h2.sec{font-size:15px;margin:16px 0 6px}tr.off td{color:var(--mute)}";
document.head.appendChild(css);
css.textContent+=".ro #add,.ro #forget,.ro #discard,.ro #publish,.ro #setpw,.ro #s2 button[data-id]{display:none!important}";
const ro=()=>document.documentElement.classList.toggle("ro",(location.hash!=="#edit"&&!localStorage.getItem("tra-lo-hang-token")));ro();addEventListener("hashchange",ro);
css.textContent+="html:not(.ro) #editmode{display:none}";
const em=document.createElement("button");em.id="editmode";em.type="button";em.className="btn p";em.textContent="✏️ Chỉnh sửa dữ liệu";em.onclick=()=>{location.hash="#edit";ro();tab(2)};$("add").parentNode.insertBefore(em,$("add"));
const pad=n=>String(n).padStart(2,"0"),ymd=(y,m,d)=>y+"-"+pad(m)+"-"+pad(d),dim=(y,m)=>new Date(Date.UTC(y,m,0)).getUTCDate();
const wdOf=k=>{const w=new Date(k+"T00:00:00Z").getUTCDay();return w===0?7:w};
const today=new Date().toLocaleDateString("en-CA");
let wy=+today.slice(0,4),wm=+today.slice(5,7),wsel=null,flights=[];
const weeks=(y,m)=>{const n=dim(y,m),o=[];for(let s=1;s<=n;){const e=Math.min(n,s+7-wdOf(ymd(y,m,s)));o.push([s,e]);s=e+1}return o};
const dm=(m,d)=>pad(d)+"/"+pad(m);
const DN=["","T2","T3","T4","T5","T6","T7","CN"];
const fmtD=k=>DN[wdOf(k)]+" "+dm(+k.slice(5,7),+k.slice(8));
const daysIn=(ds,y,m,s,e)=>{const o=[];if(!(ds||[]).length)return o;for(let d=s;d<=e;d++){const k=ymd(y,m,d);if(ds.includes(wdOf(k)))o.push(k)}return o};
const link=u=>/^https:\/\//.test(u||"")?` <a href="${esc(u)}" target="_blank" rel="noopener noreferrer">Nguồn</a>`:(u?" "+esc(u):"");
const price=f=>f.price?esc(f.price)+(f.priceNote?`<div class="meta">${esc(f.priceNote)}</div>`:""):'<span class="meta">Chưa có giá</span>';
const hours=f=>[f.etd,f.eta].filter(Boolean).join(" → ")||"Chưa rõ";
const wdTxt=ds=>(ds||[]).map(d=>DN[d]).join(", ");
function renderWeeks(){
 const b=$("wkbody");if(!b)return;
 const ws=weeks(wy,wm);
 if(wsel===null||wsel>=ws.length){const td=+today.slice(8);wsel=today.slice(0,7)===wy+"-"+pad(wm)?Math.max(0,ws.findIndex(([s,e])=>td>=s&&td<=e)):0}
 $("wkbtns").innerHTML=ws.map(([s,e],i)=>`<button type="button" data-i="${i}" aria-pressed="${i===wsel}">Tuần ${i+1}: ${dm(wm,s)}–${dm(wm,e)}</button>`).join("");
 const [s,e]=ws[wsel],L=[...lanes].sort((a,c)=>String(a.supplier).localeCompare(String(c.supplier))||String(a.airline).localeCompare(String(c.airline)));
 const fixed=L.filter(l=>(l.days||[]).length).length;
 let h=`<div class="box"><b>Tuần ${wsel+1} tháng ${wm}/${wy}: ${dm(wm,s)} – ${dm(wm,e)}</b><div class="meta">${L.length} dòng tải · ${fixed} dòng có ngày bay cố định · ${L.length-fixed} dòng chưa rõ ngày</div></div>`;
 h+=`<div class="tw"><table><tr><th>Supplier</th><th>Line</th><th>Dest</th><th>Tải</th><th>Ngày bay trong tuần</th><th>Nối chuyến / Ghi chú</th></tr>${L.map(l=>{
  const has=(l.days||[]).length,dd=daysIn(l.days,wy,wm,s,e);
  const when=!has?'<span class="meta">Chưa rõ ngày</span>':dd.length?dd.map(fmtD).map(esc).join(", "):'<span class="meta">Không có chuyến trong khoảng này</span>';
  return`<tr class="${has&&!dd.length?"off":""}"><td><b>${esc(l.supplier)}</b>${l.role?`<div class="meta">${esc(l.role)}</div>`:""}</td><td>${esc(l.airline||"?")}</td><td>${esc(l.dest||"chưa rõ")}</td><td>${esc(l.cap||"chưa rõ")}</td><td>${when}</td><td>${esc([l.alert&&"⚠ "+l.alert,l.transit,l.note].filter(Boolean).join(" · "))}</td></tr>`}).join("")}</table></div>`;
 const fl=[];flights.forEach(f=>daysIn(f.days,wy,wm,s,e).forEach(k=>fl.push([k,f])));fl.sort((a,c)=>a[0].localeCompare(c[0])||String(a[1].airline).localeCompare(String(c[1].airline)));
 h+=`<h2 class="sec">Lịch bay của hãng trong tuần</h2>`+(fl.length?`<div class="tw"><table><tr><th>Ngày</th><th>Line</th><th>Chặng</th><th>Chuyến</th><th>Giờ đi → đến</th><th>Giá estimate</th></tr>${fl.map(([k,f])=>`<tr><td>${esc(fmtD(k))}</td><td><b>${esc(f.airline)}</b></td><td>${esc(f.route)}</td><td>${esc(f.flight||"")}</td><td>${esc(hours(f))}</td><td>${price(f)}</td></tr>`).join("")}</table></div>`:'<div class="empty">Chưa có lịch bay hãng nào rơi vào tuần này.</div>');
 b.innerHTML=h;
}
function renderFlights(){
 const k=($("ffind").value||"").toLowerCase(),has=new Set(flights.map(f=>f.airline));
 const r=flights.filter(f=>[f.airline,f.name,f.route,f.flight,f.note].join(" ").toLowerCase().includes(k)).sort((a,c)=>String(a.airline).localeCompare(String(c.airline))||String(a.route).localeCompare(String(c.route))||((a.days||[])[0]||9)-((c.days||[])[0]||9));
 const miss=[...new Set(lanes.map(l=>l.airline).filter(Boolean))].filter(a=>!has.has(a)).sort();
 $("fbody").innerHTML=(r.length?`<div class="tw"><table><tr><th>Line</th><th>Chặng</th><th>Ngày bay</th><th>Giờ đi → đến</th><th>Chuyến</th><th>Giá estimate</th><th>Ghi chú</th></tr>${r.map(f=>`<tr><td><b>${esc(f.airline)}</b><div class="meta">${esc(f.name||"")}</div></td><td>${esc(f.route)}</td><td>${(f.days||[]).length?esc(wdTxt(f.days)):'<span class="meta">Chưa rõ</span>'}</td><td>${esc(hours(f))}</td><td>${esc(f.flight||"")}${f.craft?`<div class="meta">${esc(f.craft)}</div>`:""}</td><td>${price(f)}</td><td>${esc(f.note||"")}${link(f.source)}${f.updated?`<div class="meta">Cập nhật ${esc(f.updated)}</div>`:""}</td></tr>`).join("")}</table></div>`:'<div class="empty">Không có lịch bay nào khớp.</div>')+
 (miss.length?`<div class="box" style="margin-top:12px"><b>Line chưa có lịch bay trên web:</b> ${miss.map(a=>`<span class="chip w">${esc(a)}</span>`).join(" ")}<div class="meta">Hãng không công bố lịch hàng công khai hoặc chưa tìm được nguồn đáng tin. Hãy xác nhận với supplier.</div></div>`:"");
}
const _r=refresh;refresh=function(){_r();renderWeeks();renderFlights()};
const _t=[0,1,2,3,4];
window.tab=function(n){_t.forEach(i=>{const s=$("s"+i);if(s)s.hidden=i!==n;const t=$("t"+i);if(t)t.setAttribute("aria-selected",i===n)})};
$("t3").onclick=()=>tab(3);$("t4").onclick=()=>tab(4);
$("wmonth").value=wy+"-"+pad(wm);
$("wmonth").onchange=e=>{const v=e.target.value;if(/^\d{4}-\d{2}$/.test(v)){wy=+v.slice(0,4);wm=+v.slice(5);wsel=null;renderWeeks()}};
$("wkbtns").onclick=e=>{const i=e.target.dataset.i;if(i!==undefined){wsel=+i;renderWeeks()}};
$("ffind").oninput=renderFlights;
fetch("flights.json",{cache:"no-store"}).then(r=>r.ok?r.json():[]).catch(()=>[]).then(d=>{flights=Array.isArray(d)?d:[];renderWeeks();renderFlights()});
renderWeeks();renderFlights();
})();
