// Data: značka, název, cena, displej, foťáky (MP), baterie, čip, RAM, úložiště, barva, tvar modulu
const PHONES = [
['Apple','iPhone 17 Pro Max',36990,6.9,'48+48+48',5088,'A19 Pro',12,256,'#c2622d','bar'],
['Apple','iPhone 17 Pro',32990,6.3,'48+48+48',4252,'A19 Pro',12,256,'#26355c','bar'],
['Apple','iPhone 17',22990,6.3,'48+48',3692,'A19',8,256,'#a99bd0','column'],
['Samsung','Galaxy S26 Ultra',35990,6.9,'200+50+50+10',5000,'Snapdragon 8 Elite Gen 5',12,256,'#4b4668','column'],
['Samsung','Galaxy S26',23990,6.3,'50+12+10',4300,'Exynos 2600',12,256,'#7da2d6','column'],
['Samsung','Galaxy Z Flip7',28990,6.9,'50+12',4300,'Exynos 2500',12,256,'#1f3f8f','column'],
['Xiaomi','17 Ultra',36990,6.9,'50+200+50',6000,'Snapdragon 8 Elite Gen 5',16,512,'#2d4a40','circle'],
['Xiaomi','15T Pro',17999,6.83,'50+50+12',5500,'Dimensity 9400+',12,256,'#8a7b66','square'],
['Xiaomi','Redmi Note 15 Pro+',11499,6.83,'200+8',6500,'Snapdragon 7s Gen 4',8,256,'#5b4a8a','square'],
['Google','Pixel 10 Pro XL',31990,6.8,'50+48+48',5200,'Tensor G5',16,256,'#8d9a90','bar'],
['Google','Pixel 10',21990,6.3,'48+13+10.8',4970,'Tensor G5',12,128,'#3f51b5','bar'],
['Google','Pixel 10a',13490,6.3,'48+13',5100,'Tensor G4',8,128,'#c75b6b','bar']
].map(([brand,name,price,disp,mp,bat,chip,ram,rom,c,cam],id)=>({id,brand,name,price,disp,mp,bat,chip,ram,rom,c,cam,n:mp.split('+').length}));

const WALLS={aurora:['#042f2e','#22d3ee','#7c3aed'],sunset:['#4c1d95','#f43f5e','#fbbf24'],orbit:['#020617','#1d4ed8','#c084fc']};
function shape(o,x){ // jeden telefon: záda (x) nebo displej
  const {c='#333',frame='#9ca3af',back='matte',wall='aurora',cam='square',n=3,front=false}=o, w=WALLS[wall], id='g'+x+(front?'f':'b');
  let s=`<g transform="translate(${x},10)"><rect width="260" height="540" rx="46" fill="${frame}"/><rect x="7" y="7" width="246" height="526" rx="40" fill="${front?'#000':c}"/>`;
  if(front) return s+`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${w[0]}"/><stop offset=".55" stop-color="${w[1]}"/><stop offset="1" stop-color="${w[2]}"/></linearGradient><rect x="14" y="14" width="232" height="512" rx="34" fill="url(#${id})"/>${wall=='orbit'?'<g fill="none" stroke="#fff6"><circle cx="130" cy="330" r="60"/><ellipse cx="130" cy="330" rx="105" ry="32"/></g>':''}<rect x="92" y="26" width="76" height="24" rx="12" fill="#000"/><text x="130" y="130" text-anchor="middle" font-family="sans-serif" font-size="58" font-weight="200" fill="#fff">9:41</text></g>`;
  if(back=='gloss'||back=='gradient') s+=`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff" stop-opacity=".45"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="${back=='gradient'?'#2563eb':'#000'}" stop-opacity="${back=='gradient'?.9:.3}"/></linearGradient><rect x="7" y="7" width="246" height="526" rx="40" fill="url(#${id})"/>`;
  if(back=='carbon') s+=`<pattern id="${id}" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 0h6v6H0zM6 6h6v6H6z" fill="#0006"/></pattern><rect x="7" y="7" width="246" height="526" rx="40" fill="url(#${id})"/>`;
  const L={square:[[62,62],[126,62],[62,126],[126,126],[94,94]],column:[0,1,2,3,4].map(i=>[58,60+i*52]),bar:[0,1,2,3,4].map(i=>[52+i*39,80]),circle:[[130,70],[82,106],[178,106],[101,160],[159,160]]}[cam];
  const mod={square:'<rect x="24" y="24" width="140" height="140" rx="36"/>',column:'',bar:'<rect x="20" y="42" width="220" height="76" rx="38"/>',circle:'<circle cx="130" cy="119" r="92"/>'}[cam];
  const r=cam=='bar'?(n>3?17:23):cam=='square'?27:23;
  s+=`<g fill="#0004" stroke="${frame}" stroke-width="2">${mod}</g>`;
  L.slice(0,n).forEach(([a,b])=>s+=`<circle cx="${a}" cy="${b}" r="${r}" fill="#08080c" stroke="${frame}" stroke-width="3"/><circle cx="${a}" cy="${b}" r="${r*.45}" fill="#1e2a5a"/><circle cx="${a-r*.18}" cy="${b-r*.18}" r="${r*.13}" fill="#fff" opacity=".7"/>`);
  return s+'</g>';
}
const phone=o=>`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="560" viewBox="0 0 600 560">${shape(o,25)}${shape({...o,front:true},315)}</svg>`;
//UI
const $=s=>document.querySelector(s), money=v=>v.toLocaleString('cs-CZ')+' Kč';
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
let favs=store.get('pv-fav',[]), onlyFav=false;
const img=p=>`assets/phone-${p.id}.svg`, full=p=>p.brand+' '+p.name;
const heart=p=>`<button data-fav="${p.id}" aria-pressed="${favs.includes(p.id)}" aria-label="Oblíbený: ${full(p)}">♥</button>`;

