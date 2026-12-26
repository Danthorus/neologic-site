// Outils communs à tous les moteurs de casse-tête.
const $=s=>document.querySelector(s);
const h=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
const SVG=(w,inner)=>`<svg viewBox="0 0 ${w} ${w}">${inner}</svg>`;
const rng=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const range=n=>Array.from({length:n},(_,i)=>i);
const plur=(n,w)=>`${n} ${w}${n>1?'s':''}`;
const pos=(i,n)=>`L${(i/n|0)+1}C${i%n+1}`;                       // L2C3 = ligne 2, colonne 3
const first=(a,f)=>a.slice(0,Math.max(1,Math.min(a.length-1,Math.round(a.length*f))));
const ARROW={U:'↑',D:'↓',L:'←',R:'→'};
// Indices 2 et 3 d'un casse-tête dont la solution est une suite de coups.
const seqHints=(sol,fmt,sep=' ')=>[
  `Recommence, puis joue ces ${first(sol,.33).length} premiers coups : ${first(sol,.33).map(fmt).join(sep)}`,
  `Depuis le départ, voici ${first(sol,.8).length} coups sur ${sol.length} : ${first(sol,.8).map(fmt).join(sep)}. La fin est à toi.`];
// Indices 2 et 3 d'une grille à compléter : quelques cases, puis la plupart.
const cellHints=(cells,fmt,a=.2,z=.65)=>{const o=[...cells].sort((x,y)=>(x*7919+13)%101-(y*7919+13)%101),pick=f=>first(o,f).sort((x,y)=>x-y).map(fmt).join(', ');
  return[`Des valeurs sûres : ${pick(a)}.`,`Presque tout : ${pick(z)}.`]};

let moves=0,solved=false,ac=null,onWin=()=>{},onStat=()=>{};
const blip=(f=520,d=.06)=>{try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=f;g.gain.value=.04;g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){/* son facultatif */}};
const stat=t=>{$('#stat').textContent=t;onStat()};
const move=()=>{moves++;$('#moves').textContent=moves};
const shake=el=>{el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake');blip(140,.12)};
const win=()=>{if(solved)return;solved=true;onWin()};

const arrows=(b,go,undo)=>{const pad=h('div','pad');
  [['▲',-1,0,2],['◀',0,-1,4],['⌫'],['▶',0,1,6],['▼',1,0,8]].forEach(([t,r,c,k])=>{const x=h('button','',t);x.style.gridArea=k?`${Math.ceil(k/3)}/${(k-1)%3+1}`:'2/2';x.setAttribute('aria-label',{'▲':'haut','◀':'gauche','▶':'droite','▼':'bas'}[t]||'annuler');x.onclick=k?()=>go(r,c):undo;pad.append(x)});
  b.onkey=e=>{const d={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];if(d){e.preventDefault();go(...d)}};return pad};
const gridOf=(n,cls='')=>{const g=h('div','grid '+cls);g.style.setProperty('--n',n);return g};
// Pavé de chiffres : put(0) efface.
const numpad=(b,vals,put)=>{const np=h('div','np');[...vals,0].forEach(n=>{const x=h('button','',n||'⌫');x.dataset.v=n;x.onclick=()=>{if(!solved)put(n,x)};np.append(x)});
  let last='',at=0;
  b.onkey=e=>{if(solved)return;if(/^\d$/.test(e.key)){const two=Date.now()-at<900?+(last+e.key):0,n=vals.includes(two)&&two>9?two:+e.key;last=e.key;at=Date.now();if(vals.includes(n))put(n,np.children[vals.indexOf(n)])}if(e.key==='Backspace')put(0,np.lastChild)};return np};
const ENG={};
