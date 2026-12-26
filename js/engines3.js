// Moteurs 3/3 : grilles de déduction et enquêtes.
ENG.nono={kind:'Nonogramme',brief:d=>'Les nombres indiquent les blocs consécutifs de pixels allumés sur chaque ligne et colonne. Clique : allumer → marquer ✕ → vider. Clic droit : marquer ✕ directement.',
init(b,d){const P=d.sol.map(r=>[...r].map(Number)),N=P.length,g=P.map(r=>r.map(()=>0)),runs=a=>{const o=[];let n=0;a.forEach(v=>{if(v===1)n++;else if(n){o.push(n);n=0}});if(n)o.push(n);return o.length?o:[0]},col=(G,c)=>G.map(r=>r[c]),RC=P.map(runs),CC=range(N).map(c=>runs(col(P,c)));
  const wrap=h('div','nono'+(N>7?' big':''));wrap.style.gridTemplateColumns=`${N>7?58:64}px repeat(${N},minmax(0,1fr))`;
  const draw=()=>{wrap.innerHTML='<div></div>'+CC.map((cc,c)=>`<div class="clue ${runs(col(g,c))+''===cc+''?'ok':''}">${cc.join('<br>')}</div>`).join('');
    g.forEach((row,r)=>{wrap.insertAdjacentHTML('beforeend',`<div class="clue rc ${runs(row)+''===RC[r]+''?'ok':''}">${RC[r].join(' ')}</div>`);row.forEach((v,c)=>{const x=h('button','nc'+(v===1?' f':v===2?' x':''),v===2?'✕':'');x.setAttribute('aria-label',`L${r+1}C${c+1}`);
      x.onclick=()=>{if(solved)return;g[r][c]=(v+1)%3;move();blip(v===0?620:380);draw()};x.oncontextmenu=e=>{e.preventDefault();if(solved)return;g[r][c]=v===2?0:2;draw()};wrap.append(x)})});
    const n=g.filter((r,i)=>runs(r)+''===RC[i]+'').length,m=CC.filter((cc,c)=>runs(col(g,c))+''===cc+'').length;stat(`${n}/${N} lignes et ${m}/${N} colonnes conformes`);if(n===N&&m===N)win()};
  b.append(wrap);draw();const load=r=>RC[r].reduce((a,v)=>a+v+1,-1),order=range(N).sort((x,y)=>load(y)-load(x));
  const lay=k=>()=>{const L=order.slice(0,k);L.forEach(r=>{g[r]=P[r].map(v=>v||2)});draw();return`J'ai rempli ${k>1?'les lignes':'la ligne'} ${L.map(r=>r+1).sort((x,y)=>x-y).join(', ')}. Les ✕ sont des cases vides certaines.`};
  return['Commence par les lignes et colonnes les plus chargées : en collant les blocs à gauche puis à droite, les cases communes sont forcément allumées.',lay(Math.max(1,Math.round(N*.2))),lay(Math.round(N*.55))]}};

