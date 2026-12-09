(()=>{const f=document.querySelector('#field'),c=document.querySelector('#controls'),m=document.querySelector('#feedback'),s=document.querySelector('#score'),n=+document.querySelector('.gamebox').dataset.game;let done=0,total=0,selected=null,epoch=0,rec;const say=t=>m.textContent=t;const pic=(k,t='')=>{const story=n===3&&k==='dog'?'bruno':n===4&&k==='cat'?'buch':null;return `<img src="${story?'../assets/storybook/'+story+'.webp':'assets/'+k+'.webp'}" alt="${t||k}" draggable="false"${story?` class="storybook-character" onerror="this.onerror=null;this.src='assets/${k}.webp'"`:''}>`};function el(tag,cl,parent,html=''){let b=document.createElement(tag);b.className=cl;b.innerHTML=html;parent.append(b);return b}function btn(parent,html,fn,cl='gcard',label=''){let b=el('button',cl,parent,html);if(label)b.setAttribute('aria-label',label);b.onclick=fn;return b}function setup(k){total=k;s.textContent=`0 / ${k}`}function gain(t){s.textContent=`${++done} / ${total}`;say(done===total?'✓ '+t:t)}function drag(b,drop){let x,y,ghost;b.style.touchAction='none';b.onpointerdown=e=>{if(b.disabled)return;x=e.clientX;y=e.clientY;b.setPointerCapture(e.pointerId);selected=b};b.onpointermove=e=>{if(!b.hasPointerCapture(e.pointerId))return;if(!ghost&&Math.hypot(e.clientX-x,e.clientY-y)>8){ghost=b.cloneNode(true);ghost.classList.add('ghost');document.body.append(ghost)}if(ghost){ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px'}};b.onpointerup=e=>{if(ghost){ghost.remove();ghost=null;drop(document.elementFromPoint(e.clientX,e.clientY));} };b.onpointercancel=()=>{ghost?.remove();ghost=null}}function match(items,zones,finish){setup(items.length);let board=el('div','zones',f),tray=el('div','tray',f);function place(b,z){if(!b||b.disabled||!z)return;if(b.dataset.key!==z.dataset.key)return say('Спробуй інше місце.');b.disabled=true;b.classList.remove('chosen');z.append(b);selected=null;gain('Правильно!');if(done===total)finish?.()}zones.forEach(([img,key,label])=>{let z=el('div','zone',board,pic(img,label));z.dataset.key=key;z.tabIndex=0;z.setAttribute('role','button');z.setAttribute('aria-label',label);z.onclick=()=>place(selected,z);z.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();place(selected,z)}}});items.forEach(([img,key,label])=>{let b=btn(tray,pic(img,label),()=>{selected?.classList.remove('chosen');selected=b;b.classList.add('chosen')},'gcard',label);b.dataset.key=key;drag(b,t=>place(b,t?.closest('.zone')))});say('Перетягни картинку або торкнися її, а потім потрібного місця.')}function start(){epoch++;rec?.abort();done=0;selected=null;f.innerHTML='';c.innerHTML='';f.className='newgame g'+n; if(n===1)match([['fish','water','Риба'],['hare','land','Заєць'],['bird','air','Птах'],['butterfly','air','Метелик']],[['ice','water','Плаває'],['leaves','land','Стрибає'],['bird','air','Літає']]);if(n===2){
  setup(4);
  const lake=el('div','duck-lake',f);
  let kicks=0;
  const lanes=[
    {label:'Пальці з перетинкою',dy:57,shape:'M61 0C70 0 73 10 81 15L91 25Q80 37 63 40Q46 37 31 25L44 15Q50 4 61 0Z'},
    {label:'Пальці без перетинки',dy:126,shape:'M60 0V19L34 32M60 19V38M60 19L86 32'}
  ];
  const head=el('p','duck-steps',f);
  const kick=btn(c,'Відштовхнутися від води',()=>{
    if(kicks>=4)return;
    kicks++;draw();
    gain(kicks===4?'За однакову кількість поштовхів ширша лапка просунула каченя далі.':'Порівняй відстань після однакового поштовху.');
    kick.disabled=kicks===4;
  });
  function draw(){
    lake.innerHTML=`<svg viewBox="0 0 360 178" role="img" aria-label="Два каченята після ${kicks} поштовхів: з перетинкою просувається далі"><defs><linearGradient id="duck-water" x2="0" y2="1"><stop stop-color="#d9f4ed"/><stop offset="1" stop-color="#6eb4bd"/></linearGradient><linearGradient id="duck-down" x2="0" y2="1"><stop stop-color="#fff3b6"/><stop offset=".68" stop-color="#f3cd72"/><stop offset="1" stop-color="#d2934e"/></linearGradient><pattern id="duck-ripple" width="46" height="33" patternUnits="userSpaceOnUse"><path d="M5 9q9-3 20 0m1 13q8-3 15 0" fill="none" stroke="#f2fff8" stroke-opacity=".49" stroke-width="1.4" stroke-linecap="round"/></pattern></defs><rect width="360" height="178" rx="16" fill="url(#duck-water)" stroke="#61888e" stroke-width="2"/><rect x="6" y="6" width="348" height="166" rx="14" fill="url(#duck-ripple)"/><path d="M0 26Q10 19 19 24T38 29Q45 33 50 31M309 149q13-5 24-3t27-2" stroke="#5b9789" stroke-width="2" fill="none"/><g fill="#95b880" stroke="#648b6e" stroke-width="1.4"><path d="M340 23q-7-10-17-5q1 10 15 12l4-5q8 6 12-3q-1-8-8-8Z"/><path d="M15 152q-8-8-13 0q-2 9 9 11l5-5q8 3 13-4q4-8-8-9Z"/></g><path d="M30 25V157M330 25V157" stroke="#19577d" stroke-width="1.5" stroke-dasharray="5 5"/><path d="M18 91H342" stroke="#fff" stroke-width="2" stroke-dasharray="6 6"/>${lanes.map(({label,dy,shape},i)=>{const x=34+kicks*(i===0?64:31);return `<g transform="translate(0 ${dy})"><path d="M30 20H${x}" stroke="#196a9b" stroke-width="4" stroke-linecap="round"/><g transform="translate(${x} 0)"><path d="M-29 16q11-5 29-4q16 2 35 1M-21 22q16-5 29-2q14 1 20-1" fill="none" stroke="#f8fff6" stroke-width="2" stroke-linecap="round" opacity=".75"/><path d="M-14 8l-10-10 13 4a19 12 0 1 1 33 5q-2 5-9 8H-7Z" fill="url(#duck-down)" stroke="#785b46" stroke-width="1.7"/><circle cx="12" cy="-6" r="10" fill="url(#duck-down)" stroke="#94704a" stroke-width="1.4"/><path d="M-8 5q3 7 10 4q6-1 5-6" stroke="#be8650" stroke-width="1.45" fill="#ffdf92"/><circle cx="16" cy="-8" r="1.8" fill="#263749"/><circle cx="16.5" cy="-8.7" r=".5" fill="#fffde9"/><path d="M21 -6h10l-7 5Z" fill="#e98142"/></g></g>`}).join('')}</svg>`;
    head.innerHTML=lanes.map(({label,shape},i)=>`<span><svg viewBox="28 -2 66 46" aria-hidden="true"><path d="${shape}" fill="${i?'none':'#ffc26f'}" stroke="#9a532d" stroke-width="${i?5:2}" stroke-linecap="round"/></svg>${label}</span>`).join('');
  }
  draw();
  say('Натисни кнопку. Обидві моделі відштовхнуться від води одночасно.');
}if(n===3)match(['dog','bird','hare','cat'].map(k=>['track-'+k,k,'Слід']),[['dog','dog','Бруно'],['bird','bird','Птах'],['hare','hare','Заєць'],['cat','cat','Буч']]);if(n===4){setup(1);let pos=42,light=1,goal=6,blocks=new Set([1,8,15,16,17,29,30,32,33,26,19,12,46,47]);let grid=el('div','room',f);function draw(){grid.innerHTML='';grid.style.filter=`brightness(${[.08,.65,1][light]})`;for(let i=0;i<49;i++)btn(grid,i===pos?pic('cat','Буч'):i===goal?'🛏️':blocks.has(i)?'🪑':'',()=>{let dx=i%7-pos%7,dy=Math.floor(i/7)-Math.floor(pos/7);if(Math.abs(dx)+Math.abs(dy)===1)move(dx,dy)},'cell '+(i===pos?'room-cat':i===goal?'room-bed':blocks.has(i)?'room-chair':'room-floor'))}function move(dx,dy){if(done)return;if(!light)return say('У повній темряві кіт не бачить. Додай трохи світла.');let x=pos%7+dx,y=Math.floor(pos/7)+dy,q=y*7+x;if(x<0||x>6||y<0||y>6||blocks.has(q))return say('Перешкода!');pos=q;draw();if(pos===goal)gain('Буч знайшов лежанку!')}[[0,-1,'↑'],[-1,0,'←'],[0,1,'↓'],[1,0,'→']].forEach(([x,y,t])=>btn(c,t,()=>move(x,y)));['🌑','🌙','☀️'].forEach((t,i)=>btn(c,t,()=>{light=i;draw();say(['У повній темряві кіт не бачить.','За слабкого світла кіт бачить завдяки широким зіницям.','Яскраве світло: зіниці кота звужуються.'][i])},'gcard',['Темрява','Слабке світло','Яскраве світло'][i]));btn(c,'🎙',()=>{let R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)return say('Скористайся стрілками.');rec=new R();rec.lang='uk-UA';rec.onresult=e=>{let t=e.results[0][0].transcript.toLowerCase();if(t.includes('вперед'))move(0,-1);else if(t.includes('назад'))move(0,1);else if(t.includes('праворуч'))move(1,0);else if(t.includes('ліворуч'))move(-1,0)};rec.onerror=()=>say('Мікрофон недоступний. Скористайся стрілками.');try{rec.start()}catch{} });draw();say('Вперед, назад, праворуч, ліворуч.')}if(n===5)match([['hopper','green','Коник'],['hare','white','Заєць'],['butterfly','brown','Метелик']],[['leaves','green','Листя'],['snow','white','Сніг'],['bark','brown','Кора']]);if(n===6){setup(3);let nest=el('div','nest',f,pic('nest','Гніздо')),tray=el('div','tray',f);function add(b,ok){if(b.disabled)return;if(!ok)return say('Спробуй інший матеріал.');b.disabled=true;gain('Матеріал додано.');if(done===3)nest.innerHTML=pic('eggs','Гніздо з яйцями')}[['twigs',1],['grass',1],['moss',1],['nail',0],['brick',0]].forEach(([k,ok])=>{let b=btn(tray,pic(k),()=>add(b,ok));drag(b,t=>{if(t?.closest('.nest'))add(b,ok)})});say('Перетягни природні матеріали до гнізда.')}if(n===7){
 setup(6);
 let breeze=0,held=null;
 const scene=el('div','polar',f),wind=el('div','wind',scene);
 wind.setAttribute('aria-hidden','true');
 const group=el('button','huddle',scene,'Група');group.type='button';group.setAttribute('aria-label','Додати вибраного пінгвіна до групи');
 const grouped=el('div','group-display',scene);grouped.setAttribute('aria-hidden','true');
 const lab=el('div','polar-lab',f);
 const comparison=el('div','polar-comparison',lab);
 const controls=[];
 let count=0;
 function show(){
   wind.style.opacity=breeze===0?0:breeze===1?.45:.8;
   wind.style.animationDuration=breeze===2?'.6s':'1.4s';
   grouped.innerHTML=count===6?pic('huddle',''):`<span>${'🐧'.repeat(count)}</span>`;
   const outside=breeze+1;
   const inside=count<2?outside:Math.max(0,outside-(count<4?1:2));
   const names=['мала','помірна','велика','дуже велика'];
   comparison.innerHTML=`<div><b>Окремо</b><span aria-hidden="true">${'■'.repeat(outside+1)}${'□'.repeat(3-outside)}</span><small>Втрата тепла: ${names[outside]}</small></div><div><b>У групі</b><span aria-hidden="true">${'■'.repeat(inside+1)}${'□'.repeat(3-inside)}</span><small>${count<2?'Для порівняння збери хоча б двох':('Втрата тепла: '+names[inside])}</small></div>`;
   controls.forEach((b,i)=>b.setAttribute('aria-pressed',String(breeze===i)));
 }
 function place(b){
   if(!b||b.disabled)return;
   b.disabled=true;b.hidden=true;b.classList.remove('chosen');held=null;count++;
   gain(count===6?'Порівняй групу й одного пінгвіна за різного вітру.':'Група зростає. Порівняй втрату тепла.');
   show();
 }
 group.onclick=()=>{if(held)place(held);else if(count<6)say('Торкнися пінгвіна, а потім зони «Група».')};
 for(let i=0;i<6;i++){
   const b=btn(scene,pic('penguin',''),()=>{held?.classList.remove('chosen');held=b;b.classList.add('chosen');say('Тепер торкнися позначеної групи.')},'peng','Пінгвін '+(i+1));
   b.style.left=(5+(i%3)*20)+'%';b.style.top=(12+Math.floor(i/3)*40)+'%';
   drag(b,t=>{if(t?.closest('.huddle'))place(b)});
 }
 ['Без вітру','Легкий вітер','Сильний вітер'].forEach((label,i)=>controls.push(btn(c,label,()=>{breeze=i;show();say(count>=2?'Порівняй, як вітер вплинув на окремого пінгвіна й на групу.':'Збери групу, щоб порівняти втрату тепла за одного й того самого вітру.')})));
 show();say('Перетягни пінгвіна до групи або торкнися пінгвіна, а потім групи. Тут показано умовні рівні, не градуси.');
}if(n===8)match([['rex','meat','Тиранозавр'],['brachio','plants','Брахіозавр'],['tricer','plants','Трицератопс'],['stego','plants','Стегозавр']],[['plants','plants','Рослини'],['meat','meat','М’ясо']]);}document.querySelector('#restart').onclick=start;start()})();
