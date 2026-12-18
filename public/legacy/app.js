const IC={birthday:"assets/png-14.png",anniversary:"assets/png-15.png","baby-shower":"assets/png-16.png",christmas:"assets/png-17.png",adventure:"assets/png-18.png","bucket-list":"assets/png-19.png",courses:"assets/png-20.png","cash-vouchers":"assets/png-21.png"};
const OCC=[["Birthday","birthday"],["Anniversary","anniversary"],["Baby Shower","baby-shower"],["Christmas","christmas"],["Adventure","adventure"],["Bucket List","bucket-list"],["Courses","courses"],["Cash & Vouchers","cash-vouchers"]];
const GIFTS={b1:{name:"Premium Flower Bouquet",img:"assets/png-22.png"},b2:{name:"Freshly cut roses from by bloom",img:"assets/p-dahlia-bouquet.png"}};
const STEPS=["Tap the heart on a gift","Name your wishlist","Choose an occasion","Pick a date","Create → see the saved toast","Open the Wishlists tab","Open your wishlist (empty state)","Add your own wish — try pasting a link","Share your wishlist"];
const $=id=>document.getElementById(id);
let S;
function fresh(){return{lists:[],pending:null,form:{name:"",occ:null,date:null,time:"09:41",note:""},cur:null,tab:"home",cal:null,done:new Set(),hearts:{}}}
function mark(i){S.done.add(i);renderSteps()}
function renderSteps(){const n=[...Array(6).keys()].find(i=>!S.done.has(i));$("steps").innerHTML=STEPS.map((t,i)=>`<li class="${S.done.has(i)?'done':i===n?'now':''}"><i>${S.done.has(i)?'✓':i+1}</i>${t}</li>`).join("")}

/* ---- nav ---- */
document.querySelectorAll("#nav button").forEach(b=>b.onclick=()=>{const t=b.dataset.t;if(t==="x")return toast("Not part of this prototype");setTab(t)});
function setTab(t){S.tab=t;$("home").classList.toggle("hidden",t!=="home");$("wishlists").classList.toggle("hidden",t!=="wishlists");
 document.querySelectorAll("#nav button").forEach(b=>b.classList.toggle("on",b.dataset.t===t));if(t==="wishlists"){renderWL();mark(5)}}

/* ---- hearts ---- */
function toggleHeart(id){
 const el=$("h-"+id);el.classList.remove("pop");void el.offsetWidth;el.classList.add("pop");
 if(S.hearts[id]){const l=S.lists.find(l=>l.items.includes(id));const sn=snapRemove(id);if(l)l.items=l.items.filter(x=>x!==id);S.hearts[id]=false;el.classList.remove("on");return toast("Removed from wishlist",id,false,sn)}
 mark(0);
 if(!S.lists.length){S.pending=id;S.form={name:"",occ:null,date:null,time:"09:41",note:""};syncForm();openSheet("create")}
 else{const l=S.lists[S.cur??0];l.items.push(id);S.hearts[id]=true;el.classList.add("on");toast(`Saved to <b>${esc(l.name)}</b>`,id,true)}
}
function paintHearts(){Object.keys(GIFTS).forEach(id=>$("h-"+id).classList.toggle("on",!!S.hearts[id]))}
const esc=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

/* ---- toast ---- */
let tt;function toast(html,id,change){const t=$("toast");t.innerHTML=(id?`<img src="${GIFTS[id].img}" alt="">`:"")+`<span>${html}</span>`+(change?`<a onclick="openPicker('${id}')">Change</a>`:"");t.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("on"),4200)}

/* ---- sheets ---- */
let openId=null;
function openSheet(n){
 ["create","occasion","date","pick"].forEach(k=>$("s-"+k).classList.remove("on","kb"));
 hideKbd();$("scrim").classList.add("on");$("s-"+n).classList.add("on");openId=n;
 if(n==="occasion"){$("occ-q").value="";renderOcc()}
 if(n==="date")renderCal();
}
function closeSheet(){["create","occasion","date","pick"].forEach(k=>$("s-"+k).classList.remove("on","kb"));$("scrim").classList.remove("on");hideKbd();openId=null;if(document.activeElement)document.activeElement.blur()}

/* ---- form ---- */
function syncForm(){const f=S.form;$("in-name").value=f.name;$("in-note").value=f.note;updCounts();
 const o=$("v-occ");o.textContent=f.occ?f.occ[0]:"Select Occasion";o.className=f.occ?"":"ph";
 const d=$("v-date");d.textContent=f.date?fmtDate(f.date)+" · "+fmtTime(f.time):"Pick A Date";d.className=f.date?"":"ph";
 $("f-name").classList.remove("err");$("c-name").classList.remove("e")}
function updCounts(){$("c-name").textContent=`${$("in-name").value.length} /50 characters`;$("c-note").textContent=`${$("in-note").value.length} /100 characters`}
$("in-name").addEventListener("input",e=>{S.form.name=e.target.value;updCounts();$("f-name").classList.remove("err");$("c-name").classList.remove("e");if(e.target.value.trim())mark(1)});
$("in-note").addEventListener("input",e=>{S.form.note=e.target.value;updCounts()});
const coarse=matchMedia("(pointer:coarse)").matches;
["in-name","in-note"].forEach(id=>{$(id).addEventListener("focus",()=>{$("f-name").classList.toggle("f",id==="in-name");if(!coarse)showKbd()});$(id).addEventListener("blur",()=>{$("f-name").classList.remove("f")})});
const MN=["January","February","March","April","May","June","July","August","September","October","November","December"];
const fmtDate=d=>`${d.getDate()} ${MN[d.getMonth()].slice(0,3)} ${d.getFullYear()}`;
const fmtTime=t=>{let[h,m]=t.split(":").map(Number);const ap=h>=12?"PM":"AM";h=h%12||12;return`${h}:${String(m).padStart(2,"0")} ${ap}`};

function createWishlist(){
 const name=S.form.name.trim();
 if(!name){const f=$("f-name");f.classList.add("err","shake");$("c-name").textContent="Give your wishlist a name";$("c-name").classList.add("e");setTimeout(()=>f.classList.remove("shake"),400);$("in-name").focus();return}
 S.lists.push({name,occ:S.form.occ,date:S.form.date,time:S.form.time,note:S.form.note,items:S.pending?[S.pending]:[]});
 S.cur=S.lists.length-1;
 if(S.pending){S.hearts[S.pending]=true;paintHearts();const id=S.pending;S.pending=null;closeSheet();setTimeout(()=>toast(`Saved to <b>${esc(name)}</b>`,id,true),350)}else closeSheet();
 mark(4);renderWL();
}

/* ---- occasion ---- */
function renderOcc(){const q=$("occ-q").value.toLowerCase();const l=OCC.filter(o=>o[0].toLowerCase().includes(q));
 $("ogrid").innerHTML=l.length?l.map(o=>`<button class="otile ${S.form.occ&&S.form.occ[0]===o[0]?'sel':''}" onclick="pickOcc('${o[1]}')"><div class="b"><img src="${IC[o[1]]}" alt=""></div>${o[0].replace("&","&amp;")}</button>`).join(""):`<div class="none">No occasions found</div>`}
function pickOcc(k){const o=OCC.find(x=>x[1]===k);S.form.occ=o;if(!S.form.name.trim()){S.form.name=o[0]+" Wishlist"}syncForm();mark(2);if(S.form.name.trim())mark(1);openSheet("create")}

/* ---- date ---- */
function renderCal(){
 const base=S.cal||(S.cal=new Date(S.form.date||new Date()));const y=base.getFullYear(),m=base.getMonth();
 $("mlabel").innerHTML=`${MN[m]} ${y} <span style="color:#0A7AFF">›</span>`;
 const first=new Date(y,m,1).getDay(),n=new Date(y,m+1,0).getDate(),today=new Date();today.setHours(0,0,0,0);
 let h="";for(let i=0;i<first;i++)h+="<div></div>";
 for(let d=1;d<=n;d++){const dt=new Date(y,m,d);const cls=["d"];if(dt<today)cls.push("past");if(+dt===+today)cls.push("today");if(S.form.date&&+new Date(S.form.date.getFullYear(),S.form.date.getMonth(),S.form.date.getDate())===+dt)cls.push("sel");
  h+=`<button class="${cls.join(" ")}" onclick="pickDay(${y},${m},${d})"><span>${d}</span></button>`}
 $("days").innerHTML=h;$("in-time").value=S.form.time}
function moveMonth(i){S.cal=new Date(S.cal.getFullYear(),S.cal.getMonth()+i,1);renderCal()}
function pickDay(y,m,d){S.form.date=new Date(y,m,d);renderCal()}
function saveDate(){if(!S.form.date){const t=new Date();S.form.date=new Date(t.getFullYear(),t.getMonth(),t.getDate())}S.form.time=$("in-time").value||"09:41";syncForm();mark(3);openSheet("create")}

/* ---- wishlist tab ---- */
function renderWL(){
 const tiles=S.lists.map((l,i)=>{const im=l.items.map(id=>GIFTS[id].img);
  const cells=[0,1,2,3].map(k=>`<div class="${k===0&&im[0]?'f':''}">${im[k]?`<img src="${im[k]}" alt="">`:""}</div>`).join("");
  const days=l.date?Math.max(0,Math.ceil((l.date-new Date().setHours(0,0,0,0))/864e5)):0;
  return`<div><div class="wlt">${cells}<span class="sh"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8"/></svg></span></div>
  <div class="wlm">${esc(l.name)}<small><span><b>${l.items.length}</b> Wish${l.items.length===1?"":"es"}</span>•<span><b>${days}</b>d</span><svg width="16" height="16" viewBox="0 0 24 24" fill="#555"><circle cx="12" cy="12" r="10"/></svg></small></div></div>`}).join("");
 $("wlg").innerHTML=tiles+`<button class="wlnew" onclick="newFromTab()"><i><svg width="16" height="16" viewBox="0 0 16 16"><path d="M8 2v12M2 8h12" stroke="#96008A" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg></i>Create New Wishlist</button>`}
function newFromTab(){S.pending=null;S.form={name:"",occ:null,date:null,time:"09:41",note:""};syncForm();openSheet("create")}

/* ---- change picker ---- */
let pkItem=null;
function openPicker(id){pkItem=id;$("pk-list").innerHTML=S.lists.map((l,i)=>`<button class="pk" onclick="moveTo(${i})"><div class="tn">${l.occ?`<img src="${IC[l.occ[1]]}" style="width:30px" alt="">`:"♡"}</div><div>${esc(l.name)}<small>${l.items.length} wish${l.items.length===1?"":"es"}</small></div></button>`).join("");openSheet("pick")}
function moveTo(i){S.lists.forEach(l=>l.items=l.items.filter(x=>x!==pkItem));S.lists[i].items.push(pkItem);S.cur=i;closeSheet();renderWL();setTimeout(()=>toast(`Saved to <b>${esc(S.lists[i].name)}</b>`,pkItem,true),300)}
function newFromPicker(){S.pending=null;S.form={name:"",occ:null,date:null,time:"09:41",note:""};syncForm();openSheet("create")}