ENG.magic={kind:'Carré magique',brief:d=>`Place les nombres ${d.set.join(', ')}, chacun une seule fois. Chaque ligne, chaque colonne et les deux diagonales doivent faire ${d.sum}.`,
init(b,d){const N=d.n,T=N*N,fx=d.fx,g=range(T).map(i=>fx[i]||0);let sel=range(T).find(i=>!fx[i]);const wrap=h('div','ms'),leg=h('p','legend');wrap.style.gridTemplateColumns=`repeat(${N},minmax(0,1fr)) 48px`;if(N>3)wrap.style.width='min(100%,400px)';
  const R=range(N),lines=[...R.map(r=>R.map(c=>r*N+c)),...R.map(c=>R.map(r=>r*N+c)),R.map(i=>i*N+i),R.map(i=>i*N+N-1-i)],tot=l=>l.reduce((a,i)=>a+g[i],0),ful=l=>l.every(i=>g[i]),good=l=>ful(l)&&tot(l)===d.sum,sumc=l=>`<div class="sum ${ful(l)?good(l)?'ok':'bad':''}">${tot(l)}</div>`;
  const draw=()=>{wrap.innerHTML='';R.forEach(r=>{R.forEach(c=>{const i=r*N+c,x=h('button','cell'+(fx[i]?' fx':'')+(sel===i?' sel':''),g[i]||'');x.setAttribute('aria-label',pos(i,N));x.onclick=()=>{if(solved||fx[i])return;sel=i;blip(400);draw()};wrap.append(x)});wrap.insertAdjacentHTML('beforeend',sumc(lines[r]))});
    wrap.insertAdjacentHTML('beforeend',R.map(c=>sumc(lines[N+c])).join('')+sumc(lines[2*N]));leg.innerHTML=`En bas à droite : diagonale ↘. Diagonale ↙ : <b>${tot(lines[2*N+1])}</b>`;
    [...np.children].forEach(x=>x.classList.toggle('used',g.includes(+x.dataset.v)&&+x.dataset.v>0));const ok=lines.filter(good).length;stat(`${ok}/${lines.length} sommes à ${d.sum}`);if(ok===lines.length)win()};
  const np=numpad(b,d.set,(n,x)=>{const j=n?g.indexOf(n):-1;if(j>=0&&fx[j])return shake(x);if(j>=0)g[j]=0;g[sel]=n;move();blip(520);draw()});
  b.append(wrap,np,leg);draw();const free=range(T).filter(i=>!fx[i]),f=i=>`${pos(i,N)} = ${d.sol[i]}`;
  return[N===3?`La case centrale vaut toujours le tiers de la somme, donc ${d.sum/3}. Deux cases opposées par rapport au centre totalisent ${d.sum*2/3}.`:'Cherche les lignes auxquelles il ne manque qu\'un ou deux nombres. Les quatre cases centrales et les quatre coins font aussi 34 chacun.',...cellHints(free,f)]}};

ENG.queens={kind:'Placement',brief:d=>`Place ${d.n} sentinelles : aucune ne doit en voir une autre sur sa ligne, sa colonne ou ses diagonales. ${d.fx.length>1?`Les ${d.fx.length} magenta sont verrouillées`:'La magenta est verrouillée'}, et une seule disposition fonctionne.`,
init(b,d){const N=d.n,fx=d.fx,q=new Set(fx),grid=gridOf(N,'tight'),sees=(a,z)=>{const r=(a/N|0)-(z/N|0),c=a%N-z%N;return a!==z&&(!r||!c||Math.abs(r)===Math.abs(c))};
  const draw=()=>{const bad=[...q].filter(a=>[...q].some(z=>sees(a,z)));[...grid.children].forEach((x,i)=>{x.className='cell sq'+((i/N|0)+i%N&1?' alt':'')+(q.has(i)?' qn':[...q].some(z=>sees(i,z))?' seen':'')+(fx.includes(i)?' fx':'')+(bad.includes(i)?' bad':'')});
    stat(`${plur(q.size,'sentinelle')} sur ${N}${bad.length?`, ${bad.length} en conflit`:''}`);if(q.size===N&&!bad.length)win()};
  range(N*N).forEach(i=>{const x=h('button');x.setAttribute('aria-label',pos(i,N));x.onclick=()=>{if(solved)return;if(fx.includes(i))return shake(x);q.has(i)?q.delete(i):q.add(i);move();blip(q.has(i)?640:340);draw()};grid.append(x)});
  b.append(grid,h('p','legend','Les cases claires sont déjà surveillées.'));draw();
  return['Une sentinelle par ligne et par colonne, ni plus ni moins. Travaille toujours sur la ligne ou la colonne qui a le moins de cases libres.',...cellHints(d.sol.filter(i=>!fx.includes(i)),i=>pos(i,N),.2,.6)]}};

