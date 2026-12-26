// Navigation, sauvegarde, indices et mise en scène de l'histoire.
{
const KEY='neonlogic.v3',NEED=7,byId=Object.fromEntries(LEVELS.map(l=>[l.id,l]));
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const blank=()=>({won:{},used:{},free:false,ch:0,end:''});
const load=()=>{const s=read(KEY),v=blank();const map=o=>Object.fromEntries(Object.entries(o&&typeof o==='object'?o:{}).filter(([k,n])=>byId[k]&&Number.isInteger(n)).map(([k,n])=>[k,Math.max(0,Math.min(3,n))]));
  if(s&&typeof s==='object')return{won:map(s.won),used:map(s.used),free:!!s.free,ch:Number.isInteger(s.ch)&&STORY[s.ch]?s.ch:0,end:ENDINGS[s.end]?s.end:''};
  return v};
let S=load(),cur=null,run=0,H=[],shown=[];
const save=n=>{S={...S,...n};try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){/* stockage indisponible : la partie continue sans sauvegarde */}};
const inCh=c=>LEVELS.filter(l=>l.ch===c),wonIn=c=>inCh(c).filter(l=>l.id in S.won).length,openCh=c=>S.free||c===0||wonIn(c-1)>=NEED||wonIn(c)>0;
const total=()=>Object.keys(S.won).length,told=c=>wonIn(c)===10&&(c<9||total()===100);
const stars=n=>`<span class="st" role="img" aria-label="${n} éclat${n>1?'s':''} sur 3">${'◆'.repeat(n)}<i>${'◇'.repeat(3-n)}</i></span>`;
const talk=t=>t.map(([w,s])=>`<p class="${w?'say w'+w:'nar'}">${w?`<b>${WHO[w]}</b>`:''}${s}</p>`).join('');

// Décor d'un chapitre : la tour Hélion grandit de chapitre en chapitre, une rangée de fenêtres s'allume par verrou ouvert.
const scene=c=>{const r=rng(900+c*37),[a,z,k]=STORY[c].c,W=1200,HH=340,lit=wonIn(c);
  const row=(n,y,v,f,o)=>{let x=-20,s='';while(x<W){const w=40+r()*n,hh=y+r()*v,t=HH-hh;s+=`<rect x="${x|0}" y="${t|0}" width="${w|0}" height="${hh|0}" fill="${f}"/>`;for(let q=0;q<w*hh/900;q++)if(r()<o)s+=`<rect x="${(x+6+r()*(w-14))|0}" y="${(t+8+r()*(hh-20))|0}" width="5" height="3" fill="${r()<.5?a:k}" opacity="${(.3+r()*.7).toFixed(2)}"/>`;x+=w+4}return s};
  const th=120+c*19,ty=HH-th,tw=54+c*4,tx=860-tw/2;
  return`<svg viewBox="0 0 ${W} ${HH}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="sk" x2="0" y2="1"><stop stop-color="${z}"/><stop offset="1" stop-color="${a}" stop-opacity=".45"/></linearGradient><clipPath id="sun"><circle cx="860" cy="${170-c*5}" r="${92+c*3}"/></clipPath></defs><rect width="${W}" height="${HH}" fill="#07060d"/><rect width="${W}" height="${HH}" fill="url(#sk)"/><circle cx="860" cy="${170-c*5}" r="${92+c*3}" fill="${a}" opacity=".85"/><g fill="#07060d" opacity=".35" clip-path="url(#sun)">${range(6).map(i=>`<rect x="700" y="${150+i*19-c*4}" width="330" height="${3+i*1.6}"/>`).join('')}</g>${row(70,70,90,'#1a1238',.35)}<path d="M${tx} ${HH}V${ty}l${tw/2} -34 ${tw/2} 34V${HH}Z" fill="#0d0820" stroke="${k}" stroke-width="2"/>${range(10).map(i=>`<rect x="${tx+9}" y="${(HH-14-(i+1)*(th-20)/10.4).toFixed(1)}" width="${tw-18}" height="${((th-20)/10.4-4).toFixed(1)}" fill="${i<lit?k:'#241c48'}"/>`).join('')}${row(90,24,66,'#0a0716',.5)}${range(46).map(()=>{const x=r()*W,y=r()*HH;return`<path d="M${x|0} ${y|0}l-6 26" stroke="#fff" opacity=".16"/>`}).join('')}</svg>`};