/* ---- on-screen keyboard (desktop only) ---- */
const rows=["qwertyuiop","asdfghjkl","zxcvbnm"];
let shift=true;
function buildKbd(){$("kbd").innerHTML=`<div class="sug"><span>“The”</span><span>the</span><span>to</span></div>`+
 `<div class="kr">${[...rows[0]].map(k).join("")}</div><div class="kr">${[...rows[1]].map(k).join("")}</div>`+
 `<div class="kr"><div class="k g" data-k="shift">⇧</div>${[...rows[2]].map(k).join("")}<div class="k g" data-k="bs">⌫</div></div>`+
 `<div class="kr"><div class="k ab">ABC</div><div class="k sp" data-k=" "></div><div class="k ret" data-k="ret">return</div></div>`;
 function k(c){return`<div class="k" data-k="${c}">${shift?c.toUpperCase():c}</div>`}}
buildKbd();
$("kbd").addEventListener("mousedown",e=>{e.preventDefault();const t=e.target.closest("[data-k]");if(!t)return;const a=document.activeElement;if(!a||!["in-name","in-note"].includes(a.id))return;
 const c=t.dataset.k;if(c==="shift"){shift=!shift;buildKbd();return}
 if(c==="ret"){a.blur();hideKbd();return}
 if(c==="bs")a.value=a.value.slice(0,-1);else{a.value+=shift?c.toUpperCase():c;if(shift){shift=false;buildKbd()}}
 a.dispatchEvent(new Event("input",{bubbles:true}))});
function showKbd(){if(openId!=="create")return;$("kbd").classList.add("on");$("s-create").classList.add("kb")}
function hideKbd(){$("kbd").classList.remove("on");$("s-create").classList.remove("kb")}
$("phone").addEventListener("mousedown",e=>{if(!e.target.closest(".kbd,.sheet input,.sheet textarea")&&$("kbd").classList.contains("on")){hideKbd();document.activeElement&&document.activeElement.blur()}});

function togglePanel(){$("panel").classList.toggle("open")}
function resetAll(){S=fresh();closeSheet();paintHearts();setTab("home");$("toast").classList.remove("on");syncForm();renderSteps();renderWL();$("home").querySelector(".content").scrollTop=0}

/* ================= v2: detail page, add wish, share ================= */
const SHEETS=["create","occasion","date","pick","menu","share","confirm"];
const GLOBE='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>';
const LOCK='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const PALS=[{n:"Perez Sam",s:"@perezm · +233 55 94 11 901",img:"assets/png-24.png",g:1,t:"pub"},{n:"Ama Arthur",s:"+233 55 94 11 901",img:"assets/png-25.png",g:1,t:"close"},{n:"Priscilla Martins",s:"priscillaMat@gmail.com",img:"assets/png-26.png",t:"pub"}];
const GEN=[{n:"Perez Sam",s:"+233 55 94 11 901",i:"PS",c:"#FF8A25",t:"pub"},{n:"Ama Arthur",s:"+233 55 94 11 901",i:"AA",c:"#1CC4E8",t:"close"},{n:"Priscilla Martins",s:"priscillaMat@gmail.com",i:"PM",c:"#2B35E8",t:"pub"},{n:"Kofi Mensah",s:"+233 24 410 2290",i:"KM",c:"#9B2FC9",t:"close"}];
const WNOTE="Not part of this prototype";
Object.assign(GIFTS.b1,{bg:"#FCE5FF",price:"280",by:"La Fleur Floral Boutique",rate:"4.6"});
Object.assign(GIFTS.b2,{bg:"#E2FFF0",price:"280",by:"La Fleur Floral Boutique",rate:"4.6"});
Object.assign(GIFTS,{
 b3:{name:"Premium Flower Bouquet",img:"assets/p-black-box.png",bg:"#E6F8FF",price:"280",pre:"Curated By",by:"Moët & Chandon",rate:"4.6",tag:["same","Same Day"]},
 b4:{name:"Luxury Chocolate Collection",img:"assets/p-chocolates.png",bg:"#D2D2D2",price:"280",by:"Sweet Art Chocolaterie",rate:"4.8",tag:["same","Same Day"]},
 b5:{name:"Spa Escape Package",img:"assets/p-voucher.png",bg:"#FFE3EC",price:"280",by:"Kempinski Hotel Gold Coast",rate:"4.6",tag:["same","Same Day"]},
 b6:{name:"Birthday Combo Treat",img:"assets/p-gift-box.png",bg:"#E4FFF0",price:"85",by:"Pizza Inn Ghana",rate:"4.8",tag:["inst","Instant Delivery"]},
 b7:{name:"Ride Credits Voucher",img:"assets/p-ride-credits.png",full:true,bg:"#F0455F",price:"50",by:"Bolt Ghanast City",rate:"4.6",tag:["same","Same Day"]},
 b8:{name:"Movie Night Experience",img:"assets/p-movie-night.png",full:true,bg:"#FFE6EE",price:"180",by:"Silverbird Cinemas",rate:"4.9",tag:["same","Same Day"]}});
const HOME_IDS=["b1","b2","b3","b4","b5","b6","b7","b8"];
const BOLT_SVG='<svg width="11" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z"/></svg>';

function blankForm(){return{name:"",occ:null,date:null,time:"09:41",note:""}}
function blankAW(){return{name:"",price:"",qty:1,details:"",link:"",vis:"public",img:null}}
function fresh(){return{lists:[],pending:null,form:blankForm(),cur:null,view:"home",cal:null,done:new Set(),hearts:{},detail:null,dtab:"overview",wf:"all",pf:"all",editIdx:null,seq:0,aw:blankAW(),delArm:false,shareIdx:null}}
function renderSteps(){const n=[...Array(STEPS.length).keys()].find(i=>!S.done.has(i));$("steps").innerHTML=STEPS.map((t,i)=>`<li class="${S.done.has(i)?'done':i===n?'now':''}"><i>${S.done.has(i)?'✓':i+1}</i>${t}</li>`).join("")}
const thumb=id=>GIFTS[id].img?`<img src="${GIFTS[id].img}" alt="">`:`<span style="font-size:22px">🎁</span>`;
const daysTo=l=>l.date?Math.max(0,Math.ceil((l.date-new Date().setHours(0,0,0,0))/864e5)):0;

/* ---- toast (emoji fallback) ---- */
function toast(html,id,change){const t=$("toast");t.innerHTML=(id?(GIFTS[id].img?`<img src="${GIFTS[id].img}" alt="">`:`<span style="flex:0;font-size:24px">🎁</span>`):"")+`<span>${html}</span>`+(change?`<a onclick="openPicker('${id}')">Change</a>`:"");t.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("on"),4200)}

/* ---- views ---- */
function applyView(){["home","wishlists","detail","addwish"].forEach(id=>$(id).classList.toggle("hidden",id!==S.view));
 $("nav").classList.toggle("hidden",S.view==="detail"||S.view==="addwish");
 document.querySelectorAll("#nav button").forEach(b=>b.classList.toggle("on",b.dataset.t===(S.view==="home"?"home":"wishlists")&&b.dataset.t!=="x"))}
function setTab(t){S.view=t;applyView();if(t==="wishlists"){renderWL();mark(5)}}
function openDetail(i){S.detail=i;S.dtab="overview";S.wf="all";S.pf="all";S.view="detail";applyView();renderDetail();mark(6)}
function backToList(){S.view="wishlists";applyView();renderWL()}
function goBrowse(){setTab("home")}

/* ---- sheets ---- */
function openSheet(n){SHEETS.forEach(k=>$("s-"+k).classList.remove("on","kb"));hideKbd();$("scrim").classList.add("on");$("s-"+n).classList.add("on");openId=n;
 if(n==="create")setCreateMode();
 if(n==="occasion"){$("occ-q").value="";renderOcc()}
 if(n==="date")renderCal();
 if(n==="menu"){S.delArm=false;renderMenu()}
 if(n==="share")renderShare()}
function closeSheet(){SHEETS.forEach(k=>$("s-"+k).classList.remove("on","kb"));$("scrim").classList.remove("on");hideKbd();openId=null;if(document.activeElement)document.activeElement.blur()}
function setCreateMode(){const e=S.editIdx!=null;$("cr-title").textContent=e?"Edit Wishlist":"Create Wishlist";$("b-create").textContent=e?"Save Changes":"Create"}

/* ---- hearts / create (overrides) ---- */
function toggleHeart(id){
 const el=$("h-"+id);el.classList.remove("pop");void el.offsetWidth;el.classList.add("pop");
 if(S.hearts[id]){const sn=snapRemove(id);S.lists.forEach(l=>l.items=l.items.filter(x=>x!==id));S.hearts[id]=false;el.classList.remove("on");return toast("Removed from wishlist",id,false,sn)}
 mark(0);
 if(!S.lists.length){S.pending=id;S.editIdx=null;S.form=blankForm();syncForm();openSheet("create")}
 else{const l=S.lists[S.cur??0];l.items.push(id);S.hearts[id]=true;el.classList.add("on");toast(`Saved to <b>${esc(l.name)}</b>`,id,true)}
}
function createWishlist(){
 const name=S.form.name.trim();
 if(!name){const f=$("f-name");f.classList.add("err","shake");$("c-name").textContent="Give your wishlist a name";$("c-name").classList.add("e");setTimeout(()=>f.classList.remove("shake"),400);$("in-name").focus();return}
 if(S.editIdx!=null){const l=S.lists[S.editIdx];Object.assign(l,{name,occ:S.form.occ,date:S.form.date,time:S.form.time,note:S.form.note});S.editIdx=null;closeSheet();renderDetail();setTimeout(()=>toast("Wishlist updated"),300);return}
 S.lists.push({name,occ:S.form.occ,date:S.form.date,time:S.form.time,note:S.form.note,items:S.pending?[S.pending]:[],pals:false,pub:true,link:true,close:false,surprise:true,slug:"pr_"+Math.random().toString(36).slice(2,7)});
 S.cur=S.lists.length-1;
 if(S.pending){S.hearts[S.pending]=true;paintHearts();const id=S.pending;S.pending=null;closeSheet();setTimeout(()=>toast(`Saved to <b>${esc(name)}</b>`,id,true),350)}else closeSheet();
 mark(4);renderWL();
}
function newFromTab(){S.pending=null;S.editIdx=null;S.form=blankForm();syncForm();openSheet("create")}
function newFromPicker(){newFromTab()}
function openEdit(){const l=S.lists[S.detail];S.editIdx=S.detail;S.pending=null;S.form={name:l.name,occ:l.occ,date:l.date,time:l.time,note:l.note};syncForm();openSheet("create")}

