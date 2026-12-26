// Moteurs 1/3 : circuits et énergie. Chaque init(b,d) dessine la grille et renvoie 3 indices.
ENG.lights={kind:'Interrupteurs',brief:d=>'Chaque nœud que tu touches inverse son état et celui de ses 4 voisins. Éteins toute la grille.',
init(b,d){const N=d.n,g=Array(N*N).fill(0);
  const press=i=>{const r=i/N|0,c=i%N;[[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,e])=>{const R=r+a,C=c+e;if(R>=0&&R<N&&C>=0&&C<N)g[R*N+C]^=1})};
  d.sol.forEach(press);const grid=gridOf(N);
  const draw=()=>{[...grid.children].forEach((x,i)=>x.classList.toggle('on',!!g[i]));stat(plur(g.filter(v=>v).length,'nœud')+' sous tension')};
  g.forEach((_,i)=>{const x=h('button','cell lo');x.setAttribute('aria-label','nœud '+pos(i,N));x.onclick=()=>{if(solved)return;press(i);move();blip(g[i]?700:400);draw();if(!g.some(v=>v))win()};grid.append(x)});
  b.append(grid);draw();const f=i=>pos(i,N);
  return['L\'ordre des appuis ne change rien, et appuyer deux fois sur un nœud s\'annule. Descends ligne par ligne : pour éteindre un nœud, appuie sur celui juste en dessous.',
    `Une solution tient en ${d.sol.length} appuis. Recommence, puis appuie sur ${first(d.sol,.34).map(f).join(', ')}.`,`Depuis le départ, appuie sur ${first(d.sol,.8).map(f).join(', ')}. Il en manque ${d.sol.length-first(d.sol,.8).length}.`]}};

ENG.pipes={kind:'Rotation',brief:d=>`Fais pivoter les segments pour que le flux parte du noyau magenta et alimente les ${d.n*d.n} cases du réseau, sans aucune fuite.`,
init(b,d){const N=d.n,T=N*N,SRC=d.src,r=rng(d.seed),m=Array(T).fill(0),lock=new Set();
  const D=[[-1,0,1,4],[0,1,2,8],[1,0,4,1],[0,-1,8,2]],seen=Array(T).fill(0),st=[SRC];seen[SRC]=1;
  while(st.length){const i=st[st.length-1],R=i/N|0,C=i%N,o=D.filter(([a,e])=>{const y=R+a,x=C+e;return y>=0&&y<N&&x>=0&&x<N&&!seen[y*N+x]});
    if(!o.length){st.pop();continue}const[a,e,bit,opp]=o[r()*o.length|0],j=(R+a)*N+C+e;m[i]|=bit;m[j]|=opp;seen[j]=1;st.push(j)}
  const goal=[...m],rot=x=>((x<<1)|(x>>3))&15;m.forEach((v,i)=>{let k=1+(r()*3|0);while(k--)m[i]=rot(m[i])});
  const power=()=>{const on=Array(T).fill(0),q=[SRC];on[SRC]=1;while(q.length){const i=q.shift(),R=i/N|0,C=i%N;for(const[a,e,bit,opp]of D){if(!(m[i]&bit))continue;const y=R+a,x=C+e;if(y<0||y>=N||x<0||x>=N)continue;const j=y*N+x;if(on[j]||!(m[j]&opp))continue;on[j]=1;q.push(j)}}return on};
  const E=[[50,0],[100,50],[50,100],[0,50]],grid=gridOf(N);grid.style.gap='2px';
  const draw=()=>{const on=power();[...grid.children].forEach((x,i)=>{const v=m[i],deg=[1,2,4,8].filter(t=>v&t).length;
      let s=E.map((p,k)=>v&(1<<k)?`<line x1="50" y1="50" x2="${p[0]}" y2="${p[1]}"/>`:'').join('');if(i===SRC)s+='<rect x="30" y="30" width="40" height="40"/>';else if(deg===1)s+='<circle cx="50" cy="50" r="16"/>';
      x.innerHTML=SVG(100,`<g class="${on[i]?'on':''} ${i===SRC?'src':''}">${s}</g>`);x.classList.toggle('lock',lock.has(i))});
    const n=on.filter(Boolean).length;stat(`${n}/${T} cases alimentées`);if(n===T)win()};
  m.forEach((_,i)=>{const x=h('button','cell pipe');x.setAttribute('aria-label','segment '+pos(i,N));x.onclick=()=>{if(solved)return;if(lock.has(i))return shake(x);m[i]=rot(m[i]);move();blip(480);draw()};grid.append(x)});
  b.append(grid);draw();
  const fix=f=>()=>{const k=Math.round(N*f);for(let i=0;i<k*N;i++){m[i]=goal[i];lock.add(i)}draw();return`J'ai orienté et verrouillé les ${k} premières lignes pour toi. Continue à partir de leur bord.`};
  return['Commence par les bords : aucun segment ne peut pointer hors de la grille, donc beaucoup de pièces du contour n\'ont qu\'une position possible.',fix(.3),fix(.65)]}};