ENG.futo={kind:'Inégalités',brief:d=>`Remplis la grille avec 1 à ${d.n}, sans répétition par ligne ni par colonne. Chaque chevron pointe vers le plus petit des deux nombres.`,
init(b,d){const N=d.n,fx=d.fx,ine=d.ine,g=range(N*N).map(i=>fx[i]||0);let sel=g.indexOf(0);const wrap=h('div','fut');wrap.style.gridTemplateColumns=`repeat(${N-1},minmax(0,3fr) minmax(0,1fr)) minmax(0,3fr)`;
  const sign=(a,z)=>{const e=ine.find(([x,y])=>(x===a&&y===z)||(x===z&&y===a));if(!e)return'<i></i>';const sm=e[0]===a,bad=g[a]&&g[z]&&!(g[e[0]]<g[e[1]]);return`<i class="${bad?'bad':'on'}">${z===a+1?(sm?'‹':'›'):(sm?'︿':'﹀')}</i>`};
  const draw=()=>{const dup=i=>g[i]&&g.some((v,j)=>j!==i&&v===g[i]&&((i/N|0)===(j/N|0)||i%N===j%N));wrap.innerHTML='';
    range(N).forEach(r=>{range(N).forEach(c=>{const i=r*N+c,x=h('button','cell'+(fx[i]?' fx':'')+(sel===i?' sel':'')+(dup(i)?' bad':''),g[i]||'');x.setAttribute('aria-label',pos(i,N));x.onclick=()=>{if(solved||fx[i])return;sel=i;blip(400);draw()};wrap.append(x);if(c<N-1)wrap.insertAdjacentHTML('beforeend',sign(i,i+1))});
      if(r<N-1)range(N).forEach(c=>wrap.insertAdjacentHTML('beforeend',sign(r*N+c,(r+1)*N+c)+(c<N-1?'<i></i>':'')))});
    stat(`${g.filter(Boolean).length}/${N*N} cases remplies`);if(g.every((v,i)=>v&&!dup(i))&&ine.every(([a,z])=>g[a]<g[z]))win()};
  const np=numpad(b,range(N).map(i=>i+1),n=>{g[sel]=n;move();blip(n?520:300);draw()});b.append(wrap,np);draw();
  return[`Une case qui domine une autre ne peut pas valoir 1, et une case dominée ne peut pas valoir ${N}. Suis les chaînes de chevrons : plus elles sont longues, plus elles fixent de valeurs.`,...cellHints(range(N*N).filter(i=>!fx[i]),i=>`${pos(i,N)} = ${d.sol[i]}`)]}};

