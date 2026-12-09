{
const KEY="ma_study_v2";
let st={cards:{},qs:{},kinki:0,read:{}};
try{const s=localStorage.getItem(KEY);if(s)st=Object.assign(st,JSON.parse(s))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const $=id=>document.getElementById(id);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
QS.forEach(q=>{if(!q.sj)q.sj="倫理・行動規範"});
const SJ=[["倫理・行動規範",.7,14],["財務・税務",.5,13],["法務",.5,10],["M&A実務",.5,23]];
// 単元（R00＝テキスト不要の基礎知識。いつでも解ける）
const UNITS=[{id:"R00",d:"—",t:"基礎知識（テキストなし・いつでも可）"},...READ];
const UI={};UNITS.forEach((u,i)=>UI[u.id]=i);
const LV={"基本":0,"応用":1,"事例":2,"計算":3};
const open=r=>r==="R00"||!!st.read[r];
const inRange=(r,rg)=>rg==="read"?open(r):rg==="all"?true:r===rg;
// 単元の順 → 難易度の順 → 元の順
const QO=QS.map((q,i)=>[q,i]).sort((a,b)=>(UI[a[0].r]-UI[b[0].r])||(LV[a[0].lv]-LV[b[0].lv])||(a[1]-b[1])).map(x=>x[0]);
const CO=CARDS.map((c,i)=>[c,i]).sort((a,b)=>(UI[a[0].r]-UI[b[0].r])||(a[1]-b[1])).map(x=>x[0]);
const ex=new Date(2027,0,28),now=new Date();now.setHours(0,0,0,0);
$("cd").textContent=`試験日（2027年1月28日〜）まであと${Math.max(0,Math.round((ex-now)/864e5))}日　｜　足切り：倫理70%・他科目50%`;
$("nc").textContent=CARDS.length;$("nq").textContent=QS.length;
// 範囲セレクトの中身
function fillRange(sel,list){const v=sel.value||"read";sel.replaceChildren();
  const o=(val,t)=>{const x=el("option",null,t);x.value=val;sel.append(x)};
  o("read","読んだ単元の範囲");o("all","すべて");
  UNITS.filter(u=>list.some(z=>z.r===u.id)).forEach(u=>o(u.id,`${u.id} ${u.t.replace(/^【第2段階】/,"")}`.slice(0,40)));
  sel.value=[...sel.options].some(x=>x.value===v)?v:"read"}
fillRange($("qrange"),QS);fillRange($("crange"),CARDS);
document.querySelectorAll("nav button").forEach(b=>b.addEventListener("click",()=>show(b.dataset.v)));
let dirtyQ=true,dirtyC=true;
function show(v,hl){document.querySelectorAll("nav button").forEach(b=>b.setAttribute("aria-selected",b.dataset.v===v));["home","read","cards","quiz"].forEach(x=>$(x).classList.toggle("hidden",x!==v));
  if(v==="home")home();if(v==="read")reads(hl);if(v==="cards"&&dirtyC){nextCard(true);dirtyC=false}if(v==="quiz"&&dirtyQ){nextQ(true);dirtyQ=false}window.scrollTo(0,0)}
// 単元からその単元の問題・カードへ
function go(kind,r){dirtyQ=dirtyC=true;if(kind==="quiz"){$("qrange").value=r;$("qsj").value="";$("qlv").value="";$("qmode").value="all";show("quiz")}else{$("crange").value=r;$("cmode").value="all";show("cards")}}
const qStat=r=>{const a=QS.filter(q=>q.r===r);return{n:a.length,ans:a.filter(q=>st.qs[q.id]).length,ok:a.filter(q=>st.qs[q.id]&&st.qs[q.id].last===1).length}};
const cStat=r=>{const a=CARDS.filter(c=>c.r===r);return{n:a.length,mem:a.filter(c=>st.cards[c.id]===2).length}};
function home(){
  const ans=QS.filter(q=>st.qs[q.id]);
  $("done").textContent=`${ans.length} / ${QS.length}`;
  $("mem").textContent=`${CARDS.filter(c=>st.cards[c.id]===2).length} / ${CARDS.length}`;
  $("kc").textContent=st.kinki;$("kc").style.color=st.kinki?"var(--red)":"var(--green)";
  const rd=READ.filter(r=>st.read[r.id]);$("rdn").textContent=`${rd.length} / ${READ.length}`;
  const pg=rd.reduce((x,r)=>x+r.n,0),tp=READ.reduce((x,r)=>x+r.n,0);$("rdp").textContent=`${pg} / ${tp}ページ`;
  // 次にやること：読んだ単元で未解答の問題・未学習のカードがある最初の単元。なければ次に読む単元
  const nd=$("nextdo");nd.replaceChildren();
  const hasTodo=u=>open(u.id)&&(QS.some(q=>q.r===u.id&&!st.qs[q.id])||CARDS.some(c=>c.r===u.id&&st.cards[c.id]===undefined));
  const todo=READ.find(hasTodo)||(hasTodo(UNITS[0])?UNITS[0]:null);
  const wrong=QS.filter(q=>open(q.r)&&st.qs[q.id]&&st.qs[q.id].last===0).length;
  const nr=READ.find(r=>!st.read[r.id]);
  if(todo){const q=qStat(todo.id),c=cStat(todo.id),cu=CARDS.filter(x=>x.r===todo.id&&st.cards[x.id]===undefined).length;
    nd.append(el("b",null,`${todo.id} ${todo.t}`),el("div","note",`未解答の問題 ${q.n-q.ans}問・未学習のカード ${cu}枚`));
    const row=el("div","row");if(q.n-q.ans){const b=el("button","btn p","この単元の問題を解く");b.onclick=()=>go("quiz",todo.id);row.append(b)}
    if(cu){const b=el("button","btn","この単元のカード");b.onclick=()=>go("cards",todo.id);row.append(b)}nd.append(row)}
  else if(nr){nd.append(el("b",null,`次に読む単元：${nr.id} ${nr.t}`),el("div","note",`目安 ${nr.d}　｜　${nr.doc}　${nr.pg}（${nr.n}ページ）`));
    const row=el("div","row"),b=el("button","btn p","「読む」タブへ");b.onclick=()=>show("read",nr.id);row.append(b);nd.append(row)}
  else nd.append(el("b",null,"全単元を読み終えました。間違えた問題の復習に進みましょう。"));
  if(wrong){const b=el("button","btn r",`読んだ範囲の間違えた問題 ${wrong}問を復習`);b.style.marginTop="8px";b.onclick=()=>{$("qrange").value="read";$("qsj").value="";$("qlv").value="";$("qmode").value="wrong";dirtyQ=true;show("quiz")};nd.append(b)}
  // 学習マップ
  $("maprows").replaceChildren(...UNITS.map(u=>{const q=qStat(u.id),c=cStat(u.id),o=open(u.id);const d=el("div","mu"+(o?"":" off"));
    const h=el("div","h");h.append(el("b",null,`${u.id}　${u.t.replace(/^【第2段階】/,"")}`),el("span",st.read[u.id]?"ok":"",u.id==="R00"?"いつでも":st.read[u.id]?"✓ 読了 "+st.read[u.id].slice(5).replace("-","/"):"目安 "+u.d));
    const sb=el("div","s");const bar=(lab,v,n)=>{const x=el("span");if(!n){x.textContent=lab+" なし";return x}const m=el("span","mini"),i=el("i");i.style.width=(v/n*100)+"%";m.append(i);x.append(lab,m,`${v}/${n}`);return x};
    sb.append(bar("問題（正解）",q.ok,q.n),bar("カード（覚えた）",c.mem,c.n));
    if(o){if(q.n){const b=el("button",null,"問題");b.onclick=()=>go("quiz",u.id);sb.append(b)}if(c.n){const b=el("button",null,"カード");b.onclick=()=>go("cards",u.id);sb.append(b)}}
    d.append(h,sb);return d}));
  $("sjrows").replaceChildren(...SJ.map(([nm,cut,n])=>{const all=QS.filter(q=>q.sj===nm),a2=all.filter(q=>st.qs[q.id]),ok=a2.filter(q=>st.qs[q.id].last===1).length;
    const acc=a2.length?ok/a2.length:null;const row=el("div","sjr");
    const bar=el("div","bar"),i=el("i");i.style.width=(acc||0)*100+"%";i.style.background=acc!==null&&acc>=cut?"var(--green)":"var(--red)";
    const em=el("em");em.style.left=cut*100+"%";bar.append(i,em);
    const b=el("b",null,acc===null?"—":Math.round(acc*100)+"%");if(acc!==null)b.style.color=acc>=cut?"var(--green)":"var(--red)";
    row.append(el("span",null,nm),bar,b,el("small",null,`本番${n}問　｜　解答 ${a2.length} / ${all.length}問`));return row}));
}
$("reset").addEventListener("click",()=>{if($("reset").dataset.c){st={cards:{},qs:{},kinki:0,read:{}};save();dirtyQ=dirtyC=true;home();$("reset").textContent="記録をリセット";delete $("reset").dataset.c}else{$("reset").dataset.c=1;$("reset").textContent="もう一度押すとリセットします"}});
// 読む
function reads(hl){$("rtot").textContent=READ.reduce((a,r)=>a+r.n,0);
  $("rlist").replaceChildren(...READ.map(r=>{const row=el("div","rd"+(st.read[r.id]?" done":"")+(hl===r.id?" hl":""));row.id="row-"+r.id;
    const lab=el("label","lab");const cb=el("input");cb.type="checkbox";cb.checked=!!st.read[r.id];
    const w=el("span","w");w.append(el("b",null,`${r.id}　${r.t}`),el("small",null,`${r.doc}　${r.pg}（${r.n}ページ）`),el("small",null,r.m));
    lab.append(cb,el("span","d",r.d),w);
    const stt=el("div","st");
    const paint=()=>{stt.replaceChildren();const q=qStat(r.id),c=cStat(r.id);
      stt.append(el("span",null,`問題 ${q.n}問（正解 ${q.ok}）・カード ${c.n}枚（覚えた ${c.mem}）`));
      if(st.read[r.id]){if(q.n){const b=el("button","btn p","問題を解く");b.onclick=()=>go("quiz",r.id);stt.append(b)}if(c.n){const b=el("button","btn","カード");b.onclick=()=>go("cards",r.id);stt.append(b)}}
      else if(q.n||c.n)stt.append(el("span",null,"　← 読み終えてチェックすると解けます"))};
    cb.addEventListener("change",()=>{if(cb.checked){const d=new Date();st.read[r.id]=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`}else delete st.read[r.id];save();dirtyQ=dirtyC=true;row.classList.toggle("done",cb.checked);paint()});
    paint();w.append(stt);row.append(lab);return row}));
  if(hl){const e=$("row-"+hl);if(e)setTimeout(()=>e.scrollIntoView({block:"center"}),50)}}
// カード
let ci=-1,order=[];
function buildOrder(){const rg=$("crange").value;order=CO.filter(c=>inRange(c.r,rg));
  if($("cmode").value==="due"){const s=c=>st.cards[c.id]??-1;order=order.map((c,i)=>[c,i]).sort((a,b)=>(s(a[0])-s(b[0]))||(a[1]-b[1])).map(x=>x[0])}}
$("cmode").addEventListener("change",()=>nextCard(true));$("crange").addEventListener("change",()=>nextCard(true));
function nextCard(reset,step){if(reset){buildOrder();ci=-1}
  if(!order.length){$("cf").textContent=$("crange").value==="read"?"読んだ単元のカードはまだありません。「読む」タブで、読み終えた単元にチェックを入れてください。":"この範囲のカードはありません。";$("cb").classList.add("hidden");$("cpos").textContent="";$("crate").classList.add("hidden");return}
  $("crate").classList.remove("hidden");
  ci=(ci+(step||1)+order.length)%order.length;const c=order[ci];$("cprev").disabled=ci===0;
  $("cf").textContent=c.f;$("cbt").textContent=c.b;$("cs").textContent=`出典：${c.s}　｜　単元 ${c.r}　｜　対応表 ${c.item}`;$("cb").classList.add("hidden");
  const lv=st.cards[c.id];$("cpos").textContent=`${ci+1} / ${order.length}　${c.r}　現在：${lv===2?"覚えた":lv===1?"あやしい":lv===0?"まだ":"未学習"}`}
const flip=()=>{if(order.length)$("cb").classList.toggle("hidden")};
$("flash").addEventListener("click",flip);$("flash").addEventListener("keydown",e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();flip()}});
$("cprev").addEventListener("click",()=>{if(order.length&&ci>0)nextCard(false,-1)});
document.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"&&!$("cards").classList.contains("hidden")&&order.length&&ci>0)nextCard(false,-1)});
document.querySelectorAll("#crate button[data-r]").forEach(b=>b.addEventListener("click",()=>{if(!order.length)return;st.cards[order[ci].id]=+b.dataset.r;save();nextCard(false)}));
// 問題集
let cur=null,qorder=[],qi=-1,qmax=-1;const picks={};const N="①②③④";
function buildQ(){const m=$("qmode").value,lv=$("qlv").value,sj=$("qsj").value,rg=$("qrange").value;
  qorder=QO.filter(q=>inRange(q.r,rg)&&(!lv||q.lv===lv)&&(!sj||q.sj===sj)&&(m==="all"||(m==="wrong"&&st.qs[q.id]&&st.qs[q.id].last===0)||(m==="new"&&!st.qs[q.id])));qi=-1}
["qmode","qlv","qsj","qrange"].forEach(id=>$(id).addEventListener("change",()=>nextQ(true)));
function nextQ(fresh,step){if(fresh){buildQ();qmax=-1}
  if(!qorder.length){$("qq").textContent=$("qrange").value==="read"&&!READ.some(r=>st.read[r.id])?"読んだ単元がまだありません。「読む」タブで、読み終えた単元にチェックを入れてください（範囲を「すべて」にすれば全問を解けます）。":"該当する問題はありません。条件を変えてください。";$("qo").replaceChildren();$("qtags").replaceChildren();$("qr").classList.add("hidden");$("qpos").textContent="";cur=null;return}
  const ni=qi+(step||1);if(ni>=qorder.length){qi=0;qmax=-1}else qi=Math.max(0,ni);cur=qorder[qi];$("qprev").disabled=qi===0;$("qpos").textContent=`${qi+1} / ${qorder.length}`;
  const tg=(t,c)=>el("span","tag"+(c||""),t);
  const tags=[tg("単元 "+cur.r),tg(cur.sj),tg(cur.lv),tg("対応表 "+cur.item)];if(st.qs[cur.id])tags.push(tg(st.qs[cur.id].last?"前回 正解":"前回 不正解"));$("qtags").replaceChildren(...tags);
  $("qq").textContent=cur.q;$("qr").classList.add("hidden");
  $("qo").replaceChildren(...cur.c.map((x,i)=>{const b=el("button","opt",`${N[i]}　${x}`);b.addEventListener("click",()=>answer(i));return b}));
  if(qi<=qmax&&picks[cur.id]!==undefined)answer(picks[cur.id],true);qmax=Math.max(qmax,qi);
}
function answer(i,replay){if(!cur||!$("qr").classList.contains("hidden"))return;const ok=i===cur.a;
  const hitK=cur.k!==null&&i===cur.k;
  if(!replay){picks[cur.id]=i;const r=st.qs[cur.id]||{n:0,ok:0};r.n++;if(ok)r.ok++;r.last=ok?1:0;st.qs[cur.id]=r;if(hitK)st.kinki++;save()}
  [...$("qo").children].forEach((b,j)=>{if(j===cur.a)b.classList.add("ok");else if(j===i)b.classList.add("ng");
    if(j===cur.k)b.prepend(el("span","tag k","禁忌肢（想定）"))});
  $("qv").textContent=ok?"正解":"不正解　正解は"+N[cur.a];$("qv").className="verdict "+(ok?"ok":"ng");
  $("qk").replaceChildren();if(hitK)$("qk").append(el("div","alert","この選択肢は「禁忌肢（想定）」です。本番で一定数選ぶと、点数に関係なく不合格になります。"));
  $("qx").replaceChildren(...cur.x.map((t,j)=>{const li=el("li",j===cur.a?"c":"");li.append(el("b",null,N[j]),document.createTextNode(t));return li}));
  $("qp").textContent="ひっかけポイント："+cur.p;$("qs").textContent="出典："+cur.s;
  const ru=READ.find(x=>x.id===cur.r);$("qback").classList.toggle("hidden",!ru);if(ru)$("qback").textContent=`この単元を読み直す（${ru.id} ${ru.t}）`;
  $("qr").classList.remove("hidden");
}
$("qback").addEventListener("click",()=>show("read",cur&&cur.r));
$("qnext").addEventListener("click",()=>nextQ(false));
$("qprev").addEventListener("click",()=>{if(qorder.length&&qi>0)nextQ(false,-1)});
document.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"&&!$("quiz").classList.contains("hidden")&&qorder.length&&qi>0)nextQ(false,-1)});
home();
}