function render(){
  const q=$('#q').value.trim().toLowerCase(), b=$('#brand').value, max=+$('#price').value;
  $('#out').textContent=money(max); $('#count').textContent=favs.length;
  const list=PHONES.filter(p=>(full(p)+' '+p.chip).toLowerCase().includes(q)&&(!b||p.brand==b)&&p.price<=max&&(!onlyFav||favs.includes(p.id)));
  $('#grid').innerHTML=list.map(p=>`<article class="card glass"><img src="${img(p)}" alt="${full(p)}" loading="lazy"><h3>${full(p)}</h3><p>${p.disp}″, ${p.bat} mAh, ${p.ram}/${p.rom} GB</p><strong>${money(p.price)}</strong><div><button class="btn" data-detail="${p.id}">Detail</button>${heart(p)}</div></article>`).join('')||'<p>Nic neodpovídá. Zvyšte cenu nebo zrušte hledání a filtry.</p>';
}
const ROWS=[['Displej','disp',v=>v+'″'],['Fotoaparát','mp',v=>v+' MP'],['Baterie','bat',v=>v+' mAh'],['Procesor','chip',v=>v],['RAM','ram',v=>v+' GB'],['Úložiště','rom',v=>v+' GB'],['Cena','price',money]];
function detail(id){
  const p=PHONES[id];
  $('#detail').innerHTML=`<button data-close>✕ Zavřít</button> ${heart(p)}<h2>${full(p)}</h2><img src="${img(p)}" alt="${full(p)} zezadu a zepředu"><table>${ROWS.map(([l,k,f])=>`<tr><th>${l}</th><td>${f(p[k])}</td></tr>`).join('')}</table><p></p><button class="btn" data-compare="${id}">Porovnat tento telefon</button>`;
  if(!$('#detail').open) $('#detail').showModal();
}
function compare(){
  const a=PHONES[$('#a').value], b=PHONES[$('#b').value];
  const win=(x,y,k)=>['bat','ram','rom','price'].includes(k)&&(k=='price'?x[k]<y[k]:x[k]>y[k])?' class="win"':'';
  $('#table').innerHTML=`<tr><th></th><th>${full(a)}</th><th>${full(b)}</th></tr><tr><th></th>${[a,b].map(p=>`<td><img src="${img(p)}" alt="" width="150"></td>`).join('')}</tr>`+ROWS.map(([l,k,f])=>`<tr><th>${l}</th><td${win(a,b,k)}>${f(a[k])}</td><td${win(b,a,k)}>${f(b[k])}</td></tr>`).join('');
}
document.addEventListener('click',e=>{
  const t=e.target.closest('button,nav a'); if(!t) return;
  const d=t.dataset;
  if(t.matches('nav a')) menu(false);
  if(d.detail) detail(+d.detail);
  if(d.fav){const id=+d.fav;favs=favs.includes(id)?favs.filter(x=>x!=id):[...favs,id];store.set('pv-fav',favs);render();document.querySelectorAll(`[data-fav="${id}"]`).forEach(x=>x.setAttribute('aria-pressed',favs.includes(id)))}
  if('close' in d) $('#detail').close();
  if(d.compare){$('#a').value=d.compare;if($('#b').value==d.compare)$('#b').value=(+d.compare+1)%PHONES.length;compare();$('#detail').close();$('#porovnani').scrollIntoView()}
});
const menu=o=>{$('#nav').classList.toggle('open',o);$('#burger').setAttribute('aria-expanded',o)};
$('#burger').onclick=()=>menu(!$('#nav').classList.contains('open'));
const theme=l=>{document.documentElement.classList.toggle('light',l);store.set('pv-light',l)};
theme(store.get('pv-light',false));
$('#theme').onclick=()=>theme(!document.documentElement.classList.contains('light'));
['q','brand','price'].forEach(i=>$('#'+i).oninput=render);
$('#favs').onclick=e=>{onlyFav=!onlyFav;e.currentTarget.setAttribute('aria-pressed',onlyFav);render()};
['a','b'].forEach((i,n)=>{const s=$('#'+i);s.innerHTML=PHONES.map(p=>`<option value="${p.id}">${full(p)}</option>`).join('');s.value=n*3;s.onchange=compare});