/* ---- wishlists list ---- */
function renderWL(){
 const tiles=S.lists.map((l,i)=>{const im=l.items;
  const cells=[0,1,2,3].map(k=>`<div class="${im[k]?'f':''}">${im[k]?thumb(im[k]):""}</div>`).join("");
  return`<div style="cursor:pointer" onclick="openDetail(${i})"><div class="wlt">${cells}<span class="sh" onclick="event.stopPropagation();openShare(${i})"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8"/></svg></span></div>
  <div class="wlm">${esc(l.name)}<small><span><b>${l.items.length}</b> Wish${l.items.length===1?"":"es"}</span>•<span><b>${daysTo(l)}</b>d</span>${l.pub?'<svg width="16" height="16" viewBox="0 0 24 24" fill="#555"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2c3.500 3 3.500 17 0 20M12 2c-3.500 3-3.500 17 0 20" stroke="#fff" stroke-width="1.500" fill="none"/></svg>':'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#555" stroke-width="2"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'}</small></div></div>`}).join("");
 $("wlg").innerHTML=tiles+`<button class="wlnew" onclick="newFromTab()"><i><svg width="16" height="16" viewBox="0 0 16 16"><path d="M8 2v12M2 8h12" stroke="#96008A" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg></i>Create New Wishlist</button>`}

/* ---- detail ---- */
const dateTxt=l=>l.date?`${MN[l.date.getMonth()].slice(0,3)} ${l.date.getDate()}`:"";
function renderDetail(){const l=S.lists[S.detail];if(!l)return;const n=l.items.length;
 $("d-title").textContent=l.name;
 $("d-meta").innerHTML=`<span><b>${n}</b> Wish</span><i></i><span><b>${daysTo(l)}</b>d</span><i></i>${l.pub?GLOBE:LOCK}`;
 const T=[["overview","Overview",0],["wishes","Wishes",n],["people","People",l.pals?12:0]];
 $("d-tabs").innerHTML=T.map(([k,t,c])=>`<button class="${S.dtab===k?'on':''}" onclick="setDTab('${k}')">${t}${c?`<em>${c}</em>`:""}</button>`).join("")+(S.dtab!=="overview"?`<button class="srch" onclick="toast(WNOTE)" aria-label="Search"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#777" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></button>`:"");
 $("d-body").innerHTML=S.dtab==="overview"?ovHTML(l):S.dtab==="wishes"?wishesHTML(l):peopleHTML(l)}
function setDTab(k){S.dtab=k;renderDetail();$("d-body").scrollTop=0}

function ovHTML(l){const n=l.items.length,goal=3,pct=Math.min(100,Math.round(n/goal*100)),left=Math.max(0,goal-n);
 const occ=l.date?` · Occasion on ${dateTxt(l)}`:" · No date set";
 const txt=left?`<b>${left}</b> more wish${left===1?"":"es"} left${occ}`:`<b>Wishlist complete</b> 🎉${occ}`;
 const chart=n?`<svg viewBox="0 0 360 90" preserveAspectRatio="none"><defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#22B35A" stop-opacity=".18"/><stop offset="1" stop-color="#22B35A" stop-opacity="0"/></linearGradient></defs><path d="M0 52 L70 52 L96 20 L116 52 L170 52 L200 66 L246 66 L268 46 L360 46 L360 90 L0 90Z" fill="url(#cg)"/><path d="M0 52 L70 52 L96 20 L116 52 L170 52 L200 66 L246 66 L268 46 L360 46" fill="none" stroke="#22B35A" stroke-width="1.4"/></svg>`:`<svg viewBox="0 0 360 90" preserveAspectRatio="none"><defs><linearGradient id="cg0" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#22B35A" stop-opacity=".12"/><stop offset="1" stop-color="#22B35A" stop-opacity="0"/></linearGradient></defs><rect y="40" width="360" height="50" fill="url(#cg0)"/><path d="M0 40 H360" stroke="#C8EDD6" stroke-width="1"/></svg>`;
 const ctry=n?`<div class="ctry"><div><span class="vb"><i style="height:100%"></i></span><small><span class="flag gh"></span>Ghana<b>8 opens</b></small></div><div><span class="vb"><i style="height:38%"></i></span><small><span class="flag ng"></span>Nigeria<b>3</b></small></div><div><span class="vb"><i style="height:12%"></i></span><small><span class="flag us"></span>USA<b>1</b></small></div></div>`:"";
 const note=n?`<div class="note"><h4>Your Wishlist Note<button onclick="editNote()" aria-label="Edit note"><svg width="26" height="26" viewBox="0 0 26 26" fill="#4a4a3a"><path d="m6 15.500 8.500-8.500 3.500 3.500L9.500 19H6v-3.500ZM15.800 5.700l1.200-1.200a2 2 0 0 1 2.800 0l.7.700a2 2 0 0 1 0 2.800l-1.200 1.200-3.500-3.500Z"/><rect x="3" y="22" width="20" height="2" rx="1"/></svg></button></h4><div class="nt" id="nt">${esc(l.note||"")}</div></div>`:"";
 return`<div class="dcard"><div class="stats"><div><b>${n?12:0}</b><span>Opens</span></div><div><b>${l.pals?5:0}</b><span>Pals</span></div><div><b>${n?3:0}</b><span>Countries</span></div></div>
 <div class="comp"><div class="r"><span>Wishlist Completion</span><em>${pct}%</em></div><div class="bar"><i style="width:${pct}%"></i></div><p>${txt}</p></div></div>
 <div class="dcard chartc"><p><b>${n?5:0}</b> Open In The Last <b>30</b> Days</p>${chart}${ctry}</div>${note}`}
function editNote(){const e=$("nt");e.contentEditable="true";e.focus();e.onblur=()=>{e.contentEditable="false";S.lists[S.detail].note=e.innerText.trim()}}

function wishesHTML(l){const n=l.items.length;
 if(!n){const o=l.occ?l.occ[0]:null;return`<div class="emp"><img src="assets/png-27.png" alt=""><h3>Perfect For Your ${o?esc(o):"Special Day"}</h3><p>Celebrate your special day with gifts and experiences tailored to your ${o?esc(o.toLowerCase())+" ":""}wishlist.</p></div>`}
 const seg=[["all","All Gifts"],["received","Received"],["pending","Pending"]];
 const list=S.wf==="received"?[]:l.items;
 const cards=list.map(id=>{const g=GIFTS[id];return`<div class="wc" data-id="${id}"><div class="im" style="background:${g.bg}">${g.img?`<img src="${g.img}" alt="">`:`<span class="em">🎁</span>`}<button class="heart on" onclick="removeWish('${id}')" aria-label="Remove">${document.getElementById("h-b1").innerHTML}</button></div>
  <div class="by">${g.custom?"Your own wish":`From <b>${esc(g.by)}</b>`}</div><div class="nm">${esc(g.name)}</div><div class="pr">${g.price?`<b>₵${esc(String(g.price))}</b>`:""}${g.custom?(g.qty>1?`<span>· Qty ${g.qty}</span>`:""):`${g.tag?`·<em class="${g.tag[0]}">⚡ ${g.tag[1]}</em>`:""}·<span>★ ${g.rate}</span>`}</div></div>`}).join("");
 return`<div class="seg">${seg.map(([k,t])=>`<button class="${S.wf===k?'on':''}" onclick="S.wf='${k}';renderDetail()">${t}</button>`).join("")}</div>`+(list.length?`<div class="wg">${cards}</div>`:`<div class="emp" style="padding-top:60px"><h3 style="font-size:19px">Nothing here yet</h3><p>Gifts your pals buy for you will show up here.</p></div>`)}
function removeWish(id){const l=S.lists[S.detail];const sn=snapRemove(id);l.items=l.items.filter(x=>x!==id);S.hearts[id]=false;paintHearts();renderDetail();toast("Removed from wishlist",id,false,sn)}

function peopleHTML(l){
 if(!l.pals){const ic=(c,p)=>`<span class="ic"><svg width="24" height="24" viewBox="0 0 24 24" fill="${c}">${p}</svg></span>`;
  const row=(i,t,s)=>`<button class="crow" onclick="addPals()">${i}<div><b>${t}</b><small>${s}</small></div><svg class="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#444" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg></button>`;
  return`<div class="circle"><h3>Your Gifting Circle Starts Here</h3><p>Add the people you love to celebrate, surprise, and remember.</p><div class="dcard" style="padding:2px 0">${row(ic("#0F4D22",'<path d="M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6V3Zm6 4.500a2.200 2.200 0 1 0 0 4.400 2.200 2.200 0 0 0 0-4.400ZM8.500 16c0-1.800 1.600-2.800 3.500-2.800s3.500 1 3.500 2.800ZM4 6h2v2H4Zm0 5h2v2H4Zm0 5h2v2H4Z"/>'),"Import Contacts","Find friends and family from your phone.")}${row(ic("#6A0F45",'<circle cx="12" cy="12" r="10"/><path d="M7.500 10h6M7.500 13h4" stroke="#fff" stroke-width="1.600" stroke-linecap="round"/>'),"Find by Username","Search for people already on Giftpal.")}${row(ic("#0F4D22",'<path d="m3 11 18-8-6 18-3.500-7.500L3 11Zm8.500 2.500L21 3"/>'),"Invite Someone","Send an invitation via SMS or email.")}</div></div>`}
 const f=S.pf,m=x=>f==="all"||x.t===f;
 const seg=[["all","All Pals",12],["pub","Public",8],["close","Close Circle",4]];
 const rcv='<span class="rcv"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13V8l8-4 8 4v5M4 13l8 4 8-4M4 13v5l8 4 8-4v-5"/></svg></span>';
 const a=PALS.filter(m).map(p=>`<div class="pr2"><img class="a" src="${p.img}" alt=""><div><b>${p.n}</b><small>${p.s}</small></div>${p.g?rcv:""}</div>`).join("");
 const g=GEN.filter(m).map(p=>`<div class="pr2"><span class="ini" style="background:${p.c}">${p.i}</span><div><b>${p.n}</b><small>${p.s}</small></div></div>`).join("");
 return`<div class="seg">${seg.map(([k,t,c])=>`<button class="${f===k?'on':''}" onclick="S.pf='${k}';renderDetail()">${t}<em>${c}</em></button>`).join("")}</div>${a?`<div class="sec2">From your pals</div>${a}`:""}${g?`<div class="sec2">General</div>${g}`:""}`}
function addPals(){S.lists[S.detail].pals=true;renderDetail();toast("12 people added to your circle")}

