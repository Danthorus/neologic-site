// Moteurs 2/3 : déplacements, parcours et manipulations.
ENG.sokoban={kind:'Poussée',brief:d=>'Pousse les paquets jaunes sur les ports ◇. Tu ne peux que pousser, un seul à la fois, jamais tirer. Flèches du clavier ou pavé ci-dessous.',
init(b,d){const map=d.map,W=map[0].length;let walls=new Set(),dots=new Set(),boxes=new Set(),p,hist=[];
  map.forEach((row,r)=>[...row].forEach((ch,c)=>{const k=r*W+c;if(ch==='#')walls.add(k);if('.+*'.includes(ch))dots.add(k);if('$*'.includes(ch))boxes.add(k);if('@+'.includes(ch))p=k}));const grid=gridOf(W,'sok');
  const draw=()=>{grid.innerHTML=range(W*map.length).map(k=>`<div class="${walls.has(k)?'wall':'flr'}${dots.has(k)?' dot':''}${boxes.has(k)?' box':''}${p===k?' ply':''}"></div>`).join('');const n=[...boxes].filter(k=>dots.has(k)).length;stat(`${n}/${dots.size} paquets sur un port`);if(n===dots.size)win()};
  const go=(dr,dc)=>{if(solved)return;const s=dr*W+dc,t=p+s;if(walls.has(t))return blip(140);if(boxes.has(t)){if(walls.has(t+s)||boxes.has(t+s))return shake(grid);hist.push([p,new Set(boxes)]);boxes.delete(t);boxes.add(t+s)}else hist.push([p,new Set(boxes)]);p=t;move();blip(420);draw()};
  b.append(grid,arrows(b,go,()=>{if(solved||!hist.length)return;[p,boxes]=hist.pop();blip(300);draw()}));draw();
  return['Un paquet poussé dans un coin sans port est perdu. Repère d\'abord de quel côté tu dois te placer pour chaque poussée, et utilise ⌫ sans compter.',...seqHints([...d.sol],m=>ARROW[m])]}};

ENG.ice={kind:'Glissade',brief:d=>`Sol gelé : ta sonde glisse jusqu'au prochain obstacle. Elle doit s'arrêter pile sur ◇, la traverser ne suffit pas. Minimum : ${d.sol.length} coups.`,
init(b,d){const N=d.n,W=new Set(d.w),G=d.g;let p=d.st,trail=[],hist=[];const grid=gridOf(N,'sok');
  const draw=()=>{grid.innerHTML=range(N*N).map(i=>`<div class="${W.has(i)?'wall':'flr ice'}${trail.includes(i)?' trail':''}${i===G?' dot':''}${i===p?' ply':''}"></div>`).join('');stat(p===G?'Sonde stabilisée !':trail.includes(G)?'Trop vite : tu as dépassé la cible.':'Choisis une direction');if(p===G)win()};
  const go=(dr,dc)=>{if(solved)return;let r=p/N|0,c=p%N;const t=[];while(r+dr>=0&&r+dr<N&&c+dc>=0&&c+dc<N&&!W.has((r+dr)*N+c+dc)){t.push(r*N+c);r+=dr;c+=dc}if(!t.length)return blip(140);hist.push(p);trail=t;p=r*N+c;move();blip(460,.12);draw()};
  b.append(grid,arrows(b,go,()=>{if(solved||!hist.length)return;p=hist.pop();trail=[];blip(300);draw()}));draw();
  return['Pars de la cible : contre quel mur ou bord la sonde peut-elle s\'arrêter dessus ? Cherche ensuite d\'où il faut arriver, et recommence en remontant.',...seqHints([...d.sol],m=>ARROW[m])]}};

ENG.twins={kind:'Double contrôle',brief:d=>`Deux sondes, une seule commande. Celle de droite inverse la gauche et la droite. Sers-toi des murs pour les désynchroniser et pose les deux sur leur ◇ au même moment. Minimum : ${d.sol.length} coups.`,
init(b,d){const N=d.n,W=d.W.map(w=>new Set(w)),G=d.g;let p=d.p,hist=[];const wrap=h('div','twin'),gs=[0,1].map(()=>{const g=gridOf(N,'sok');wrap.append(g);return g});
  const draw=()=>{gs.forEach((g,k)=>{g.innerHTML=range(N*N).map(i=>`<div class="${W[k].has(i)?'wall':'flr'}${i===G[k]?' dot':''}${i===p[k]?' ply'+(k?' mag':''):''}"></div>`).join('')});const n=p.filter((v,k)=>v===G[k]).length;stat(`${n}/2 sondes en place`);if(n===2)win()};
  const mv=(k,dr,dc)=>{const r=(p[k]/N|0)+dr,c=p[k]%N+dc;return r<0||c<0||r>=N||c>=N||W[k].has(r*N+c)?p[k]:r*N+c};
  const go=(dr,dc)=>{if(solved)return;const n=[mv(0,dr,dc),mv(1,dr,-dc)];if(n+''===p+'')return blip(140);hist.push(p);p=n;move();blip(440);draw()};
  b.append(wrap,arrows(b,go,()=>{if(solved||!hist.length)return;p=hist.pop();blip(300);draw()}));draw();
  return['Quand une sonde bute contre un mur, l\'autre avance seule : c\'est ton seul moyen de changer l\'écart entre elles. Cherche où bloquer l\'une pendant que l\'autre se place.',...seqHints([...d.sol],m=>ARROW[m])]}};