ENG.sky={kind:'Ligne d\'horizon',brief:d=>`Des tours de 1 à ${d.n} étages, sans répétition par ligne ni par colonne. Chaque nombre au bord dit combien de tours on voit depuis ce côté : une haute tour cache toutes les plus basses derrière elle.`,
init(b,d){const N=d.n,cl=d.cl,fx=d.fx,g=range(N*N).map(i=>fx[i]||0);let sel=g.indexOf(0);const wrap=h('div','grid sky');wrap.style.setProperty('--n',N+2);
  const vis=a=>{let m=0,n=0;a.forEach(v=>{if(v>m){m=v;n++}});return n},ln=(s,k)=>{const a=range(N).map(j=>s%2?k*N+j:j*N+k);return s===1||s===2?a.reverse():a},st=(s,k)=>{if(!cl[s][k])return'';const a=ln(s,k).map(i=>g[i]);return a.every(Boolean)?vis(a)===cl[s][k]?' ok':' bad':''};
  const clue=(s,k)=>`<div class="sum${st(s,k)}">${cl[s][k]?`${cl[s][k]}<small>${'↓←↑→'[s]}</small>`:''}</div>`;
  const draw=()=>{const dup=i=>g[i]&&g.some((v,j)=>j!==i&&v===g[i]&&((i/N|0)===(j/N|0)||i%N===j%N));wrap.innerHTML='<i></i>'+range(N).map(k=>clue(0,k)).join('')+'<i></i>';
    range(N).forEach(r=>{wrap.insertAdjacentHTML('beforeend',clue(3,r));range(N).forEach(c=>{const i=r*N+c,x=h('button','cell'+(fx[i]?' fx':'')+(sel===i?' sel':'')+(dup(i)?' bad':''),`${g[i]?`<span class="twr" style="height:${g[i]/N*88}%"></span>`:''}<b>${g[i]||''}</b>`);x.setAttribute('aria-label',pos(i,N));x.onclick=()=>{if(solved||fx[i])return;sel=i;blip(400);draw()};wrap.append(x)});wrap.insertAdjacentHTML('beforeend',clue(1,r))});
    wrap.insertAdjacentHTML('beforeend','<i></i>'+range(N).map(k=>clue(2,k)).join('')+'<i></i>');stat(`${g.filter(Boolean).length}/${N*N} tours construites`);if(g.every((v,i)=>v&&!dup(i))&&cl.every((q,s)=>q.every((_,k)=>st(s,k)!==' bad')))win()};
  const np=numpad(b,range(N).map(i=>i+1),n=>{g[sel]=n;move();blip(n?520:300);draw()});b.append(wrap,np);draw();
  return[`Un 1 au bord veut dire que la tour de ${N} est juste là. Un ${N} impose l'ordre 1, 2, 3… Avec un 2, si la plus haute tour est tout au fond, la première a ${N-1} étages.`,...cellHints(range(N*N).filter(i=>!fx[i]),i=>`${pos(i,N)} = ${d.sol[i]}`)]}};

ENG.mines={kind:'Déduction spatiale',brief:d=>`${d.m} mines logiques se cachent sous les cases muettes. Chaque chiffre compte les mines dans les 8 cases autour de lui. Marque-les toutes : tout se déduit, sans hasard.`,
init(b,d){const N=d.n,cl=d.cl,m=Array(N*N).fill(0),grid=gridOf(N),nb=i=>range(N*N).filter(j=>j!==i&&Math.abs((j/N|0)-(i/N|0))<2&&Math.abs(j%N-i%N)<2);
  const draw=()=>{let ok=true;[...grid.children].forEach((x,i)=>{if(cl[i]==null){x.className='cell mn'+(m[i]===1?' on':'');x.textContent=m[i]===1?'✹':m[i]===2?'·':'';return}const n=nb(i).filter(j=>m[j]===1).length;if(n!==cl[i])ok=false;x.className='cell mc'+(n===cl[i]?' ok':n>cl[i]?' bad':'')});
    const n=m.filter(v=>v===1).length;stat(`${n}/${d.m} mines marquées`);if(ok&&n===d.m)win()};
  m.forEach((_,i)=>{const x=h(cl[i]==null?'button':'div');if(cl[i]!=null)x.textContent=cl[i];else{x.setAttribute('aria-label',pos(i,N));x.onclick=()=>{if(solved)return;m[i]=(m[i]+1)%3;move();blip(m[i]===1?640:380);draw()}}grid.append(x)});
  b.append(grid,h('p','legend','Clique : mine ✹ → case sûre · → vide.'));draw();
  return['Cherche les chiffres qui ont exactement autant de cases muettes autour d\'eux : toutes sont minées. Compare ensuite deux chiffres voisins, et sers-toi du nombre total de mines.',...cellHints(d.sol,i=>pos(i,N))]}};