/* ---- options menu ---- */
function renderMenu(){const l=S.lists[S.detail];if(!l)return;
 const ic=p=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="#555">${p}</svg>`;
 const rows=[
  [`<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M17.5 18.334H2.5C2.15833 18.334 1.875 18.0507 1.875 17.709C1.875 17.3673 2.15833 17.084 2.5 17.084H17.5C17.8417 17.084 18.125 17.3673 18.125 17.709C18.125 18.0507 17.8417 18.334 17.5 18.334Z" fill="black" fill-opacity="0.6"/><path d="M15.8495 2.90005C14.2328 1.28338 12.6495 1.24172 10.9912 2.90005L9.98283 3.90838C9.89949 3.99172 9.86616 4.12505 9.89949 4.24172C10.5328 6.45005 12.2995 8.21672 14.5078 8.85005C14.5412 8.85838 14.5745 8.86672 14.6078 8.86672C14.6995 8.86672 14.7828 8.83338 14.8495 8.76672L15.8495 7.75838C16.6745 6.94172 17.0745 6.15005 17.0745 5.35005C17.0828 4.52505 16.6828 3.72505 15.8495 2.90005Z" fill="black" fill-opacity="0.6"/><path d="M13.007 9.60768C12.7653 9.49101 12.532 9.37435 12.307 9.24102C12.1236 9.13268 11.9486 9.01602 11.7736 8.89102C11.632 8.79935 11.4653 8.66602 11.307 8.53268C11.2903 8.52435 11.232 8.47435 11.1653 8.40768C10.8903 8.17435 10.582 7.87435 10.307 7.54102C10.282 7.52435 10.2403 7.46602 10.182 7.39102C10.0986 7.29102 9.95697 7.12435 9.83197 6.93268C9.73197 6.80768 9.6153 6.62435 9.50697 6.44102C9.37364 6.21602 9.25697 5.99102 9.1403 5.75768C8.98734 5.4299 8.55713 5.33253 8.30135 5.5883L3.6153 10.2743C3.50697 10.3827 3.40697 10.591 3.38197 10.7327L2.93197 13.9243C2.84864 14.491 3.00697 15.0243 3.35697 15.3827C3.65697 15.6743 4.07364 15.8327 4.52364 15.8327C4.62364 15.8327 4.72364 15.8243 4.82364 15.8077L8.02364 15.3577C8.17364 15.3327 8.38197 15.2327 8.48197 15.1243L13.1758 10.4306C13.4264 10.1799 13.3322 9.74863 13.007 9.60768Z" fill="black" fill-opacity="0.6"/></svg>`,"Edit Details","openEdit()"],
  [ic('<path d="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8" fill="none" stroke="#555" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"/>'),"Share","openShare()"],
  [`<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M18.3489 14.0169L15.7406 7.91689C15.2656 6.80022 14.5572 6.16689 13.7489 6.12522C12.9489 6.08355 12.1739 6.64189 11.5822 7.70855L9.99889 10.5502C9.66556 11.1502 9.19056 11.5086 8.67389 11.5502C8.14889 11.6002 7.62389 11.3252 7.19889 10.7836L7.01556 10.5502C6.42389 9.80855 5.69056 9.45022 4.94056 9.52522C4.19056 9.60022 3.54889 10.1169 3.12389 10.9586L1.68223 13.8336C1.16556 14.8752 1.21556 16.0836 1.82389 17.0669C2.43223 18.0502 3.49056 18.6419 4.64889 18.6419H15.2822C16.3989 18.6419 17.4406 18.0836 18.0572 17.1502C18.6906 16.2169 18.7906 15.0419 18.3489 14.0169Z" fill="black" fill-opacity="0.6"/><path d="M5.80885 6.98294C7.36446 6.98294 8.62552 5.72188 8.62552 4.16628C8.62552 2.61067 7.36446 1.34961 5.80885 1.34961C4.25325 1.34961 2.99219 2.61067 2.99219 4.16628C2.99219 5.72188 4.25325 6.98294 5.80885 6.98294Z" fill="black" fill-opacity="0.6"/></svg>`,"Share As Picture","soon()"],
  [`<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M11.2929 16.8009C11.0763 16.8926 10.8429 16.9759 10.5929 17.0592L9.27626 17.4926C5.96793 18.5592 4.22626 17.6676 3.15126 14.3592L2.08459 11.0676C1.01793 7.75924 1.90126 6.00924 5.20959 4.94258L6.49293 4.51758C6.33459 4.91758 6.20126 5.37591 6.07626 5.89258L5.25959 9.38424C4.34293 13.3092 5.68459 15.4759 9.60959 16.4092L11.0096 16.7426C11.1013 16.7676 11.2013 16.7842 11.2929 16.8009Z" fill="black" fill-opacity="0.6"/><path d="M14.3098 2.67444L12.9181 2.34944C10.1348 1.6911 8.47645 2.23277 7.50145 4.24944C7.25145 4.75777 7.05145 5.37444 6.88479 6.08277L6.06812 9.57444C5.25145 13.0578 6.32645 14.7744 9.80145 15.5994L11.2015 15.9328C11.6848 16.0494 12.1348 16.1244 12.5515 16.1578C15.1515 16.4078 16.5348 15.1911 17.2348 12.1828L18.0515 8.69944C18.8681 5.2161 17.8015 3.4911 14.3098 2.67444Z" fill="black" fill-opacity="0.6"/></svg>`,"Preview","openPreview()"],
  [`<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M14.9988 4.99935C14.4905 4.99935 14.0238 4.70768 13.7905 4.25768L13.1905 3.04935C12.8072 2.29102 11.8072 1.66602 10.9572 1.66602H9.04884C8.1905 1.66602 7.1905 2.29102 6.80717 3.04935L6.20717 4.25768C5.97384 4.70768 5.50717 4.99935 4.99884 4.99935C3.1905 4.99935 1.75717 6.52435 1.87384 8.32435L2.30717 15.2077C2.40717 16.9243 3.33217 18.3327 5.63217 18.3327H14.3655C16.6655 18.3327 17.5822 16.9243 17.6905 15.2077L18.1238 8.32435C18.2405 6.52435 16.8072 4.99935 14.9988 4.99935ZM8.74884 6.04102H11.2488C11.5905 6.04102 11.8738 6.32435 11.8738 6.66602C11.8738 7.00768 11.5905 7.29102 11.2488 7.29102H8.74884C8.40717 7.29102 8.12384 7.00768 8.12384 6.66602C8.12384 6.32435 8.40717 6.04102 8.74884 6.04102ZM9.99884 15.0993C8.44884 15.0993 7.18217 13.841 7.18217 12.2827C7.18217 10.7243 8.4405 9.46602 9.99884 9.46602C11.5572 9.46602 12.8155 10.7243 12.8155 12.2827C12.8155 13.841 11.5488 15.0993 9.99884 15.0993Z" fill="black" fill-opacity="0.6"/></svg>`,"Change Cover Photo","soon()"]];
 $("menu-list").innerHTML=rows.map(r=>`<button class="mrow2" onclick="${r[2]}">${r[0]}${r[1]}</button>`).join("")+
 `<div class="mrow2">${`<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M10.0033 20C8.62111 20 7.32111 19.7378 6.10333 19.2133C4.8863 18.6881 3.82741 17.9756 2.92667 17.0756C2.02593 16.1756 1.31296 15.1178 0.787778 13.9022C0.262593 12.6867 0 11.387 0 10.0033C0 8.61963 0.262593 7.31963 0.787778 6.10333C1.31222 4.8863 2.0237 3.82741 2.92222 2.92667C3.82074 2.02593 4.87889 1.31296 6.09667 0.787778C7.31445 0.262593 8.61444 0 9.99667 0C11.3789 0 12.6789 0.262593 13.8967 0.787778C15.1137 1.31222 16.1726 2.02407 17.0733 2.92333C17.9741 3.82259 18.687 4.88074 19.2122 6.09778C19.7374 7.31481 20 8.61444 20 9.99667C20 11.3789 19.7378 12.6789 19.2133 13.8967C18.6889 15.1144 17.9763 16.1733 17.0756 17.0733C16.1748 17.9733 15.117 18.6863 13.9022 19.2122C12.6874 19.7381 11.3878 20.0007 10.0033 20ZM10 18.8889C12.4815 18.8889 14.5833 18.0278 16.3056 16.3056C18.0278 14.5833 18.8889 12.4815 18.8889 10C18.8889 9.87037 18.8878 9.73963 18.8856 9.60778C18.8833 9.47593 18.8752 9.34963 18.8611 9.22889C18.8115 9.72296 18.6152 10.1319 18.2722 10.4556C17.9285 10.7785 17.5074 10.94 17.0089 10.94H14.1878C13.6707 10.94 13.2281 10.7563 12.86 10.3889C12.4919 10.0215 12.3078 9.57963 12.3078 9.06333V8.12444H8.54667V6.24667C8.54667 5.73037 8.73111 5.28667 9.1 4.91556C9.46815 4.54444 9.91074 4.35889 10.4278 4.35889H11.3678V3.50333C11.3678 2.96407 11.5441 2.53963 11.8967 2.23C12.2493 1.92037 12.6704 1.74185 13.16 1.69444C12.6615 1.50185 12.1504 1.35667 11.6267 1.25889C11.103 1.16111 10.5607 1.11185 10 1.11111C7.51852 1.11111 5.41667 1.97222 3.69444 3.69444C1.97222 5.41667 1.11111 7.51852 1.11111 10V10.3211C1.11111 10.4204 1.11852 10.527 1.13333 10.6411H6.11111C7.16296 10.6411 8.05259 11.0052 8.78 11.7333C9.50815 12.4607 9.87222 13.347 9.87222 14.3922V15.3422H7.05111V18.3756C7.50741 18.54 7.9837 18.6667 8.48 18.7556C8.9763 18.8444 9.48296 18.8889 10 18.8889Z" fill="black" fill-opacity="0.6"/></svg>`}Keep Wishlist Public<button class="sw ${l.pub?'on':''}" onclick="togglePub()" aria-label="Public"></button></div>`+
 `<button class="mrow2 del" onclick="armDelete()"><svg width="22" height="22" viewBox="0 0 24 24" fill="#F0283C"><path d="M9 3h6l1 2h4v2H4V5h4l1-2ZM6 9h12l-1 11H7L6 9Z"/></svg>${S.delArm?"Tap again to delete this wishlist":"Delete"}</button>`}
function soon(){closeSheet();setTimeout(()=>toast(WNOTE),250)}
function togglePub(){const l=S.lists[S.detail];l.pub=!l.pub;renderMenu();renderDetail()}
function armDelete(){if(!S.delArm){S.delArm=true;renderMenu();return}
 const l=S.lists[S.detail];l.items.forEach(id=>S.hearts[id]=false);S.lists.splice(S.detail,1);S.cur=S.lists.length?0:null;paintHearts();closeSheet();backToList();setTimeout(()=>toast("Wishlist deleted"),250)}

/* ---- share ---- */
function shareList(){return S.lists[S.shareIdx??S.detail]}
function openShare(i){S.shareIdx=(typeof i==="number")?i:S.detail;openSheet("share");mark(8)}
function shareUrl(){return"giftpal.co/w/"+shareList().slug}
function renderShare(){const l=shareList();$("sh-url").textContent=shareUrl();
 const row=(k,t,d)=>`<div class="tgr"><div style="flex:1"><b>${t}</b><small>${d}</small></div><button class="sw ${l[k]?'on':''}" onclick="tgl('${k}')" aria-label="${t}"></button></div>`;
 $("sh-tg").innerHTML=row("link","Share Link","Anyone with the link sees your public wishes.")+row("close","Close Circle","Give your inner circle a code to see the wishes you keep just for them.")+row("surprise","Keep It A Surprise","You’ll hear when a friend buys you something, but not what.")}
