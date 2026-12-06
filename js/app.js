{
const KEY="ma_study_v2";
let st={cards:{},qs:{},kinki:0,read:{}};
try{const s=localStorage.getItem(KEY);if(s)st=Object.assign(st,JSON.parse(s))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const $=id=>document.getElementById(id);
QS.forEach(q=>{if(!q.sj)q.sj="倫理・行動規範"});
const SJ=[["倫理・行動規範",.7,14],["財務・税務",.5,13],["法務",.5,10],["M&A実務",.5,23]];
const ex=new Date(2027,0,28),now=new Date();now.setHours(0,0,0,0);
$("cd").textContent=`試験日（2027年1月28日〜）まであと${Math.max(0,Math.round((ex-now)/864e5))}日　｜　足切り：倫理70%・他科目50%`;
$("nc").textContent=CARDS.length;$("nq").textContent=QS.length;
document.querySelectorAll("nav button").forEach(b=>b.addEventListener("click",()=>show(b.dataset.v)));
function show(v,hl){document.querySelectorAll("nav button").forEach(b=>b.setAttribute("aria-selected",b.dataset.v===v));["home","read","cards","quiz"].forEach(x=>$(x).classList.toggle("hidden",x!==v));
  if(v==="home")home();if(v==="read")reads(hl);if(v==="cards")nextCard(true);if(v==="quiz"&&!cur)nextQ(true);window.scrollTo(0,0)}
function home(){
  const ans=QS.filter(q=>st.qs[q.id]);
  $("done").textContent=`${ans.length} / ${QS.length}`;
  $("mem").textContent=`${CARDS.filter(c=>st.cards[c.id]===2).length} / ${CARDS.length}`;
  $("kc").textContent=st.kinki;$("kc").style.color=st.kinki?"var(--red)":"var(--green)";
  const rd=READ.filter(r=>st.read[r.id]);$("rdn").textContent=`${rd.length} / ${READ.length}`;
  const pg=rd.reduce((x,r)=>x+r.n,0),tp=READ.reduce((x,r)=>x+r.n,0);$("rdp").textContent=`${pg} / ${tp}ページ`;
  $("sjrows").replaceChildren(...SJ.map(([nm,cut,n])=>{const all=QS.filter(q=>q.sj===nm),a2=all.filter(q=>st.qs[q.id]),ok=a2.filter(q=>st.qs[q.id].last===1).length;
    const acc=a2.length?ok/a2.length:null;const row=document.createElement("div");row.className="sjr";
    const l=document.createElement("span");l.textContent=nm;const bar=document.createElement("div");bar.className="bar";
    const i=document.createElement("i");i.style.width=(acc||0)*100+"%";i.style.background=acc!==null&&acc>=cut?"var(--green)":"var(--red)";
    const em=document.createElement("em");em.style.left=cut*100+"%";bar.append(i,em);
    const b=document.createElement("b");b.textContent=acc===null?"—":Math.round(acc*100)+"%";if(acc!==null)b.style.color=acc>=cut?"var(--green)":"var(--red)";
    const sm=document.createElement("small");sm.textContent=all.length?`本番${n}問　｜　解答 ${a2.length} / ${all.length}問`:`本番${n}問　｜　問題は追加予定`;
    row.append(l,bar,b,sm);return row}));
}
$("reset").addEventListener("click",()=>{if($("reset").dataset.c){st={cards:{},qs:{},kinki:0,read:{}};save();home();$("reset").textContent="記録をリセット";delete $("reset").dataset.c}else{$("reset").dataset.c=1;$("reset").textContent="もう一度押すとリセットします"}});
// reading
function reads(hl){$("rtot").textContent=READ.reduce((a,r)=>a+r.n,0);
  $("rlist").replaceChildren(...READ.map(r=>{const row=document.createElement("label");row.className="rd"+(st.read[r.id]?" done":"")+(hl===r.id?" hl":"");row.id="row-"+r.id;
    const cb=document.createElement("input");cb.type="checkbox";cb.checked=!!st.read[r.id];
    cb.addEventListener("change",()=>{if(cb.checked)st.read[r.id]=new Date().toISOString().slice(0,10);else delete st.read[r.id];save();row.classList.toggle("done",cb.checked)});
    const d=document.createElement("span");d.className="d";d.textContent=r.d;
    const w=document.createElement("span");w.className="w";const b=document.createElement("b");b.textContent=`${r.id}　${r.t}`;
    const s1=document.createElement("small");s1.textContent=`${r.doc}　${r.pg}（${r.n}ページ）`;
    const s2=document.createElement("small");const nq=QS.filter(q=>q.r===r.id).length;s2.textContent=r.m+(nq?`　｜　この単元の問題：${nq}問`:"");
    w.append(b,s1,s2);row.append(cb,d,w);return row}));
  if(hl){const e=$("row-"+hl);if(e)setTimeout(()=>e.scrollIntoView({block:"center"}),50)}}
// cards
let ci=-1,order=[];
function buildOrder(){order=CARDS.map((c,i)=>i);if($("cmode").value==="due")order.sort((a,b)=>(st.cards[CARDS[a].id]??-1)-(st.cards[CARDS[b].id]??-1))}
$("cmode").addEventListener("change",()=>nextCard(true));
function nextCard(reset){if(reset){buildOrder();ci=-1}ci=(ci+1)%order.length;const c=CARDS[order[ci]];
  $("cf").textContent=c.f;$("cbt").textContent=c.b;$("cs").textContent="出典："+c.s+"　｜　対応表 "+c.item;$("cb").classList.add("hidden");
  const lv=st.cards[c.id];$("cpos").textContent=`${ci+1} / ${order.length}　現在：${lv===2?"覚えた":lv===1?"あやしい":lv===0?"まだ":"未学習"}`}
const flip=()=>$("cb").classList.toggle("hidden");
$("flash").addEventListener("click",flip);$("flash").addEventListener("keydown",e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();flip()}});
document.querySelectorAll("#crate button").forEach(b=>b.addEventListener("click",()=>{st.cards[CARDS[order[ci]].id]=+b.dataset.r;save();nextCard(false)}));
// quiz
let cur=null,qorder=[],qi=-1;const N="①②③④";
function buildQ(){const m=$("qmode").value,lv=$("qlv").value,sj=$("qsj").value;
  qorder=QS.filter(q=>(!lv||q.lv===lv)&&(!sj||q.sj===sj)&&(m==="all"||(m==="wrong"&&st.qs[q.id]&&st.qs[q.id].last===0)||(m==="new"&&!st.qs[q.id])));qi=-1}