ENG.hanoi={kind:'Tours de Hanoï',brief:d=>`Amène les ${d.st.length} disques sur le socle de droite. Un seul à la fois, jamais un grand sur un plus petit. Minimum : ${d.sol.length} coups.`,
init(b,d){const n=d.st.length,P=[[],[],[]];for(let k=n-1;k>=0;k--)P[d.st[k]].push(k+1);let s=-1;const cols=['#ff2bd6','#b44bff','#3d7bff','#00f0ff','#39ff88'],wrap=h('div','han');
  const draw=()=>{wrap.innerHTML='';P.forEach((p,i)=>{const x=h('button','peg'+(s===i?' sel':''));x.setAttribute('aria-label','socle '+(i+1));p.forEach((k,j)=>{const e=h('div','disk'+(s===i&&j===p.length-1?' up':''));e.style.width=(25+k*14)+'%';e.style.background=cols[k-1];x.append(e)});
      x.onclick=()=>{if(solved)return;if(s<0){if(!p.length)return;s=i;blip(500)}else if(s===i)s=-1;else{const k=P[s][P[s].length-1];if(p.length&&p[p.length-1]<k){shake(x);s=-1}else{P[s].pop();p.push(k);s=-1;move();blip(640)}}draw();if(P[2].length===n)win()};wrap.append(x)});
    stat(P[2].length===n?'Pile reconstruite !':s<0?'Choisis un socle de départ':'Choisis le socle d\'arrivée')};
  b.append(wrap,h('p','legend','Socles 1, 2, 3 de gauche à droite.'));draw();
  return['Le plus grand disque ne bouge qu\'une fois, vers un socle vide. Tout le reste doit donc être empilé sur le socle du milieu à ce moment-là. Applique la même idée au disque suivant.',...seqHints(d.sol,([a,c])=>`${a+1}→${c+1}`,', ')]}};

ENG.euler={kind:'Tracé d\'un trait',brief:d=>`Parcours les ${d.E.length} liaisons, chacune une seule fois, sans lever le doigt. Clique un nœud de départ, puis les nœuds voisins.`,
init(b,d){const {V,E}=d,A=i=>'ABCDEFGHI'[i],used=new Set();let at=-1;const sv=h('div','eu');
  const draw=()=>{sv.innerHTML=`<svg viewBox="0 0 400 430">${E.map(([x,y],i)=>`<line class="${used.has(i)?'u':''}" x1="${V[x][0]}" y1="${V[x][1]}" x2="${V[y][0]}" y2="${V[y][1]}"/>`).join('')}${V.map(([x,y],k)=>`<g data-k="${k}" role="button" tabindex="0" aria-label="nœud ${A(k)}"><circle class="${at===k?'cur':''}" cx="${x}" cy="${y}" r="23"/><text x="${x}" y="${y}">${A(k)}</text></g>`).join('')}</svg>`;
    sv.querySelectorAll('g').forEach(g=>{const f=()=>tap(+g.dataset.k);g.onclick=f;g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f()}}});
    const free=E.some((e,i)=>e.includes(at)&&!used.has(i));stat(at<0?'Choisis un point de départ':used.size===E.length?'Circuit complet':free?`${used.size}/${E.length} liaisons tracées`:'Impasse ! Recommence.')};
  const tap=k=>{if(solved)return;if(at<0){at=k;blip(500);return draw()}const i=E.findIndex(e=>e.includes(at)&&e.includes(k)&&at!==k);if(i<0||used.has(i))return shake(sv);used.add(i);at=k;move();blip(600+used.size*30);draw();if(used.size===E.length)win()};
  b.append(sv);draw();const s=d.sol;
  return['Compte les liaisons de chaque nœud. Deux nœuds seulement en ont un nombre impair : le tracé commence sur l\'un et finit sur l\'autre.',`Pars de ${A(s[0])}. Tu arriveras en ${A(s[s.length-1])}. Début possible : ${s.slice(0,3).map(A).join(' → ')}.`,`Depuis le départ : ${first(s,.75).map(A).join(' → ')}. Termine seul.`]}};