ENG.register={kind:'Opérations',brief:d=>`Transforme le registre cyan pour qu'il égale la cible magenta en ${d.lim} opérations maximum. C'est le minimum possible : planifie ta séquence.`,
init(b,d){const ops=[['ROL ⟲',x=>((x<<1)|(x>>7))&255,'rotation à gauche'],['XOR A5',x=>x^0xA5,'inverse les bits 1, 3, 6 et 8'],['NOT',x=>~x&255,'inverse tous les bits'],['SWAP',x=>((x<<4)|(x>>4))&255,'échange les deux moitiés'],['INC +1',x=>(x+1)&255,'ajoute 1']];
  let v=d.start,hist=[];
  const bits=(x,cls,l)=>`<div class="${cls}"><div class="lbl">${l}</div><div class="bits">${[...x.toString(2).padStart(8,'0')].map(c=>`<div class="bit ${c==='1'?'on':''}">${c}</div>`).join('')}</div><div class="hex">0x${x.toString(16).toUpperCase().padStart(2,'0')} · ${x}</div></div>`;
  const view=h('div','reg'),pad=h('div','btns mid'),und=h('button','btn m','⌫ Annuler');
  const draw=()=>{view.innerHTML=bits(v,'cur','Registre')+bits(d.target,'tgt','Cible');const left=d.lim-hist.length;[...pad.children].forEach(x=>x.disabled=left<=0&&x!==und);und.disabled=!hist.length;
    stat(v===d.target?'Registre synchronisé !':left>0?`${plur(left,'opération')} restante${left>1?'s':''}`:'Plus d\'opérations : annule ou recommence.')};
  ops.forEach(([n,f,t])=>{const x=h('button','btn',n);x.title=t;x.onclick=()=>{if(solved||hist.length>=d.lim)return;hist.push(v);v=f(v);move();blip(600);draw();if(v===d.target)win();else if(hist.length>=d.lim)shake(view)};pad.append(x)});
  und.onclick=()=>{if(solved||!hist.length)return;v=hist.pop();blip(300);draw()};pad.append(und);
  b.append(view,pad,h('p','legend',ops.map(o=>`<b>${o[0]}</b> ${o[2]}`).join(' · ')));draw();const nm=k=>ops[k][0];
  return['Pars de la cible et remonte : quelle valeur donnerait la cible après un NOT, un SWAP ou un +1 ? Compare aussi le nombre de bits allumés : ROL et SWAP ne le changent jamais.',
    `La première opération est ${nm(d.sol[0])}${d.sol.length>4?`, la deuxième ${nm(d.sol[1])}`:''}.`,`Depuis le départ : ${d.sol.slice(0,-1).map(nm).join(', puis ')}. Il reste une seule opération à trouver.`]}};

ENG.slide={kind:'Taquin',brief:d=>`Remets les blocs mémoire dans l'ordre, de 1 à ${d.n*d.n-1}, la case vide en bas à droite. Seuls les voisins de la case vide bougent.`,
init(b,d){const N=d.n;let a=[...d.a];const T=N*N,nb=i=>[i-N,i+N,i%N?i-1:-1,i%N<N-1?i+1:-1].filter(j=>j>=0&&j<T),good=()=>a.every((v,i)=>v===(i+1)%T),grid=gridOf(N);if(N===3)grid.style.width='min(100%,360px)';
  const draw=()=>{grid.innerHTML='';a.forEach((v,i)=>{const x=h('button','tile'+(v?'':' z')+(v===i+1?' ok':''),v||'');x.onclick=()=>{if(solved||!v)return;const z=a.indexOf(0);if(!nb(z).includes(i))return shake(x);a[z]=v;a[i]=0;move();blip(500);draw();if(good())win()};grid.append(x)});
    stat(`${a.filter((v,i)=>v&&v===i+1).length}/${T-1} blocs en place`)};
  b.append(grid);draw();
  return['Termine la première ligne, puis la première colonne, et n\'y touche plus. Pour caler le dernier bloc d\'une ligne, sors-le d\'abord juste en dessous de sa place.',...seqHints(d.sol,x=>x,', ')]}};