ENG.master={kind:'Déduction',brief:d=>`Trouve le code secret de ${d.len} couleurs parmi ${d.col} (répétitions possibles) en ${d.max} essais. ● cyan = bonne couleur bien placée, ● magenta = bonne couleur mal placée.`,
init(b,d){const C=['#ff2bd6','#00f0ff','#f5ff3b','#39ff88','#ff7a1a','#9d5bff','#f2f0ff','#a0522d'],NM=['magenta','cyan','jaune','vert','orange','violet','blanc','brun'],S=range(d.len),code=S.map(()=>Math.random()*d.col|0),hist=[],MAX=d.max;let g=[];
  const wrap=h('div','mm'),pal=h('div','pal'),sub=h('button','btn','Valider ▸');
  const fb=a=>{let x=0,p=0;const ca=[],cg=[];a.forEach((v,i)=>{if(v===code[i])x++;else{ca.push(code[i]);cg.push(v)}});cg.forEach(v=>{const j=ca.indexOf(v);if(j>=0){p++;ca.splice(j,1)}});return[x,p]};
  const peg=(v,btn)=>`<${btn?'button':'span'} class="pg" ${v!=null?`style="background:${C[v]};border-color:${C[v]}"`:''} ${btn?`data-i="${btn-1}" aria-label="${v!=null?'retirer '+NM[v]:'vide'}"`:''}></${btn?'button':'span'}>`;
  const draw=()=>{wrap.innerHTML=hist.map((a,i)=>{const[x,p]=fb(a);return`<div class="row"><span class="i">${i+1}</span>${a.map(v=>peg(v)).join('')}<span class="fb" role="img" aria-label="${x} bien placées, ${p} mal placées">${'<i class="x"></i>'.repeat(x)+'<i class="p"></i>'.repeat(p)+'<i></i>'.repeat(d.len-x-p)}</span></div>`}).join('');
    const lost=hist.length>=MAX&&!solved;if(!lost&&!solved)wrap.insertAdjacentHTML('beforeend',`<div class="row now"><span class="i">${hist.length+1}</span>${S.map(i=>peg(g[i],i+1)).join('')}</div>`);
    if(lost)wrap.insertAdjacentHTML('beforeend',`<div class="row lost"><span class="i">✕</span>${code.map(v=>peg(v)).join('')}<span>Code révélé</span></div>`);
    wrap.querySelectorAll('button.pg').forEach(x=>x.onclick=()=>{g[+x.dataset.i]=undefined;draw()});sub.disabled=solved||lost||S.some(i=>g[i]==null);stat(solved?'Code brisé !':lost?'Intrusion détectée. Recommence pour un nouveau code.':`${plur(MAX-hist.length,'essai')} restant${MAX-hist.length>1?'s':''}`)};
  range(d.col).forEach(k=>{const x=h('button','pg');x.style.background=x.style.borderColor=C[k];x.setAttribute('aria-label',NM[k]);x.onclick=()=>{if(solved||hist.length>=MAX)return;const i=S.find(i=>g[i]==null);if(i==null)return;g[i]=k;blip(400+k*60);draw()};pal.append(x)});
  sub.onclick=()=>{if(sub.disabled)return;const t=g.slice(0,d.len);hist.push(t);move();const ok=fb(t)[0]===d.len;g=[];blip(ok?900:500);if(ok)win();draw()};
  b.append(wrap,pal,sub);draw();
  return['Teste d\'abord deux couleurs à la fois, par exemple moitié-moitié. Ensuite, ne propose que des codes compatibles avec toutes les réponses précédentes.',
    ()=>{const u=[...new Set(code)].sort((x,y)=>x-y);return`Le code contient ${u.length>1?'ces couleurs':'cette couleur'} et aucune autre : ${u.map(k=>NM[k]).join(', ')}.`},
    ()=>`Positions sûres : ${code.slice(0,-1).map((k,i)=>`${i+1} = ${NM[k]}`).join(', ')}. Il ne reste que la dernière.`].map((x,i)=>i?{live:x}:x)}};