function tgl(k){const l=shareList();l[k]=!l[k];renderShare()}
function doCopy(){const u="https://"+shareUrl();try{navigator.clipboard&&navigator.clipboard.writeText(u)}catch(e){}
 const s=$("sh-copy").querySelector("span");s.textContent="Copied";setTimeout(()=>s.textContent="Copy",1600);toast("Link copied")}
function doShare(){const u="https://"+shareUrl();if(navigator.share)navigator.share({title:shareList().name,url:u}).catch(()=>{});else doCopy()}
function doWhatsApp(){const l=shareList();window.open("https://wa.me/?text="+encodeURIComponent(`Here’s my ${l.name} on GiftPal 🎁 https://${shareUrl()}`),"_blank")}

/* ---- add your own wish ---- */
function openAddWish(){S.aw=blankAW();S.view="addwish";applyView();syncAW();0}
function awBack(){S.view="detail";applyView()}
function syncAW(){const a=S.aw;$("aw-name").value=a.name;$("aw-price").value=a.price;$("aw-det").value=a.details;$("aw-link").value=a.link;$("aw-qty").textContent=a.qty;
 $("aw-nf").classList.remove("err");$("aw-spin").innerHTML="";
 const p=$("aw-photo");if(a.img){p.style.backgroundImage=`url(${a.img})`;p.innerHTML=""}else{p.style.backgroundImage="";p.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="#444"><circle cx="9" cy="8" r="3.2"/><path d="M2.500 20c0-4 3-6.500 6.500-6.500s6.500 2.500 6.500 6.500Z"/><path d="m13 20 4-6.500 4.500 6.500Z"/></svg>'}
 const V=[["public","Public","Anyone with link",'<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.200"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" fill="none" stroke="currentColor" stroke-width="2"/>'],["close","Close Circle","Invite code only",'<circle cx="9" cy="8" r="3.200" fill="currentColor"/><path d="M3 19c0-3.500 2.500-5.500 6-5.500s6 2 6 5.500Z" fill="currentColor"/><circle cx="17" cy="9" r="2.500" fill="currentColor"/><path d="M16 14c3 0 5 1.500 5 5h-4" fill="currentColor"/>'],["private","Private","Only You",'<rect x="5" y="11" width="14" height="9.500" rx="2.500" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.200"/>']];
 $("aw-vis").innerHTML=V.map(v=>`<button class="vb2 ${a.vis===v[0]?'on':''}" onclick="S.aw.vis='${v[0]}';syncVis()"><svg width="24" height="24" viewBox="0 0 24 24">${v[3]}</svg><b>${v[1]}</b><small>${v[2]}</small></button>`).join("")}
function syncVis(){[...$("aw-vis").children].forEach((b,i)=>b.classList.toggle("on",["public","close","private"][i]===S.aw.vis))}
function qtyStep(d){S.aw.qty=Math.max(1,Math.min(99,S.aw.qty+d));$("aw-qty").textContent=S.aw.qty}
["aw-name","aw-price","aw-det"].forEach((id,i)=>$(id).addEventListener("input",e=>{const k=["name","price","details"][i];S.aw[k]=e.target.value;if(k==="name")$("aw-nf").classList.remove("err")}));
$("aw-file").addEventListener("change",e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{S.aw.img=r.result;syncAW();$("aw-name").value=S.aw.name};r.readAsDataURL(f)});
let lt;$("aw-link").addEventListener("input",e=>{S.aw.link=e.target.value;clearTimeout(lt);const v=e.target.value.trim();
 if(v.length<6){$("aw-spin").innerHTML="";return}
 $("aw-spin").innerHTML='<div class="spin"></div>';
 lt=setTimeout(()=>{$("aw-spin").innerHTML="";$("cf-url").textContent=v;e.target.blur();openSheet("confirm")},1300)});
function confirmGift(){const g=GIFTS.b1;S.aw.name=g.name;S.aw.price=g.price;S.aw.img=g.img;syncAW();closeSheet()}
function submitWish(){const a=S.aw;if(!a.name.trim()){const f=$("aw-nf");f.classList.add("err","shake");setTimeout(()=>f.classList.remove("shake"),400);$("aw-name").focus();return}
 const l=S.lists[S.detail];const id="w"+(++S.seq);GIFTS[id]={name:a.name.trim(),img:a.img,bg:"#F4EFF8",price:a.price?String(a.price).replace(/[^\d.,]/g,""):"",qty:a.qty,custom:true,vis:a.vis};
 l.items.push(id);S.dtab="wishes";S.view="detail";applyView();renderDetail();mark(7);setTimeout(()=>toast(`Added to <b>${esc(l.name)}</b>`,id),250)}

function resetAll(){S=fresh();Object.keys(GIFTS).filter(k=>k[0]==="w").forEach(k=>delete GIFTS[k]);closeSheet();paintHearts();setTab("home");$("toast").classList.remove("on");syncForm();renderSteps();renderWL();$("home").querySelector(".content").scrollTop=0}

function paintHearts(){Object.keys(GIFTS).forEach(id=>{const e=$("h-"+id);if(e)e.classList.toggle("on",!!S.hearts[id])})}

/* ---- required-field gating ---- */
function gateCreate(){const b=$("b-create");if(b)b.disabled=!$("in-name").value.trim()}
function gateDate(){const b=$("b-date");if(b)b.disabled=!S.form.date}
function gateWish(){const b=$("b-wish");if(b)b.disabled=!(S.aw.name.trim()&&parseFloat(String(S.aw.price).replace(/,/g,""))>0)}
$("in-name").addEventListener("input",gateCreate);
["aw-name","aw-price"].forEach(id=>$(id).addEventListener("input",gateWish));
const _updCounts=updCounts;updCounts=function(){_updCounts();gateCreate()};
const _syncAW=syncAW;syncAW=function(){_syncAW();gateWish()};
const _pickDay=pickDay;pickDay=function(y,m,d){_pickDay(y,m,d);gateDate()};
const _renderCal=renderCal;renderCal=function(){_renderCal();gateDate()};
const _confirmGift=confirmGift;confirmGift=function(){_confirmGift();gateWish()};
function saveDate(){if(!S.form.date)return;S.form.time=$("in-time").value||"09:41";syncForm();mark(3);openSheet("create")}
function createWishlistGuard(){if(!S.form.name.trim())return;createWishlist()}


/* ---- keep the whole Note container above the keyboard ---- */
function revealNote(){const g=$("g-note"),b=g&&g.closest(".sh-b");if(!g||!b)return;
 const r=document.documentElement,sc=r.classList.contains("m")?1:(parseFloat(getComputedStyle(r).getPropertyValue("--s"))||1);
 const d=(g.getBoundingClientRect().bottom-b.getBoundingClientRect().bottom)/sc+10;
 if(d>0)b.scrollBy({top:d,behavior:"smooth"})}
$("in-note").addEventListener("focus",()=>{setTimeout(revealNote,120);setTimeout(revealNote,380)});
if(window.visualViewport)visualViewport.addEventListener("resize",()=>{if(document.activeElement===$("in-note"))setTimeout(revealNote,60)});


/* ---- "something just happened" dot on the Wishlists tab ---- */
function setDot(v){S.dot=v;const d=$("wl-dot");if(d)d.classList.toggle("on",!!v)}
const totalItems=()=>S.lists.reduce((n,l)=>n+l.items.length,0);
const _cw2=createWishlist;createWishlist=function(){const n=S.lists.length,v=S.view;_cw2();if(S.lists.length>n&&v==="home")setDot(true)};
const _th=toggleHeart;toggleHeart=function(id){const a=totalItems(),n=S.lists.length;_th(id);if((totalItems()>a)&&S.lists.length===n&&S.view==="home")setDot(true)};
const _mt=moveTo;moveTo=function(i){_mt(i);if(S.view==="home")setDot(true)};
const _st=setTab;setTab=function(t){_st(t);if(t==="wishlists")setDot(false)};
const _ra=resetAll;resetAll=function(){_ra();setDot(false)};


/* ---- empty-state carousel: items drift left -> right, get checked, next one arrives ---- */
const WIT=[["laptop","assets/png-28.png",104],["glasses","assets/png-29.png",100],["airpods","assets/png-30.png",92]];
const WN=6,WPITCH=179;let wStep=0,wT=[],wCards=[],wRun=false;
function buildCar(){const c=$("wcar");c.innerHTML="";wCards=[];
 for(let i=0;i<WN;i++){const it=WIT[i%3];const d=document.createElement("div");d.className="wcard";
  d.innerHTML=`<img src="${it[1]}" style="width:${it[2]}px" alt=""><svg class="hh" viewBox="0 0 24 24"><path d="M12 20.5s-8-4.7-8-10.6A4.4 4.4 0 0 1 12 7.4a4.4 4.4 0 0 1 8 2.5c0 5.9-8 10.6-8 10.6Z"/></svg><i class="fl"></i><i class="fr"></i>`;
  c.appendChild(d);wCards.push({el:d,p:null})}
 wStep=0;layoutCar(true)}
function layoutCar(first){wCards.forEach((c,i)=>{const p=((i+wStep+3)%WN)-3;const wrap=c.p!==null&&p<c.p;const el=c.el;
  if(wrap||first){el.style.transition="none";el.querySelectorAll("*").forEach(x=>x.style.transition="none");el.classList.remove("chk","pop")}
  el.style.transform=`translateX(${p*WPITCH}px)`;
  el.classList.toggle("gl",p<0);el.classList.toggle("gr",p>0);el.style.zIndex=p===0?2:1;
  if(wrap||first){void el.offsetWidth;el.style.transition="";el.querySelectorAll("*").forEach(x=>x.style.transition="")}
  c.p=p})}
function checkCenter(){const c=wCards.find(c=>c.p===0);if(!c)return;c.el.classList.add("chk","pop");setTimeout(()=>c.el.classList.remove("pop"),500)}
function stopCar(){wRun=false;wT.forEach(clearTimeout);wT=[]}
function startCar(){if(wRun)return;wRun=true;buildCar();
 const loop=()=>{if(!wRun)return;wT.push(setTimeout(checkCenter,950));wT.push(setTimeout(()=>{if(!wRun)return;wStep++;layoutCar();loop()},2500))};loop()}
const _rwl=renderWL;renderWL=function(){_rwl();const empty=!S.lists.length;$("wlg").classList.toggle("hidden",empty);$("wle").classList.toggle("hidden",!empty);if(empty&&S.view==="wishlists")startCar();else stopCar()};
const _st2=setTab;setTab=function(t){_st2(t);if(t!=="wishlists")stopCar()};