ENG.laser={kind:'Miroirs',brief:d=>'Le laser entre par la gauche. Clique sur les miroirs pour les basculer ( / ou \\ ) et guide le faisceau jusqu\'au récepteur ◆.',
init(b,d){const N=d.n,S=N*100,mir={...d.mir},wrap=h('div','las'),grid=gridOf(N),ov=h('div');
  const trace=()=>{let r=d.row,c=-1,dx=1,dy=0;const pts=[[0,r*100+50]];for(let s=0;s<400;s++){r+=dy;c+=dx;if(r<0||r>=N||c<0||c>=N)return{pts:[...pts,[c*100+50-dx*50,r*100+50-dy*50]],hit:false};
      const k=r*N+c;if(k===d.T)return{pts:[...pts,[c*100+50,r*100+50]],hit:true};if(mir[k]){pts.push([c*100+50,r*100+50]);[dx,dy]=mir[k]==='/'?[-dy,-dx]:[dy,dx]}}return{pts,hit:false}};
  const draw=()=>{grid.innerHTML='';for(let k=0;k<N*N;k++){if(mir[k]){const x=h('button','cell mir',SVG(100,mir[k]==='/'?'<line x1="15" y1="85" x2="85" y2="15"/>':'<line x1="15" y1="15" x2="85" y2="85"/>'));x.dataset.k=k;x.setAttribute('aria-label','miroir '+pos(k,N));
        x.onclick=()=>{if(solved)return;mir[k]=mir[k]==='/'?'\\':'/';move();blip(560);draw()};grid.append(x)}
      else grid.append(h('div','cell',k===d.T?SVG(100,'<path d="M50 14 86 50 50 86 14 50Z" fill="none" stroke="#ff2bd6" stroke-width="7"/>'):''))}
    const{pts,hit}=trace(),p=pts.map(q=>q.join()).join(' '),y=d.row*100+50;
    ov.innerHTML=`<svg class="ov" viewBox="0 0 ${S} ${S}"><polyline points="${p}" fill="none" stroke="${hit?'#39ff88':'#ff3b5c'}" stroke-width="16" opacity=".35" stroke-linejoin="round"/><polyline points="${p}" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><polygon points="0,${y-24} 28,${y} 0,${y+24}" fill="#00f0ff"/></svg>`;
    stat(hit?'Signal reçu !':'Faisceau perdu…');if(hit)win()};
  wrap.append(grid,ov);b.append(wrap);draw();const f=([i,o])=>`${pos(i,N)} en ${o}`,s=d.sol;
  return['Raisonne à l\'envers : pars du récepteur et cherche quels miroirs partagent sa ligne ou sa colonne sans obstacle entre les deux.',
    `Le bon trajet touche ${s.length} miroirs. Le premier est ${f(s[0])}${s.length>4?`, le deuxième ${f(s[1])}`:''}.`,`Règle ${s.slice(0,-1).map(f).join(', ')}. Il ne manque que le dernier miroir : ${pos(s[s.length-1][0],N)}.`]}};