// Meilleure pesée garantie pour u puces inconnues, h peut-être lourdes, l peut-être légères, g sûres.
const weighPlan=(()=>{const memo={};const plan=(u,hv,l,g,w)=>{if(u+hv+l<=1)return{done:true};if(!w)return null;const k=[u,hv,l,g,w]+'';if(k in memo)return memo[k];memo[k]=null;
  for(let au=0;au<=u;au++)for(let bu=0;bu<=u-au;bu++)for(let ah=0;ah<=hv;ah++)for(let bh=0;bh<=hv-ah;bh++)for(let al=0;al<=l;al++)for(let bl=0;bl<=l-al;bl++){const q=au+ah+al-bu-bh-bl;if(q<0||q>g||!(au+ah+al))continue;const all=u+hv+l+g,t=(x,y,z)=>plan(x,y,z,all-x-y-z,w-1);
    if(t(0,au+ah,bu+bl)&&t(0,bu+bh,au+al)&&t(u-au-bu,hv-ah-bh,l-al-bl))return memo[k]={L:[au,ah,al,0],R:[bu,bh,bl,q]}}return null};return plan})();
ENG.scales={kind:'Balance',brief:d=>`Parmi ${d.n} puces, une seule est fausse : ${d.heavy?'elle est plus lourde':'plus lourde ou plus légère, on ignore laquelle des deux'}. ${d.w===2?'Deux':'Trois'} pesées pour la démasquer. Accuser au hasard ne marchera pas : il faut une preuve.`,
init(b,d){const n=d.n;let cand=range(n).flatMap(i=>d.heavy?[[i,1]]:[[i,1],[i,-1]]),acc=false,lost=false;const ps=Array(n).fill(0),log=[];
  const wrap=h('div','bal'),act=h('div','btns mid'),wg=h('button','btn','Peser ⚖'),ac2=h('button','btn m','Accuser…'),hist=h('div','wlog');act.append(wg,ac2);const nm=l=>l.map(i=>i+1).join(' '),on=s=>range(n).filter(i=>ps[i]===s);
  const chip=i=>{const x=h('button','chip',i+1);x.setAttribute('aria-label','puce '+(i+1));x.onclick=()=>{if(solved||lost)return;if(acc){move();if(cand.every(c=>c[0]===i)){stat(`Puce ${i+1} démasquée !`);return win()}const o=cand.find(c=>c[0]!==i);lost=true;acc=false;shake(wrap);return draw(`Raté : la puce ${o[0]+1} pouvait encore être la fausse. Recommence.`)}ps[i]=(ps[i]+1)%3;blip(420+ps[i]*90);draw()};return x};
  const draw=msg=>{wrap.innerHTML='';[[1,'Plateau gauche'],[2,'Plateau droit'],[0,'Réserve']].forEach(([s,t])=>{const z=h('div','pan'+(s?'':' res'),`<div class="lbl">${t}</div>`),l=h('div','chips');on(s).forEach(i=>l.append(chip(i)));z.append(l);wrap.append(z)});wrap.classList.toggle('acc',acc);
    hist.innerHTML=log.map((l,i)=>`<div><b>${i+1}</b> ${l}</div>`).join('');wg.disabled=lost||acc||log.length>=d.w||!on(1).length||on(1).length!==on(2).length;ac2.disabled=lost;ac2.textContent=acc?'Renoncer':'Accuser…';const r=d.w-log.length;
    stat(msg||(acc?'Touche la puce que tu accuses':!r?'Plus de pesées : à toi d\'accuser.':`${plur(r,'pesée')} restante${r>1?'s':''}`))};
  // La balance choisit toujours la réponse qui laisse le plus de suspects.
  wg.onclick=()=>{if(solved||wg.disabled)return;const l=on(1),r=on(2),out={'-1':[],0:[],1:[]};cand.forEach(c=>out[l.includes(c[0])?c[1]:r.includes(c[0])?-c[1]:0].push(c));const k=[0,1,-1].reduce((x,y)=>out[y].length>out[x].length?y:x);cand=out[k];
    log.push(`${nm(l)} <em>${k?k>0?'plus lourd que':'plus léger que':'égal à'}</em> ${nm(r)}`);ps.fill(0);move();blip(k?300:600,.15);draw()};
  ac2.onclick=()=>{if(solved||lost)return;acc=!acc;blip(500);draw()};b.append(wrap,act,hist,h('p','legend','Touche une puce : gauche → droite → réserve. Il faut autant de puces des deux côtés.'));draw();
  const advise=()=>{if(solved)return'Preuve établie.';const c=[[],[],[],[]];range(n).forEach(i=>{const s=cand.filter(x=>x[0]===i).map(x=>x[1]);c[s.length===2?0:s[0]===1?1:s[0]===-1?2:3].push(i)});if(lost)return'Recommence : je te guiderai pesée par pesée.';
    if(c[0].length+c[1].length+c[2].length===1)return`Il ne reste qu'un suspect : accuse la puce ${[...c[0],...c[1],...c[2]][0]+1}.`;const p=weighPlan(...c.map(x=>x.length),d.w-log.length);if(!p)return'Cette suite de pesées ne peut plus rien prouver. Recommence : je te guiderai.';
    return`Pesée conseillée maintenant : ${nm(p.L.flatMap((k,j)=>c[j].slice(0,k)))} contre ${nm(p.R.flatMap((k,j)=>c[j].slice(p.L[j],p.L[j]+k)))}.`};
  const first1=advise().replace('Pesée conseillée maintenant','Première pesée');
  return[d.heavy?'Une pesée a trois réponses possibles, pas deux. Partage donc les suspects en trois tas égaux.':'Une pesée a trois réponses possibles : gauche, droite, équilibre. Répartis les suspects pour que chaque réponse en laisse à peu près autant, et réutilise les puces déjà innocentées comme étalons.',first1,{live:advise}]}};