// Konfigurátor
const cfg=$('#cfg'), config=()=>Object.fromEntries(new FormData(cfg));
const preview=()=>$('#preview').innerHTML=phone(config());
cfg.oninput=preview; cfg.onsubmit=e=>e.preventDefault();
$('#save').onclick=()=>{
  const i=new Image();
  i.onload=()=>{const c=document.createElement('canvas');c.width=1200;c.height=1120;c.getContext('2d').drawImage(i,0,0,1200,1120);const a=document.createElement('a');a.href=c.toDataURL('image/png');a.download='phoneverse-navrh.png';a.click()};
  i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(phone(config()));
};

// Generátor: rozpoznání klíčových slov
const COLORS=[['cern','černá','#111116'],['bil','bílá','#e8e8ee'],['fialov','fialová','#7c3aed'],['modr','modrá','#2563eb'],['cerven','červená','#dc2626'],['zelen','zelená','#15803d'],['zlat','zlatá','#c9a24b'],['stribr','stříbrná','#b8bec9'],['ruzov','růžová','#ec4899'],['oranz','oranžová','#ea580c'],['zlut','žlutá','#eab308'],['sed','šedá','#6b7280']];
let design;
function parse(text){
  const t=text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const hits=COLORS.flatMap(c=>[...t.matchAll(new RegExp('\\b'+c[0],'g'))].map(m=>({i:m.index,c}))).sort((a,b)=>a.i-b.i);
  const r=t.search(/\bram(?!\w*\s*\d)/);
  const fr=r<0?null:hits.filter(h=>h.i<r&&r-h.i<30).pop()||hits.find(h=>h.i>r&&h.i-r<20);
  const body=hits.find(h=>h!==fr);
  const num=t.match(/(\d|jedn\w*|dvem?a?|dvou|tremi|tri|ctyrmi|ctyri|peti|pet)\s+(?:\w+\s+)?(?:fotak|fotoaparat|kamer|objektiv)/);
  let n=3; if(num){const w=num[1];n=+w||(w[0]=='j'?1:w[0]=='d'?2:w[0]=='t'?3:w[0]=='c'?4:5)}
  n=Math.min(5,Math.max(1,n));
  const pick=(list,def)=>(list.find(([re])=>re.test(t))||[,def])[1];
  return {c:body?body.c[2]:'#1f2937',frame:fr?fr.c[2]:'#9ca3af',n,
    back:pick([[/karbon/,'carbon'],[/lesk|sklen/,'gloss'],[/gradient|prechod|futurist/,'gradient']],'matte'),
    cam:pick([[/kruh|kulat/,'circle'],[/svisl/,'column'],[/list[au]|vodorovn/,'bar']],'square'),
    wall:pick([[/zapad|slunc/,'sunset'],[/futurist|vesmir|orbit/,'orbit']],'aurora'),
    info:`Rozpoznáno: tělo ${body?body.c[1]:'neuvedeno (grafitová)'}, rám ${fr?fr.c[1]:'neuveden (stříbrošedý)'}, objektivů ${n}${num?'':' (výchozí)'}.`};
}
$('#gen').onsubmit=e=>{e.preventDefault();design=parse($('#prompt').value);$('#found').textContent=design.info;$('#result').innerHTML=phone(design);$('#toStudio').hidden=false};
$('#toStudio').onclick=()=>{for(const k of ['c','frame','back','wall','cam','n'])cfg.elements[k].value=design[k];preview();$('#studio').scrollIntoView()};

const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}}),{threshold:.02});
document.querySelectorAll('.reveal').forEach(s=>io.observe(s));
render(); compare(); preview();