/* ---- product card (shared by Home + Wishes tab) ---- */
GIFTS.b1.img="assets/p-pink-bouquet.png";
const HEART_SVG='<svg width="26" height="24" viewBox="0 0 26 24" fill="none"><path d="M13.5551 20.8096C13.1899 20.9296 12.5884 20.9296 12.2233 20.8096C9.10844 19.8196 2.14844 15.6896 2.14844 8.68961C2.14844 5.59961 4.82288 3.09961 8.12029 3.09961C10.0751 3.09961 11.8044 3.97961 12.8892 5.33961C13.974 3.97961 15.714 3.09961 17.6581 3.09961C20.9555 3.09961 23.6299 5.59961 23.6299 8.68961C23.6299 15.6896 16.6699 19.8196 13.5551 20.8096Z"/></svg>';
const STAR_SVG='<svg width="8" height="8" viewBox="0 0 24 23" fill="rgba(0,0,0,.6)"><path d="M12 0l3.1 7.600 8.100.7-6.200 5.300 1.900 8-6.900-4.300L5.100 21.600l1.900-8L.8 8.300l8.100-.7L12 0Z"/></svg>';
function cardHTML(id,o){o=o||{};const g=GIFTS[id];
 const img=g.img?`<img class="pimg${g.full?" pfull":""}" src="${g.img}" alt="">`:`<span class="pem">🎁</span>`;
 const heart=`<button class="heart${o.on?" on":""}"${o.hid?` id="${o.hid}"`:""} onclick="${o.click}" aria-label="Wishlist">${HEART_SVG}</button>`;
 const by=g.custom?`<div class="pby"><span class="f1">Your own wish</span></div>`:`<div class="pby"><span class="f1">${g.pre||"From"}</span><span class="f2"> </span><span class="f3">${esc(g.by)}</span></div>`;
 const parts=[];if(g.price)parts.push(`<span class="pp">₵${esc(String(g.price))}</span>`);
 
 if(g.custom){if(g.qty>1)parts.push(`<span class="pq">Qty ${g.qty}</span>`)}
 return`<div class="pc" data-id="${id}"><div class="pbox" style="background:${g.bg}">${img}${heart}</div><div class="pinfo">${by}<div class="pnm">${esc(g.name)}</div><div class="ppr">${parts.join('<i class="dt"></i>')}</div></div></div>`}
function renderHome(){$("home-grid").innerHTML=HOME_IDS.map(id=>cardHTML(id,{hid:"h-"+id,click:"toggleHeart('"+id+"')"})).join("")}
function wishesHTML(l){const n=l.items.length;
 if(!n){const o=l.occ?l.occ[0]:null;return`<div class="emp"><img src="assets/png-27.png" alt=""><h3>Perfect For Your ${o?esc(o):"Special Day"}</h3><p>Celebrate your special day with gifts and experiences tailored to your ${o?esc(o.toLowerCase())+" ":""}wishlist.</p></div>`}
 const seg=[["all","All Gifts"],["received","Received"],["pending","Pending"]];
 const list=S.wf==="received"?[]:l.items;
 const cards=list.map(id=>cardHTML(id,{on:true,click:`removeWish('${id}')`})).join("");
 return`<div class="seg">${seg.map(([k,t])=>`<button class="${S.wf===k?'on':''}" onclick="S.wf='${k}';renderDetail()">${t}</button>`).join("")}</div>`+(list.length?`<div class="wg">${cards}</div>`:`<div class="emp" style="padding-top:60px"><h3 style="font-size:19px">Nothing here yet</h3><p>Gifts your pals buy for you will show up here.</p></div>`)}
const _ra3=resetAll;resetAll=function(){renderHome();_ra3()};


/* ---- occasion reminder carousel ---- */
const REM=[
 {n:"Perez’s",ev:"birthday",sub:"Ready to make their day?",img:"assets/png-32.png",m:"June",w:"Wed",d:7},
 {n:"Ama’s",ev:"graduation",sub:"Celebrate this milestone",img:"assets/png-33.png",m:"June",w:"Sat",d:19},
 {n:"Hubtel’s",ev:"anniversary",sub:"Celebrate the journey with your team",logoimg:"assets/png-34.png",m:"June",w:"Fri",d:22}];
const RDUR=4200;let ri=0,rt=null,rx0=null;
const HUBTEL='<svg width="40" height="40" viewBox="0 0 40 40"><path d="M5 5 L5 22 L19 14Z" fill="#12304A"/><path d="M5 25 L5 36 L19 36 L19 27Z" fill="#12304A" opacity="0"/><path d="M5 24 L19 17 L19 36 L5 36Z" fill="#1B8E8E"/><path d="M21 15 L35 5 L35 20 L21 20Z" fill="#F7941D"/><path d="M21 22 L35 22 L35 36 L21 36Z" fill="#E8452C"/><path d="M19 17 L19 4 L5 4 L5 22Z" fill="#12304A"/></svg>';
function remCard(r){return`<div class="rcard">${r.logoimg?`<img class="rlogo-img" src="${r.logoimg}" alt="">`:`<img class="rav" src="${r.img}" alt="">`}<div class="rtx"><div class="t1">${r.n} ${r.ev[0].toUpperCase()+r.ev.slice(1)}</div><div class="t2">${r.w}, ${r.m} ${r.d}</div><div class="ask" onclick="toast(WNOTE)"><svg width="17" height="16" viewBox="0 0 19 18" fill="none"><path d="M15.5942 5.9409L15.3892 6.41257C15.3571 6.48937 15.3031 6.55498 15.2338 6.60113C15.1646 6.64728 15.0832 6.6719 15 6.6719C14.9168 6.6719 14.8354 6.64728 14.7662 6.60113C14.6969 6.55498 14.6429 6.48937 14.6108 6.41257L14.4058 5.9409C14.0454 5.1065 13.3853 4.4375 12.5558 4.0659L11.9233 3.7834C11.8466 3.7481 11.7816 3.69154 11.736 3.62042C11.6905 3.54931 11.6662 3.46661 11.6662 3.38215C11.6662 3.29769 11.6905 3.21499 11.736 3.14388C11.7816 3.07276 11.8466 3.0162 11.9233 2.9809L12.5208 2.71507C13.3712 2.33288 14.0426 1.63914 14.3967 0.776734L14.6075 0.267568C14.6385 0.188696 14.6925 0.120983 14.7625 0.0732551C14.8325 0.0255276 14.9153 0 15 0C15.0847 0 15.1675 0.0255276 15.2375 0.0732551C15.3075 0.120983 15.3615 0.188696 15.3925 0.267568L15.6033 0.775901C15.9571 1.63846 16.6282 2.33251 17.4783 2.71507L18.0767 2.98173C18.1532 3.01713 18.2179 3.07369 18.2633 3.14471C18.3087 3.21574 18.3329 3.29827 18.3329 3.38257C18.3329 3.46686 18.3087 3.5494 18.2633 3.62042C18.2179 3.69145 18.1532 3.748 18.0767 3.7834L17.4433 4.06507C16.614 4.43704 15.9542 5.10634 15.5942 5.9409ZM15 8.33424C15.5583 8.33424 16.0942 8.24257 16.5958 8.07423C16.6431 8.43257 16.6667 8.79701 16.6667 9.16757C16.6667 13.7701 12.9358 17.5009 8.33334 17.5009C6.96449 17.5028 5.61641 17.1662 4.40917 16.5209L8.18987e-06 17.5009L0.980008 13.0917C0.334748 11.8845 -0.00191456 10.5364 8.18987e-06 9.16757C8.18987e-06 4.56507 3.73084 0.834234 8.33334 0.834234C9.08834 0.834234 9.81917 0.934234 10.5142 1.12257C10.1381 1.88499 9.96271 2.7307 10.0045 3.57978C10.0462 4.42886 10.3038 5.25328 10.7528 5.97514C11.2018 6.69699 11.8274 7.29245 12.5706 7.70523C13.3138 8.11802 14.1499 8.3345 15 8.33424ZM4.16668 9.16757C4.16668 10.2726 4.60566 11.3324 5.38706 12.1138C6.16846 12.8952 7.22827 13.3342 8.33334 13.3342C9.43841 13.3342 10.4982 12.8952 11.2796 12.1138C12.061 11.3324 12.5 10.2726 12.5 9.16757H10.8333C10.8333 9.83061 10.5699 10.4665 10.1011 10.9353C9.63227 11.4042 8.99638 11.6676 8.33334 11.6676C7.6703 11.6676 7.03442 11.4042 6.56557 10.9353C6.09673 10.4665 5.83334 9.83061 5.83334 9.16757H4.16668Z" fill="url(#aig3)"/><defs><linearGradient id="aig3" x1="9.16643" y1="0" x2="9.16643" y2="17.5009" gradientUnits="userSpaceOnUse"><stop stop-color="#8E008B"/><stop offset="1" stop-color="#FBD2FF"/></linearGradient></defs></svg>Ask Gifty</div></div><div class="rdate"><div class="m">${r.m}</div><div class="w">${r.w}</div><div class="n">${r.d}</div></div></div>`}
function renderRemDots(){const n=REM.length;$("rdots").style.display=n>1?"flex":"none";
 $("rdots").innerHTML=REM.map((_,i)=>i<ri?'<i class="rdot v"></i>':i===ri?`<i class="rdot c" style="--rd:${RDUR}ms"><i></i></i>`:'<i class="rdot"></i>').join("")}
function setRem(i){const n=REM.length;ri=((i%n)+n)%n;$("rtrack").style.transform=`translateX(calc(${-ri*100}% - ${ri*14}px))`;renderRemDots();clearTimeout(rt);rt=setTimeout(remTick,RDUR)}
function remTick(){if(S&&S.view==="home")setRem(ri+1);else rt=setTimeout(remTick,500)}
function initRem(){$("rtrack").innerHTML=REM.map(remCard).join("");ri=0;setRem(0);
 const w=$("rwrap");w.onpointerdown=e=>{rx0=e.clientX};w.onpointerup=e=>{if(rx0===null)return;const dx=e.clientX-rx0;rx0=null;if(Math.abs(dx)>40)setRem(ri+(dx<0?1:-1))};w.onpointerleave=()=>{rx0=null}}
const _ra4=resetAll;resetAll=function(){_ra4();initRem()};