const gateEval=(e,v)=>typeof e==='number'?v[e]:e[0]==='!'?1-gateEval(e[1],v):e[0]==='x'?gateEval(e[1],v)^gateEval(e[2],v):e[0]==='&'?gateEval(e[1],v)&gateEval(e[2],v):gateEval(e[1],v)|gateEval(e[2],v);
ENG.gates={kind:'Logique booléenne',brief:d=>`Règle les ${d.n} interrupteurs pour que les ${d.outs.length} sorties s'allument ensemble. ⊕ = l'un ou l'autre mais pas les deux, ∧ = ET, ∨ = OU, ¬ = NON.`,
init(b,d){const I='ABCDEFGH',v=Array(d.n).fill(0),OP={x:'⊕','&':'∧','|':'∨'},wrap=h('div','gates'),ins=h('div','inputs'),list=h('div','outs');
  const fmt=(e,top)=>typeof e==='number'?`<span class="v${v[e]}">${I[e]}</span>`:e[0]==='!'?'¬'+fmt(e[1]):`${top?'':'('}${fmt(e[1])} ${OP[e[0]]} ${fmt(e[2])}${top?'':')'}`;
  const draw=()=>{[...ins.children].forEach((x,i)=>{x.classList.toggle('on',!!v[i]);x.innerHTML=`${I[i]}<small>${v[i]}</small>`});const res=d.outs.map(o=>gateEval(o,v));
    list.innerHTML=d.outs.map((o,i)=>`<div class="out"><b>S${i+1}</b><span>${fmt(o,1)}</span><span class="led ${res[i]?'on':''}"></span></div>`).join('');const n=res.filter(Boolean).length;stat(`${n}/${res.length} sorties actives`);if(n===res.length)win()};
  v.forEach((_,i)=>{const x=h('button','sw');x.onclick=()=>{if(solved)return;v[i]^=1;move();blip(v[i]?720:360);draw()};ins.append(x)});
  wrap.append(ins,list);b.append(wrap);draw();const say=k=>range(k).map(i=>`${I[i]} = ${d.sol[i]}`).join(', ');
  return['Un ∧ exige que ses deux côtés soient vrais : commence par les sorties qui en contiennent, elles fixent des valeurs. Garde les ∨ pour la fin. Il n\'existe qu\'une seule combinaison.',`Valeurs sûres : ${say(Math.max(1,d.n/3|0))}.`,`Valeurs sûres : ${say(d.n-2)}. Il reste deux interrupteurs, donc quatre essais au plus.`]}};

ENG.jugs={kind:'Transvasement',brief:d=>`Des cellules de ${d.C.join(', ')} unités, sans graduation. Un transfert vide la source ou remplit la destination. Objectif : ${d.goal.join(' / ')}. Minimum : ${d.sol.length} transferts.`,
init(b,d){const C=d.C,mx=Math.max(...C);let v=C.map((c,i)=>i?0:c),s=-1,hist=[];const wrap=h('div','jugs'),und=h('button','btn m','⌫ Annuler');wrap.style.gridTemplateColumns=`repeat(${C.length},minmax(0,1fr))`;const good=()=>v+''===d.goal+'';
  const draw=()=>{wrap.innerHTML='';C.forEach((c,i)=>{const x=h('button','jug'+(s===i?' sel':''),`<span class="tank" style="height:${c/mx*230}px"><span style="height:${v[i]/c*100}%"></span></span><b>${v[i]}<small>/${c}</small></b><small>but ${d.goal[i]}</small>`);x.setAttribute('aria-label',`cellule de ${c}, contient ${v[i]}`);
      x.onclick=()=>{if(solved)return;if(s<0){if(!v[i])return shake(x);s=i;blip(500)}else if(s===i)s=-1;else{const q=Math.min(v[s],c-v[i]);if(!q){s=-1;draw();return blip(140)}hist.push([...v]);v=v.map((z,k)=>k===s?z-q:k===i?z+q:z);s=-1;move();blip(640,.12)}draw()};wrap.append(x)});
    und.disabled=!hist.length||solved;stat(good()?'Charge équilibrée !':s<0?'Choisis la cellule source':'Choisis la destination');if(good())win()};
  und.onclick=()=>{if(solved||!hist.length)return;v=hist.pop();s=-1;blip(300);draw()};b.append(wrap,und);draw();
  return[C.length>3?'Isole d\'abord un premier 8 en vidant la grande cellule dans deux autres. La plus petite sert ensuite de tampon pour ajuster le reste.':'Tourne toujours dans le même sens entre les cellules, sans jamais défaire le transfert précédent : chaque tour fait apparaître une nouvelle quantité.',...seqHints(d.sol,([i,j])=>`${C[i]}→${C[j]}`,', ')]}};