const IAS=['Ada','Bor','Cyd','Dex','Eve','Fen','Gil'];
ENG.liars={kind:'Vérité et mensonge',brief:d=>`${d.n} IA témoignent. Chacune est soit sincère (tout ce qu'elle dit est vrai), soit menteuse (tout est faux). Classe-les toutes, puis valide : une seule répartition est cohérente.`,
init(b,d){const v=Array(d.n).fill(0),wrap=h('div','liars'),sub=h('button','btn','Valider ▸'),A=i=>IAS[i];
  const say=e=>({L:()=>`${A(e[1])} ment.`,T:()=>`${A(e[1])} dit la vérité.`,S:()=>`${A(e[1])} et ${A(e[2])} sont du même camp.`,X:()=>`Une seule des deux ment : ${A(e[1])} ou ${A(e[2])}.`,B:()=>`${A(e[1])} et ${A(e[2])} mentent toutes les deux.`,N:()=>`Il y a exactement ${plur(e[1],'menteuse')} parmi nous.`,G:()=>`Il y a au moins ${plur(e[1],'menteuse')} parmi nous.`})[e[0]]();
  const draw=()=>{[...wrap.children].forEach((x,i)=>{x.className='ia'+['',' tru',' lie'][v[i]];x.querySelector('em').textContent=['?','Sincère','Menteuse'][v[i]]});sub.disabled=v.includes(0)||solved;stat(`${v.filter(Boolean).length}/${d.n} IA classées`)};
  d.S.forEach((e,i)=>{const x=h('button','ia',`<b>${A(i)}</b><span>« ${say(e)} »</span><em></em>`);x.onclick=()=>{if(solved)return;v[i]=(v[i]+1)%3;blip(420+v[i]*110);draw()};wrap.append(x)});
  sub.onclick=()=>{if(solved||sub.disabled)return;move();if(v.every((x,i)=>(x===1)===!!d.sol[i])){stat('Témoignages cohérents !');win();sub.disabled=true}else{shake(wrap);stat('Contradiction : au moins un témoignage ne colle pas.')}};
  b.append(wrap,sub);draw();const f=i=>`${A(i)} est ${d.sol[i]?'sincère':'menteuse'}`,o=range(d.n).sort((x,y)=>(x*3+1)%d.n-(y*3+1)%d.n||x-y);
  return['Choisis une IA et suppose qu\'elle est sincère, puis déroule toutes les conséquences. Si tu tombes sur une contradiction, c\'est qu\'elle ment : tu viens d\'apprendre quelque chose de sûr.',`${f(o[0])}.`,`${o.slice(0,Math.max(2,d.n-2)).map(f).join(', ')}.`]}};