/* ================= 3D gift bag hero (pure CSS 3D, drag to spin) ================= */
const BAG_ICONS=[
 /* picture frame */['<svg width="30" height="26" viewBox="0 0 30 26"><rect x="1" y="1" width="28" height="24" rx="3" fill="#E3B04B"/><rect x="4.500" y="4.500" width="21" height="17" rx="1.500" fill="#8FD0F5"/><path d="M4.500 21.500 12 12l5 6 3-3 5.500 6.500Z" fill="#4DAA57"/><circle cx="20.500" cy="9" r="2.200" fill="#FFE27A"/></svg>',"left:calc(66px*var(--k,1));top:calc(40px*var(--k,1))","-8deg","3.6s","0s"],
 /* suitcase */['<svg width="22" height="30" viewBox="0 0 22 30"><rect x="6" y="1" width="10" height="6" rx="2" fill="none" stroke="#E58AB5" stroke-width="2"/><rect x="1" y="6" width="20" height="19" rx="4" fill="#F4A9CB"/><path d="M7 6v19M15 6v19" stroke="#E58AB5" stroke-width="1.600"/><circle cx="6" cy="27.500" r="1.800" fill="#5B1870"/><circle cx="16" cy="27.500" r="1.800" fill="#5B1870"/></svg>',"left:calc(10px*var(--k,1));top:calc(88px*var(--k,1))","-4deg","4.2s","-1.2s"],
 /* watch */['<svg width="24" height="30" viewBox="0 0 24 30"><rect x="7" y="0" width="10" height="30" rx="3" fill="#3A3F4B"/><rect x="2" y="7" width="20" height="16" rx="5" fill="#222732"/><rect x="4" y="9" width="16" height="12" rx="3.500" fill="#0E1118"/><text x="12" y="18" font-size="7" text-anchor="middle" fill="#9FE6FF" font-family="Inter Tight,Arial" font-weight="500">9:41</text></svg>',"left:calc(46px*var(--k,1));top:calc(130px*var(--k,1))","10deg","3.9s","-0.6s"],
 /* cart with boxes */['<svg width="46" height="44" viewBox="0 0 46 44"><rect x="9" y="6" width="14" height="12" rx="1.500" fill="#F2A27A"/><rect x="20" y="2" width="14" height="16" rx="1.500" fill="#4E8DF5"/><rect x="27" y="9" width="13" height="10" rx="1.500" fill="#E8452C"/><path d="M2 14h6l4 15h24l4-12" fill="none" stroke="#C9CDD6" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 22h26M14 27h22" stroke="#C9CDD6" stroke-width="1.600"/><circle cx="16" cy="37" r="2.800" fill="#B3B8C4"/><circle cx="33" cy="37" r="2.800" fill="#B3B8C4"/></svg>',"right:calc(2px*var(--k,1));top:calc(92px*var(--k,1))","4deg","4.4s","-2s"],
 /* phone */['<svg width="16" height="30" viewBox="0 0 16 30"><rect x="1" y="1" width="14" height="28" rx="4" fill="#2F7BFF"/><rect x="3" y="4" width="10" height="21" rx="2" fill="#BFD7FF"/><rect x="6" y="26" width="4" height="1.600" rx=".8" fill="#fff"/></svg>',"right:calc(30px*var(--k,1));top:calc(166px*var(--k,1))","18deg","3.3s","-0.9s"],
 /* small gift */['<svg width="24" height="26" viewBox="0 0 24 26"><rect x="2" y="10" width="20" height="14" rx="2.500" fill="#FBD9F3"/><rect x="1" y="7" width="22" height="5" rx="2" fill="#fff"/><path d="M12 7v17" stroke="#E5008B" stroke-width="3"/><path d="M12 7C8 1 3 3 5 6c1 1.500 7 1 7 1Zm0 0c4-6 9-4 7-1-1 1.500-7 1-7 1Z" fill="#E5008B"/></svg>',"right:calc(112px*var(--k,1));top:calc(30px*var(--k,1))","8deg","3.8s","-1.7s"]
];
function buildHeroIcons(){const h=$("hico");if(!h)return;h.innerHTML=BAG_ICONS.map(i=>`<span class="hi" style="${i[1]};--r:${i[2]};animation-duration:${i[3]};animation-delay:${i[4]}">${i[0]}</span>`).join("")}

function buildBag3D(){
 const root=$("bag3d");if(!root)return;root.innerHTML="";
 const R=Math.PI/180,Wt=100,Wb=78,Dt=46,Db=38,H=84;
 const el=(cls,st,html)=>{const d=document.createElement("div");if(cls)d.className=cls;if(st)Object.assign(d.style,st);if(html)d.innerHTML=html;return d};
 const face=(w,h,tf,clip,out,inn,html)=>{const f=el("bf",{width:w+"px",height:h+"px",marginLeft:(-w/2)+"px",marginTop:(-h/2)+"px",transform:tf});
  f.append(el("bo",{background:out,clipPath:clip},html),el("bi",{background:inn,clipPath:clip}));return f};
 const al=Math.atan((Dt-Db)/2/H)/R,L1=Math.hypot(H,(Dt-Db)/2),be=Math.atan((Wt-Wb)/2/H)/R,L2=Math.hypot(H,(Wt-Wb)/2);
 const i1=(Wt-Wb)/2,i2=(Dt-Db)/2;
 const c1=`polygon(0 0,100% 0,calc(100% - ${i1}px) 100%,${i1}px 100%)`,c2=`polygon(0 0,100% 0,calc(100% - ${i2}px) 100%,${i2}px 100%)`;
 const zf=(Dt+Db)/4,xs=(Wt+Wb)/4;
 const inn="linear-gradient(180deg,#9E3A0A,#BF5418)";
 const LOGO='<svg style="position:absolute;left:calc(50% - 25px);top:38%;width:50px;height:50px" viewBox="0 0 100 100"><g fill="#fff"><circle cx="50" cy="27" r="18"/><circle cx="75" cy="45" r="18"/><circle cx="66" cy="74" r="18"/><circle cx="34" cy="74" r="18"/><circle cx="25" cy="45" r="18"/><circle cx="50" cy="52" r="24"/></g><path d="M50 36 55 48 67 52 55 56 50 68 45 56 33 52 45 48Z" fill="#F2559E"/></svg>';
 const HANDLE='<svg style="position:absolute;left:0;top:0;width:100%;height:100%" viewBox="0 0 100 85" preserveAspectRatio="none"><defs><linearGradient id="hg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#F08AD0"/><stop offset="1" stop-color="#B42C9C"/></linearGradient></defs><path d="M28 3C22 36 30 60 50 57 68 54 76 26 72 3" fill="none" stroke="url(#hg)" stroke-width="5" stroke-linecap="round"/><path d="M28 3C22 36 30 60 50 57" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1.200" stroke-linecap="round" transform="translate(-1.200 0)"/></svg>';
 const FRONT="linear-gradient(180deg,#F68A38 0%,#EC6F22 100%)",BACK="linear-gradient(180deg,#F28333 0%,#E4651B 100%)",RIGHT="linear-gradient(180deg,#E26A1E 0%,#C94E10 100%)",LEFT="linear-gradient(180deg,#F89647 0%,#EE772A 100%)",BOTTOM="#C34E12";
 root.append(
  face(Wt,L1,`translateZ(${zf}px) rotateX(${-al}deg)`,c1,FRONT,inn,LOGO+HANDLE),
  face(Wt,L1,`rotateY(180deg) translateZ(${zf}px) rotateX(${-al}deg)`,c1,BACK,inn,LOGO+HANDLE),
  face(Dt,L2,`rotateY(90deg) translateZ(${xs}px) rotateX(${-be}deg)`,c2,RIGHT,inn),
  face(Dt,L2,`rotateY(-90deg) translateZ(${xs}px) rotateX(${-be}deg)`,c2,LEFT,inn),
  face(Wb,Db,`translateY(${H/2}px) rotateX(-90deg)`,"none",BOTTOM,inn));

 /* helpers for the items inside */
 const grp=(tf)=>el("bf",{width:"0",height:"0",transform:tf});
 const pf=(tf,w,h,bg,rad)=>el("bp",{width:w+"px",height:h+"px",marginLeft:(-w/2)+"px",marginTop:(-h/2)+"px",transform:tf,background:bg,borderRadius:(rad||0)+"px"});
 const box=(tf,w,h,d,c,rad)=>{const g=grp(tf);g.append(pf(`translateZ(${d/2}px)`,w,h,c.f,rad),pf(`rotateY(180deg) translateZ(${d/2}px)`,w,h,c.f,rad),pf(`rotateY(90deg) translateZ(${w/2}px)`,d,h,c.s,rad),pf(`rotateY(-90deg) translateZ(${w/2}px)`,d,h,c.s,rad),pf(`rotateX(90deg) translateZ(${h/2}px)`,w,d,c.t,rad),pf(`rotateX(-90deg) translateZ(${h/2}px)`,w,d,c.t,rad));return g};
 const cyl=(tf,r,h,n,col)=>{const g=grp(tf),sw=2*r*Math.tan(Math.PI/n)+0.7;for(let i=0;i<n;i++){const a=i*360/n,l=.5+.5*Math.cos((a-35)*R);g.append(pf(`rotateY(${a}deg) translateZ(${r}px)`,sw,h,col(l)))}return g};
 /* soap bar + purple band */
 const soap=grp(`translate3d(-14px,-47px,-3px) rotateZ(-8deg) rotateY(-14deg)`);
 soap.append(box("",38,48,14,{f:"linear-gradient(160deg,#EDB594,#DDA07D)",s:"#CE8F6B",t:"#F2C3A5"},7),
             box("translateY(2px)",41,17,17.5,{f:"repeating-linear-gradient(180deg,#A872DA 0 2px,#8546BA 2px 3.6px)",s:"#7C3FAE",t:"#9560CB"},3));
 /* tube */
 const tube=grp(`translate3d(20px,-53px,-5px) rotateZ(17deg)`);
 tube.append(cyl("",8,46,12,l=>`hsl(215 9% ${34+52*l}%)`),
             box("translateY(-25px)",16.5,6.5,3,{f:"repeating-linear-gradient(90deg,#8E949D 0 1.4px,#DDE1E6 1.4px 2.8px)",s:"#9AA0A8",t:"#B6BBC2"}),
             cyl("translateY(27px)",5.2,9,10,l=>`hsl(138 52% ${22+26*l}%)`));
 root.append(soap,tube);
}

/* spin + drag */
let bAng=28,bVel=0,bDrag=false,bLastX=0,bLast=0,bInit=false;
function bagFrame(t){
 const dt=Math.min(40,t-(bLast||t));bLast=t;
 const r=$("bag3d");
 if(r&&S&&S.view==="detail"){
  if(!bDrag){bAng+=bVel+.045*dt*(1-Math.min(1,Math.abs(bVel)/2));bVel*=Math.pow(.94,dt/16)}
  const k=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--k"))||1;
  r.style.transform=`scale(${1.12*k}) rotateX(-17deg) rotateY(${bAng}deg)`}
 requestAnimationFrame(bagFrame)}