ENG.flow={kind:'Liaisons',brief:d=>`Relie chaque paire de même couleur. Les câbles ne se croisent jamais et doivent occuper les ${d.n*d.n} cases. Glisse depuis une borne, ou touche les cases une à une.`,
init(b,d){const N=d.n,T=N*N,S=N*100,E=d.sol.map(p=>[p[0],p[p.length-1]]),K=['#ff2bd6','#00f0ff','#f5ff3b','#39ff88','#ff7a1a','#9d5bff','#f2f0ff','#ff6b7d'],P=E.map(()=>[]);let a=-1,down=false,last=-1;
  const wrap=h('div','las wire'),grid=gridOf(N),ov=h('div');range(T).forEach(()=>grid.append(h('div','cell')));
  const end=i=>E.findIndex(e=>e.includes(i)),full=k=>P[k].length>1&&E[k].includes(P[k][P[k].length-1]),adj=(x,y)=>Math.abs((x/N|0)-(y/N|0))+Math.abs(x%N-y%N)===1,xy=i=>[i%N*100+50,(i/N|0)*100+50];
  const draw=()=>{ov.innerHTML=`<svg class="ov" viewBox="0 0 ${S} ${S}">${P.map((p,k)=>p.length>1?`<polyline points="${p.map(i=>xy(i).join()).join(' ')}" fill="none" stroke="${K[k]}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>`:'').join('')}${E.map((e,k)=>e.map(i=>`<circle cx="${xy(i)[0]}" cy="${xy(i)[1]}" r="34" fill="${K[k]}" stroke="${k===a?'#fff':'#07060d'}" stroke-width="6"/><text x="${xy(i)[0]}" y="${xy(i)[1]}">${k+1}</text>`).join('')).join('')}</svg>`;
    const n=new Set(P.filter(p=>p.length>1).flat()).size,f=E.filter((_,k)=>full(k)).length;stat(`${f}/${E.length} paires reliées, ${n}/${T} cases câblées`);if(f===E.length&&n===T){down=false;win()}};
  const cut=(i,k)=>P.forEach((o,j)=>{const z=o.indexOf(i);if(j!==k&&z>=0)P[j]=o.slice(0,z)});
  const step=i=>{if(a<0||solved)return;const p=P[a],k=p.indexOf(i);if(k>=0){if(k<p.length-1){P[a]=p.slice(0,k+1);draw()}return}
    if(!p.length||full(a)||!adj(p[p.length-1],i)||(end(i)>=0&&end(i)!==a))return;cut(i,a);P[a]=[...p,i];blip(400+P[a].length*30,.04);draw()};
  const at=e=>{const r=grid.getBoundingClientRect(),c=Math.floor((e.clientX-r.left)/r.width*N),y=Math.floor((e.clientY-r.top)/r.height*N);return c<0||y<0||c>=N||y>=N?-1:y*N+c};
  wrap.onpointerdown=e=>{if(solved)return;const i=at(e);if(i<0)return;e.preventDefault();down=true;last=i;try{wrap.setPointerCapture(e.pointerId)}catch(_){/* pointeur déjà relâché */}move();
    const k=end(i),o=P.findIndex(p=>p.includes(i));if(k>=0&&k===a&&P[a].length&&!full(a)&&P[a][0]!==i&&adj(P[a][P[a].length-1],i))return step(i);
    if(k>=0){a=k;P[k]=[i];blip(500);draw()}else if(o>=0){a=o;P[o]=P[o].slice(0,P[o].indexOf(i)+1);draw()}else step(i)};
  wrap.onpointermove=e=>{if(!down)return;const i=at(e);if(i<0||i===last)return;last=i;step(i)};wrap.onpointerup=wrap.onpointercancel=()=>{down=false};
  wrap.append(grid,ov);b.append(wrap);draw();
  const lay=ks=>()=>{ks.forEach(k=>{d.sol[k].forEach(i=>cut(i,k));P[k]=[...d.sol[k]]});a=-1;draw();return`J'ai posé ${ks.length>1?'les câbles':'le câble'} ${ks.map(k=>k+1).join(', ')} au bon endroit. Construis autour.`};
  const long=range(E.length).sort((x,y)=>d.sol[y].length-d.sol[x].length);
  return['Un câble qui longe un bord en vaut souvent deux : regarde d\'abord les bornes proches des coins. Si une case isolée n\'a plus que deux voisines libres, un câble passe forcément par les deux.',lay(long.slice(0,1)),lay(long.slice(0,Math.ceil(E.length/2)))]}};