ENG.knight={kind:'Parcours du cavalier',brief:d=>`La sonde saute en L, comme un cavalier aux échecs. Visite les ${d.r*d.c} cases une seule fois chacune, en partant du coin.`,
init(b,d){const N=d.c,T=d.r*N;let p=[0];const grid=gridOf(N,'tight'),und=h('button','btn m','⌫ Annuler'),L2=(x,y)=>Math.abs((x/N|0)-(y/N|0))*Math.abs(x%N-y%N)===2;
  const draw=()=>{const c=p[p.length-1];let free=0;[...grid.children].forEach((x,i)=>{const k=p.indexOf(i),can=k<0&&L2(c,i);if(can)free++;x.className='cell kn'+(k>=0?' vis':'')+(i===c?' cur':'')+(can?' can':'');x.textContent=k>=0?k+1:''});
    und.disabled=p.length<2||solved;stat(p.length===T?'Parcours complet !':free?`${p.length}/${T} cases visitées`:`Impasse à ${p.length}/${T} : annule quelques sauts.`);if(p.length===T)win()};
  range(T).forEach(i=>{const x=h('button');x.setAttribute('aria-label',pos(i,N));x.onclick=()=>{if(solved)return;if(p.includes(i)||!L2(p[p.length-1],i))return shake(x);p=[...p,i];move();blip(380+p.length*18);draw()};grid.append(x)});
  und.onclick=()=>{if(solved||p.length<2)return;p=p.slice(0,-1);blip(300);draw()};b.append(grid,und);draw();
  const back=n=>()=>{p=d.sol.slice(0,n);draw();return`J'ai rejoué pour toi les ${n-1} premiers sauts d'un parcours complet. Continue à partir de là.`};
  return['À chaque saut, compte les sorties encore libres de chaque case accessible et va vers celle qui en a le moins. Les coins et les bords passent en premier.',back(Math.round(T*.35)),back(Math.round(T*.7))]}};

const HACKERS=['Zed','Nyx','Orin','Brux','Sol','Kaé'];
ENG.bridge={kind:'Optimisation',brief:d=>`${d.A.length} hackers traversent une passerelle surveillée. Deux au maximum à la fois, toujours avec l'unique brouilleur, au rythme du plus lent. Fais passer tout le monde en ${d.max} minutes.`,
init(b,d){const A=d.A,MAX=d.max,side=A.map(()=>0);let jam=0,t=0,sel=[],hist=[];const wrap=h('div','brg'),act=h('div','btns mid'),btn=h('button','btn'),und=h('button','btn m','⌫ Annuler');act.append(btn,und);
  const draw=()=>{wrap.innerHTML='';[0,1].forEach(s=>{const z=h('div','bank',`<div class="lbl">${s?'Refuge':'Départ'}</div>`);
      A.forEach((m,i)=>{if(side[i]!==s)return;const x=h('button','ag'+(sel.includes(i)?' on':''),`<b>${HACKERS[i]}</b>${m} min`);x.dataset.k=i;x.disabled=s!==jam;x.onclick=()=>{if(solved||t>=MAX)return;if(sel.includes(i))sel=sel.filter(k=>k!==i);else if(sel.length<2)sel=[...sel,i];else return shake(x);blip(500);draw()};z.append(x)});if(jam===s)z.append(h('div','jam','◉ Brouilleur ici'));wrap.append(z)});
    const all=side.every(Boolean),lost=all?t>MAX:t>=MAX;und.disabled=!hist.length||solved;btn.disabled=!sel.length||lost||solved;btn.textContent=jam?'◂ Revenir':'Traverser ▸';
    stat(all&&!lost?`Tous passés en ${t} min !`:lost?`${t} min écoulées : repérés. Annule ou recommence.`:`${t}/${MAX} min écoulées`);if(all&&!lost)win()};
  btn.onclick=()=>{if(solved||!sel.length)return;hist.push([[...side],jam,t]);t+=Math.max(...sel.map(i=>A[i]));sel.forEach(i=>side[i]^=1);jam^=1;sel=[];move();blip(620);draw()};
  und.onclick=()=>{if(solved||!hist.length)return;const[s,j,m]=hist.pop();s.forEach((v,i)=>side[i]=v);jam=j;t=m;sel=[];blip(300);draw()};
  b.append(wrap,act);draw();const f=(g,k)=>g.map(i=>HACKERS[i]).join(' et ')+(k%2?' ←':' →'),say=n=>d.sol.slice(0,n).map(f).join(', ');
  return[A.length>3?'Envoyer le plus rapide accompagner chacun coûte trop cher. Et si les deux plus lents traversaient ensemble ? Il faut alors quelqu\'un de rapide déjà en face pour rapporter le brouilleur.':'Celui qui rapporte le brouilleur doit toujours être le plus rapide.',
    `Les ${d.sol.length>4?'trois':'deux'} premiers trajets : ${say(d.sol.length>4?3:2)}.`,`Tout sauf la fin : ${say(d.sol.length-1)}.`]}};