const renderMenu=()=>{const c=S.ch,s=STORY[c],n=total(),w=wonIn(c),fin=told(c);
  $('#cnt').textContent=n;$('#gem').textContent=Object.values(S.won).reduce((a,v)=>a+v,0);
  $('#scene').innerHTML=scene(c);$('#ctag').textContent=`Chapitre ${c+1} · ${s.place}`;$('#ctitle').textContent=s.title;
  $('#chaps').innerHTML=STORY.map((x,i)=>`<button data-c="${i}" class="${i===c?'on':''}${openCh(i)?'':' shut'}" ${i===c?'aria-current="true"':''} aria-label="Chapitre ${i+1}, ${x.title}, ${openCh(i)?wonIn(i)+' sur 10':'verrouillé'}"><b>${i+1}</b><span>${openCh(i)?wonIn(i)+'/10':'fermé'}</span></button>`).join('');
  $('#chaps').querySelectorAll('button').forEach(x=>x.onclick=()=>{save({ch:+x.dataset.c});blip(480);renderMenu()});
  const ok=openCh(c),left=c?NEED-wonIn(c-1):0;
  $('#tale').innerHTML=ok?talk(s.intro)+(fin?`<hr>${talk(s.outro)}`:`<p class="lk">${c===9?`La fin de l'histoire se débloque quand les 100 verrous sont ouverts (${n}/100).`:`La suite de ce chapitre se débloque avec ses 10 verrous (${w}/10).`}</p>`)+(fin&&c===9?ending():''):`<p class="nar">Signal brouillé.</p><p class="lk">Ouvre encore ${plur(left,'verrou')} au chapitre ${c} pour entrer ici, ou active l'accès libre.</p>`;
  $('#tale').querySelectorAll('[data-end]').forEach(x=>x.onclick=()=>{save({end:x.dataset.end});blip(700,.3);renderMenu()});
  $('#levels').innerHTML=inCh(c).map(l=>`<button class="lv${l.id in S.won?' ok':''}" data-id="${l.id}" ${ok?'':'disabled'}><b>${l.n}</b><span><strong>${l.name}</strong><small>${ENG[l.mech].kind}</small></span>${l.id in S.won?stars(S.won[l.id]):''}</button>`).join('');
  $('#levels').querySelectorAll('button').forEach(x=>x.onclick=()=>open(x.dataset.id));$('#free').checked=S.free;$('#wipe').hidden=!n&&!Object.keys(S.used).length;$('#sure').hidden=true};
const ending=()=>S.end&&ENDINGS[S.end]?`<h3>${ENDINGS[S.end].title}</h3>${talk(ENDINGS[S.end].t)}<div class="btns">${Object.entries(ENDINGS).filter(([k])=>k!==S.end).map(([k,e])=>`<button class="btn m" data-end="${k}">Revoir l'autre choix : ${e.btn}</button>`).join('')}</div>`:`<div class="btns">${Object.entries(ENDINGS).map(([k,e])=>`<button class="btn" data-end="${k}">${e.btn}</button>`).join('')}</div>`;

// Indices : une chaîne, une fonction jouée une fois (elle peut agir sur la grille) ou {live} recalculé après chaque coup.
const NAMES=['Une piste','Un coup de pouce','Presque la solution'];
const paint=()=>{const u=S.used[cur.id]||0;$('#hints').innerHTML=shown.map((t,i)=>`<div class="hint"><b>${i+1}. ${NAMES[i]}</b><p>${t}</p></div>`).join('');const b=$('#more');b.hidden=u>=3||solved;b.textContent=`Indice ${u+1}/3 : ${NAMES[u]||''}`;$('#gemnow').innerHTML=stars(3-u)};
const reveal=i=>{const x=H[i];shown[i]=typeof x==='function'?x():x.live?x.live():x};
onStat=()=>{if(!cur||solved)return;let ch=false;shown.forEach((_,i)=>{if(H[i]&&H[i].live){shown[i]=H[i].live();ch=true}});if(ch)paint()};
const hint=()=>{const u=S.used[cur.id]||0;if(solved||u>=3)return;save({used:{...S.used,[cur.id]:u+1}});reveal(u);blip(880,.12);paint()};

const open=id=>{const l=byId[id],b=$('#board'),e=ENG[l.mech];run++;cur=null;moves=0;solved=false;H=[];shown=[];
  $('#win').classList.remove('show');$('#menu').hidden=true;$('#play').hidden=false;$('#ltag').textContent=`Verrou ${l.n} · ${e.kind}`;$('#lname').textContent=l.name;$('#lline').textContent=l.line;$('#lbrief').textContent=e.brief(l.d);$('#moves').textContent=0;
  b.innerHTML='';b.onkey=null;b.dataset.id=id;H=e.init(b,l.d);cur=l;for(let i=0;i<(S.used[id]||0);i++)reveal(i);paint();scrollTo({top:0})};
const menu=()=>{run++;cur=null;$('#win').classList.remove('show');$('#menu').hidden=false;$('#play').hidden=true;renderMenu();scrollTo({top:0})};
onWin=()=>{const l=cur,my=++run,gain=3-(S.used[l.id]||0),before=wonIn(l.ch),had=total(),old=S.won[l.id]??-1;save({won:{...S.won,[l.id]:Math.max(old,gain)},ch:l.ch});const w=wonIn(l.ch);paint();[660,880,1320].forEach((f,i)=>setTimeout(()=>blip(f,.1),i*90));
  setTimeout(()=>{if(my!==run)return;const fin=total()===100&&had<100,end=fin||l.ch<9&&w===10&&before<10,unl=l.ch<9&&w===NEED&&before<NEED&&!S.free,nx=LEVELS[l.n];
    $('#wt').textContent=fin?'Centième verrou ouvert':end?'Chapitre terminé':'Verrou ouvert';$('#wtxt').innerHTML=`${l.name}, en ${plur(moves,'coup')}. ${stars(gain)}`;$('#wtale').innerHTML=end?talk(STORY[fin?9:l.ch].outro):unl?`<p class="lk">Le chapitre ${l.ch+2}, « ${STORY[l.ch+1].title} », est maintenant accessible.</p>`:'';
    const nb=$('#next'),go=nx&&openCh(nx.ch);nb.hidden=fin?false:!go;nb.textContent=fin?'Choisir la fin ▸':nx&&nx.ch!==l.ch?`Chapitre ${nx.ch+1} ▸`:'Verrou suivant ▸';nb.onclick=()=>{if(fin){save({ch:9});return menu()}if(nx.ch!==l.ch){save({ch:nx.ch});return menu()}open(nx.id)};
    $('#win').classList.add('show');(nb.hidden?$('#wmenu'):nb).focus()},450)};
addEventListener('keydown',e=>{const b=$('#board');if(cur&&b.onkey&&!$('#win').classList.contains('show'))b.onkey(e)});
// Au clavier, rend le focus au même contrôle après que la grille a été redessinée.
$('#board').addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const all=()=>[...$('#board').querySelectorAll('button,[tabindex]')],i=all().indexOf(document.activeElement);const back=()=>{if(document.activeElement===document.body&&all()[i])all()[i].focus({preventScroll:true})};if(i>=0)for(const t of['keydown','keyup'])addEventListener(t,()=>setTimeout(back,0),{once:true})},true);
$('#wipe').onclick=()=>{$('#wipe').hidden=true;$('#sure').hidden=false;$('#no').focus()};$('#no').onclick=()=>{renderMenu();$('#wipe').focus()};$('#yes').onclick=()=>{save(blank());blip(300,.2);menu()};
$('#more').onclick=hint;$('#reset').onclick=()=>open(cur.id);$('#back').onclick=menu;$('#home').onclick=menu;$('#wmenu').onclick=menu;$('#free').onchange=e=>{save({free:e.target.checked});renderMenu()};
window.claude?.hot?.snapshot?.(()=>({id:cur&&cur.id}));
const start=d=>{renderMenu();if(d&&byId[d.id])open(d.id)};
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
}