function initBag(){if(bInit)return;bInit=true;buildBag3D();buildHeroIcons();
 const sc=$("scene");
 sc.addEventListener("pointerdown",e=>{bDrag=true;bLastX=e.clientX;bVel=0;sc.classList.add("drag");try{sc.setPointerCapture(e.pointerId)}catch(_){}});
 sc.addEventListener("pointermove",e=>{if(!bDrag)return;const sc2=document.documentElement.classList.contains("m")?1:(parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--s"))||1);const dx=(e.clientX-bLastX)/sc2;bLastX=e.clientX;bAng+=dx*.8;bVel=dx*.8});
 const up=()=>{bDrag=false;sc.classList.remove("drag")};
 sc.addEventListener("pointerup",up);sc.addEventListener("pointercancel",up);sc.addEventListener("pointerleave",()=>{if(bDrag)up()});
 requestAnimationFrame(bagFrame)}



function setDemo(m){const l=S.lists[S.detail];if(!l)return;
 if(m==="empty"){l.items.forEach(id=>S.hearts[id]=false);l.items=[];l.pals=false}
 else{const ids=Object.keys(GIFTS).filter(k=>!GIFTS[k].custom).slice(0,3);l.items=ids;ids.forEach(id=>S.hearts[id]=true);l.pals=true;if(!l.note)l.note="Can't wait to see what you pick!"}
 S.wf="all";try{paintHearts()}catch(_){}renderDetail()}
function syncDemo(){const l=S.lists[S.detail],d=$("demo");if(!l||!d)return;d.querySelectorAll("button").forEach(b=>b.classList.toggle("on",(b.dataset.d==="filled")===(l.items.length>0)))}
const _rdD=renderDetail;renderDetail=function(){const r=_rdD.apply(this,arguments);syncDemo();return r};

function openPreview(){const l=S.lists[S.detail];if(!l)return;closeSheet();
 const n=l.items.length,img=$("hero").style.backgroundImage;
 const cards=l.items.map(id=>{const g=GIFTS[id];return`<div class="wc"><div class="im" style="background:${g.bg}">${g.img?`<img src="${g.img}" alt="">`:`<span class="em">🎁</span>`}</div><div class="by">${g.custom?"Wished by Prince":`From <b>${esc(g.by)}</b>`}</div><div class="nm">${esc(g.name)}</div><div class="pr">${g.price?`<b>₵${esc(String(g.price))}</b>`:""}</div></div>`}).join("");
 $("pvs").innerHTML=`<div class="pvh" style="background-image:${img}"><div class="ht"><h2>${esc(l.name)}</h2><p><span><b>${n}</b> Wish</span><i></i><span><b>${daysTo(l)}</b>d</span><i></i>${l.pub?GLOBE:LOCK}</p></div></div>
 <div class="pvo"><span class="av">P</span><div><b>Prince’s wishlist</b><small>${l.date?"Occasion on "+dateTxt(l):"No date set"}</small></div></div>
 ${l.note?`<div class="note"><h4>A note from Prince</h4><div class="nt">${esc(l.note)}</div></div>`:""}
 <h3>Wishes</h3>${n?`<div class="wg">${cards}</div>`:`<div class="emp" style="padding:30px 20px 40px"><h3 style="padding:0">No wishes yet</h3><p>Check back soon — Prince is still adding gifts.</p></div>`}`;
 $("pv").classList.add("on");$("pvs").scrollTop=0;const b=$("pv").querySelector(".pvf .pbtn");b.disabled=!n}
function closePreview(){$("pv").classList.remove("on")}

(function(){const b=$("d-body"),d=$("detail");if(!b)return;
 b.addEventListener("scroll",()=>{const t=b.scrollTop,c=d.classList.contains("col");
  if(!c&&t>30&&b.scrollHeight-b.clientHeight>40)d.classList.add("col");
  else if(c&&t<4)d.classList.remove("col")},{passive:true})})();
const _odC=openDetail;openDetail=function(){$("detail").classList.remove("col");return _odC.apply(this,arguments)};

const _rdO=renderDetail;renderDetail=function(){const r=_rdO.apply(this,arguments);const l=S.lists[S.detail],o=$("d-occ");
 if(l&&o){const nm=l.occ?l.occ[0]:"",ic=l.occ?IC[l.occ[1]]:"",dt=l.date?dateTxt(l):"";
  o.innerHTML=(nm||dt)?`${ic?`<img src="${ic}" alt="">`:""}${nm?esc(nm):""}${nm&&dt?"<i></i>":""}${dt}`:""}return r};

let lastSnap=null;
function snapRemove(id){const pos=[];S.lists.forEach((l,i)=>{const k=l.items.indexOf(id);if(k>-1)pos.push([i,k])});return{id,pos}}
function undoRemove(){const sn=lastSnap;if(!sn)return;sn.pos.forEach(([li,k])=>{const l=S.lists[li];if(l&&!l.items.includes(sn.id))l.items.splice(Math.min(k,l.items.length),0,sn.id)});
 S.hearts[sn.id]=true;lastSnap=null;clearTimeout(tt);$("toast").classList.remove("on");
 try{paintHearts()}catch(_){}
 if(S.view==="detail")renderDetail();else if(S.view==="wishlists"){try{renderWL()}catch(_){}}
 setTimeout(()=>toast("Restored to wishlist",sn.id),200)}
const _toastU=toast;toast=function(html,id,change,undo){_toastU(html,id,change);
 if(undo){lastSnap=undo;const t=$("toast");t.insertAdjacentHTML("beforeend",'<button class="undo" onclick="undoRemove()">Undo</button>');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("on"),5500)}};

(function(){const V=["“gifts...”","“surprises...”","“gift Papers...”","“something thoughtful...”"],t=$("srch-t");if(!t)return;
 if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;
 let v=0,i=V[0].length,dir=-1;t.textContent=V[0];
 function step(){const w=V[v];let d;
  if(dir===1){i++;t.textContent=w.slice(0,i);if(i>=w.length){dir=0;d=1800}else d=70+Math.random()*50}
  else if(dir===0){dir=-1;d=30}
  else{i--;t.textContent=w.slice(0,Math.max(i,0))||"\u200b";if(i<=0){v=(v+1)%V.length;dir=1;d=350}else d=28}
  setTimeout(step,d)}
 setTimeout(step,2200)})();

const PGI={d:'<svg width="22" height="22" viewBox="0 0 24 24" fill="#666"><path d="M5 4h11a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H11l-4 3v-3H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/></svg>',r:'<svg width="22" height="22" viewBox="0 0 24 24" fill="#666"><path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4Z"/></svg>',v:'<svg width="22" height="22" viewBox="0 0 24 24" fill="#3a6fa0"><path d="M12 3a8 8 0 0 0-8 8v3h3v-4h10v4h3v-3a8 8 0 0 0-8-8ZM4 16h16v2a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3Z"/></svg>',x:'<svg width="22" height="22" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#777"/><path d="m8.500 8.500 7 7m0-7-7 7" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>'};
let pgId=null;
function openProduct(id){const g=GIFTS[id];if(!g||g.custom)return;pgId=id;
 const rows=[["d","Description","Make their special day unforgettable with fresh, hand-picked blooms, beautifully wrapped and delivered with care."],["r","How To Redeem","A customer service personnel will reach out to you to confirm the delivery details and schedule."],["v","Delivery","Gift codes are delivered instantly via SMS and email once the payment is confirmed."],["x","Returns & Cancellations","Gift codes can be exchanged for another item within 24 hours of purchase, subject to availability."]];
 $("pgs").innerHTML=`<div class="pgt" style="background:${g.bg}22"><button class="pgb" onclick="closeProduct()" aria-label="Back"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#555" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5-7 7 7 7"/></svg></button>
 <div class="pgr"><button class="heart" id="pg-h" onclick="pgHeart()" aria-label="Wishlist">${HEART_SVG}</button><button aria-label="More"><svg width="18" height="18" viewBox="0 0 24 24" fill="#555"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg></button></div>
 <div class="pimgb">${g.img?`<img src="${g.img}" alt="">`:`<span class="em">🎁</span>`}</div><div class="pgc"><b>1</b> / 8</div></div>
 <div class="pgsh"><h1>${esc(g.name)}</h1><p class="ds">A stunning arrangement of fresh roses, lilies, and seasonal blooms. Handcrafted by our expert florists in <a>Read more</a></p>
 <div class="rt"><span>★ <b>${g.rate||4.6}</b></span><i></i><u>245 reviews</u></div><hr>
 <div class="pgst"><span class="lg">${esc((g.by||"B")[0])}</span><div><b>${esc(g.by||"Blush Bloom")}</b><small>Accra, Ghana</small></div><button class="vs" onclick="toast(WNOTE)">Visit Store <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#96008A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15m-6-6 6 6-6 6"/></svg></button></div><hr>
 ${rows.map(r=>`<button class="acr" onclick="this.classList.toggle('open');this.querySelector('.pl').textContent=this.classList.contains('open')?'−':'+'"><span class="ti">${PGI[r[0]]}</span><span class="tx"><b>${r[1]}</b><small>${r[2]}</small></span><span class="pl">+</span></button>`).join("")}
 <div style="height:190px"></div></div>`;
 pgQty=1;$("pg-q").textContent=1;$("pg-p").textContent=g.price?"₵"+g.price:"";
 {const sd=document.querySelector(".pgp .sd");if(sd){if(g.tag){sd.style.display="";sd.lastChild.textContent=g.tag[1];sd.classList.toggle("inst",g.tag[0]==="inst")}else sd.style.display="none"}}$("pg").classList.add("on");$("pgs").scrollTop=0;syncPg()}
function closeProduct(){$("pg").classList.remove("on")}
function pgHeart(){if(!pgId)return;toggleHeart(pgId);syncPg();const h=$("pg-h");if(h){h.classList.remove("pop");void h.offsetWidth;h.classList.add("pop")}}
let pgQty=1;function pgQ(d){pgQty=Math.max(1,Math.min(99,pgQty+d));$("pg-q").textContent=pgQty}
function syncPg(){if(!pgId)return;const h=$("pg-h");if(h)h.classList.toggle("on",!!S.hearts[pgId])}
const _phP=paintHearts;paintHearts=function(){_phP.apply(this,arguments);syncPg()};
document.addEventListener("click",e=>{const c=e.target.closest(".pc[data-id],.wc[data-id]");if(!c||e.target.closest(".heart"))return;openProduct(c.dataset.id)});
(function(){const h=$("home"),b=h&&h.querySelector(".content");if(!b)return;
 b.addEventListener("scroll",()=>{const t=b.scrollTop,c=h.classList.contains("col");
  if(!c&&t>40&&b.scrollHeight-b.clientHeight>240)h.classList.add("col");
  else if(c&&t<6)h.classList.remove("col")},{passive:true})})();
const MQ={get matches(){return (matchMedia('(pointer:coarse)').matches&&innerWidth<=820)||innerWidth<=430}};
function fit(){const r=document.documentElement,vv=window.visualViewport;
 const m=MQ.matches;r.classList.toggle('m',m);
 if(m){r.style.setProperty('--vh',(vv?vv.height:innerHeight)+'px');r.style.setProperty('--k',Math.min(1.4,Math.max(.8,innerWidth/390)))}
 else{r.style.setProperty('--k',1);const k=Math.min(1,(innerHeight-44)/844,(innerWidth-40)/390);r.style.setProperty('--s',Math.max(.25,k))}}
addEventListener('resize',fit);addEventListener('orientationchange',fit);if(window.visualViewport)visualViewport.addEventListener('resize',fit);
fit();
resetAll();

/* hide the bottom nav while any screen is scrolling; pop it back up 220ms after scrolling stops */
(function(){const nav=$("nav");if(!nav)return;let t,last=new WeakMap();
 document.addEventListener("scroll",e=>{const el=e.target;if(!el||el===document||!el.closest||el.closest(".sheet,#kbd"))return;
  const y=el.scrollTop,p=last.get(el)||0;last.set(el,y);if(Math.abs(y-p)<1)return;
  nav.classList.add("hide");clearTimeout(t);t=setTimeout(()=>nav.classList.remove("hide"),220)},true)})();