$("qmode").addEventListener("change",()=>nextQ(true));$("qlv").addEventListener("change",()=>nextQ(true));$("qsj").addEventListener("change",()=>nextQ(true));
function nextQ(fresh){if(fresh)buildQ();
  if(!qorder.length){$("qq").textContent="該当する問題はありません。条件を変えてください。";$("qo").replaceChildren();$("qtags").replaceChildren();$("qr").classList.add("hidden");$("qpos").textContent="";cur=null;return}
  qi=(qi+1)%qorder.length;cur=qorder[qi];$("qpos").textContent=`${qi+1} / ${qorder.length}`;
  const tg=(t,c)=>{const e=document.createElement("span");e.className="tag"+(c||"");e.textContent=t;return e};
  const tags=[tg(cur.sj),tg(cur.lv),tg("対応表 "+cur.item)];if(st.qs[cur.id])tags.push(tg(st.qs[cur.id].last?"前回 正解":"前回 不正解"));$("qtags").replaceChildren(...tags);
  $("qq").textContent=cur.q;$("qr").classList.add("hidden");
  $("qo").replaceChildren(...cur.c.map((x,i)=>{const b=document.createElement("button");b.className="opt";b.textContent=`${N[i]}　${x}`;b.addEventListener("click",()=>answer(i));return b}));
}
function answer(i){if(!$("qr").classList.contains("hidden"))return;const ok=i===cur.a;
  const r=st.qs[cur.id]||{n:0,ok:0};r.n++;if(ok)r.ok++;r.last=ok?1:0;st.qs[cur.id]=r;
  const hitK=cur.k!==null&&i===cur.k;if(hitK)st.kinki++;save();
  [...$("qo").children].forEach((b,j)=>{if(j===cur.a)b.classList.add("ok");else if(j===i)b.classList.add("ng");
    if(j===cur.k){const k=document.createElement("span");k.className="tag k";k.textContent="禁忌肢（想定）";b.prepend(k)}});
  $("qv").textContent=ok?"正解":"不正解　正解は"+N[cur.a];$("qv").className="verdict "+(ok?"ok":"ng");
  $("qk").replaceChildren();if(hitK){const d=document.createElement("div");d.className="alert";d.textContent="この選択肢は「禁忌肢（想定）」です。本番で一定数選ぶと、点数に関係なく不合格になります。";$("qk").append(d)}
  $("qx").replaceChildren(...cur.x.map((t,j)=>{const li=document.createElement("li");if(j===cur.a)li.className="c";const b=document.createElement("b");b.textContent=N[j];li.append(b,document.createTextNode(t));return li}));
  $("qp").textContent="ひっかけポイント："+cur.p;$("qs").textContent="出典："+cur.s;
  const ru=READ.find(x=>x.id===cur.r);$("qback").classList.toggle("hidden",!ru);if(ru)$("qback").textContent=`この単元を読み直す（${ru.id} ${ru.t}）`;
  $("qr").classList.remove("hidden");
}
$("qback").addEventListener("click",()=>show("read",cur&&cur.r));
$("qnext").addEventListener("click",()=>nextQ(false));
home();
}