ENG.crypt={kind:'Addition codée',brief:d=>`Chaque lettre cache un chiffre différent, et aucun nombre ne commence par 0. Retrouve l'addition ${d.a} + ${d.b} = ${d.c}.`,
init(b,d){const W=[d.a,d.b,d.c],L=[...new Set(W.join(''))],lead=new Set(W.map(w=>w[0])),M=d.c.length,m={};let sel=L[0];const eq=h('div','cry'),tiles=h('div','inputs');eq.style.gridTemplateColumns=`repeat(${M+1},minmax(0,1fr))`;const num=w=>+[...w].map(c=>m[c]).join('');
  const draw=()=>{eq.innerHTML=W.map((w,k)=>`<span class="op">${k===1?'+':k===2?'=':''}</span>`+'<span></span>'.repeat(M-w.length)+[...w].map(c=>`<button class="cc${c===sel?' sel':''}${k===2?' tot':''}" data-c="${c}"><b>${m[c]??'·'}</b><small>${c}</small></button>`).join('')).join('');eq.querySelectorAll('button').forEach(x=>x.onclick=()=>{if(solved)return;sel=x.dataset.c;blip(400);draw()});
    tiles.innerHTML=L.map(c=>`<button class="sw${c===sel?' on':''}" data-c="${c}">${c}<small>${m[c]??'?'}</small></button>`).join('');tiles.querySelectorAll('button').forEach(x=>x.onclick=()=>{if(solved)return;sel=x.dataset.c;blip(400);draw()});
    [...np.children].forEach(x=>x.classList.toggle('used',Object.values(m).some(v=>v+''===x.dataset.d)));const n=Object.keys(m).length;
    if(n<L.length)return stat(`${n}/${L.length} lettres décodées`);const zero=[...lead].some(c=>m[c]===0);if(!zero&&num(d.a)+num(d.b)===num(d.c)){stat('Addition exacte !');return win()}stat(zero?'Un nombre commence par 0.':`${num(d.a)} + ${num(d.b)} ne font pas ${num(d.c)}.`)};
  const put=n=>{if(solved)return;if(n==='')delete m[sel];else{const o=Object.keys(m).find(k=>m[k]===+n);if(o)delete m[o];m[sel]=+n}move();blip(520);draw()};const np=h('div','np');[1,2,3,4,5,6,7,8,9,0,''].forEach(n=>{const x=h('button','',n===''?'⌫':n);x.dataset.d=n;x.onclick=()=>put(n);np.append(x)});
  b.onkey=e=>{if(/^\d$/.test(e.key))put(e.key);if(e.key==='Backspace')put('')};b.append(eq,tiles,np);draw();const f=c=>`${c} = ${d.sol[c]}`,o=[...L].reverse();
  return[d.c.length>Math.max(d.a.length,d.b.length)?`Le résultat a un chiffre de plus que les deux nombres : ${d.c[0]} est donc une retenue et vaut 1.`:d.a===d.b?'Tu ajoutes un nombre à lui-même : sans retenue venue de la droite, le chiffre du résultat est pair. Et comme il n\'y a pas de colonne en plus, le premier chiffre du haut est inférieur à 5.':'Travaille colonne par colonne depuis la droite et note les retenues. Une colonne où une lettre réapparaît dans le résultat cache un 0, ou un 9 avec une retenue.',
    `Valeurs sûres : ${o.slice(0,Math.max(1,L.length/4|0)).map(f).join(', ')}.`,`Valeurs sûres : ${o.slice(0,L.length-2).map(f).join(', ')}. Il reste deux lettres.`]}};
