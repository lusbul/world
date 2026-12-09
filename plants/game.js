const game=document.getElementById('game'),result=document.getElementById('result');let timer;const defs=`<defs><linearGradient id="soil" x2="0" y2="1"><stop stop-color="#70513a"/><stop offset="1" stop-color="#30241b"/></linearGradient><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#a8d5e8"/><stop offset="1" stop-color="#f8f5d8"/></linearGradient><linearGradient id="green" x2="1" y2="1"><stop stop-color="#b2ce58"/><stop offset=".45" stop-color="#568b36"/><stop offset="1" stop-color="#234d29"/></linearGradient><radialGradient id="seed"><stop stop-color="#e5c89a"/><stop offset="1" stop-color="#895536"/></radialGradient><linearGradient id="stem"><stop stop-color="#315b26"/><stop offset=".5" stop-color="#a2bd58"/><stop offset="1" stop-color="#38622a"/></linearGradient><radialGradient id="sun"><stop stop-color="#fffbe0"/><stop offset=".65" stop-color="#ffe17a"/><stop offset="1" stop-color="#f9b735"/></radialGradient><linearGradient id="petal"><stop stop-color="#fff2a0"/><stop offset="1" stop-color="#eaa31c"/></linearGradient></defs>`;
const leaf=(x,y,a,k=1)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path d="M0 0 Q-18 -24 -58 -13 Q-49 12 -24 13 Q-10 12 0 0" fill="url(#green)" stroke="#467039" stroke-width=".6"/><path d="M0 0 Q-25 -5 -55 -13 M-17 -4 l-12 -10 M-25 -6 l-13 13 M-38 -9 l-9 -7" fill="none" stroke="#c0d58a" stroke-width=".8" opacity=".8"/></g>`;
const dirt=Array.from({length:230},(_,i)=>{let x=(i*73.31)%320,y=161+(i*19.73)%79;return `<ellipse cx="${x}" cy="${y}" rx="${1+i%4}" ry="${.5+i%2}" fill="${['#b08b65','#38291e','#806049','#d2b08b'][i%4]}" opacity=".5"/>`}).join('');
function plant(n=4,kind=id){let h=n>1?Math.min(120,n*29):0,glass=['02','03','04','07','08'].includes(kind),base=kind==='03'?`<path d="M143 169 Q130 142 153 132 Q182 131 181 158 Q178 177 160 181Z" fill="url(#seed)" stroke="#765035"/>`:kind==='04'?leaf(160,164,70,1.3):kind==='07'?`<path d="M160 185 Q156 145 169 99" stroke="#795d36" stroke-width="5"/>${leaf(165,122,15,.8)}${leaf(166,110,170,.8)}`:`<path d="M145 164 C130 145 166 145 175 157 C184 174 157 181 145 164" fill="url(#seed)" stroke="#805b3a"/>`;return `<svg viewBox="0 0 320 240" role="img" aria-label="Рослина">${defs}<rect width="320" height="240" fill="url(#sky)"/><rect x="20" y="12" width="280" height="142" rx="4" fill="#e8f3e8" stroke="#fff" stroke-width="8"/><path d="M160 12V154 M20 82H300" stroke="#fff" stroke-width="5"/><rect y="160" width="320" height="80" fill="${kind==='02'?'#d8e9de':'url(#soil)'}"/>${kind==='02'?'<path d="M112 160Q124 147 136 158Q145 150 155 159Q174 146 188 159Q194 153 208 163L202 234H118Z" fill="#fffdf6" stroke="#d2dbda" stroke-width="3"/>':dirt}${glass?'<path d="M105 146 L118 234 H202 L215 146" fill="#bce6e8" fill-opacity=".13" stroke="#c4e8e9" stroke-width="3"/>':''}${base}${n>0?`<g fill="none" stroke="#e7d4a6" stroke-linecap="round"><path d="M160 168 Q147 185 161 207 T156 236" stroke-width="2.8"/>${Array.from({length:n*4},(_,i)=>{let y=177+i*3.2,x=155+(i%3)*2,d=i%2?1:-1;return `<path d="M${x} ${y} q${d*14} 2 ${d*25} 15 q${d*5} 5 ${d*8} 10" stroke-width="${1.3-i*.04}"/><path d="M${x+d*16} ${y+8} l${d*10} -3" stroke-width=".55"/>`}).join('')}</g>`:''}${h?`<path d="M160 164 Q151 110 160 ${164-h}" fill="none" stroke="url(#stem)" stroke-width="6" stroke-linecap="round"/>`:''}${n>2?leaf(157,123,15,.85)+leaf(158,108,165,.85):''}${n>3?leaf(158,78,15,1)+leaf(159,63,165,1)+leaf(160,45,75,.55):''}</svg>`}
function btn(label,fn,html){let b=document.createElement('button');b.innerHTML=html||label;b.setAttribute('aria-label',label);b.onclick=fn;game.append(b);return b}
function start(){clearInterval(timer);game.innerHTML='';result.textContent='';if(id==='01'){let pos=0,angle=-65;game.innerHTML='<div class="scene" id="scene"></div><p>Перемісти Сонце і подивись, як молодий соняшник змінює напрямок протягом дня. Рух пришвидшено.</p>';let scene=document.getElementById('scene');function draw(){let x=35+pos*250,y=105-75*Math.sin(pos*Math.PI);scene.innerHTML=`<svg viewBox="0 0 320 240">${defs}<rect width="320" height="240" fill="url(#sky)"/><circle cx="${x}" cy="${y}" r="23" fill="url(#sun)"/><path d="M0 180 Q100 140 320 180 V240 H0" fill="#8db95a"/><path d="M160 220 Q160 155 ${160+angle} 85" stroke="url(#stem)" stroke-width="10" fill="none"/>${leaf(135,165,-25)}${leaf(185,145,25)}<g transform="translate(${160+angle} 85)">${Array.from({length:12},(_,i)=>`<ellipse cy="-23" rx="8" ry="17" fill="url(#petal)" transform="rotate(${i*30})"/>`).join('')}<circle r="19" fill="#78532b"/>${Array.from({length:100},(_,i)=>{let r=1.8*Math.sqrt(i),a=i*2.399;return `<circle cx="${r*Math.cos(a)}" cy="${r*Math.sin(a)}" r="1.2" fill="${i%2?'#c69a48':'#4c3422'}"/>`}).join('')}</g></svg>`}scene.onpointerdown=scene.onpointermove=e=>{if(e.buttons||e.type==='pointerdown'){pos=Math.max(0,Math.min(1,(e.clientX-scene.getBoundingClientRect().left)/scene.clientWidth));angle=(pos-.5)*130;draw()}};btn('☀ Наступний час',()=>{pos=(pos+.25)%1.25;angle=(pos-.5)*130;draw()});btn('▶ Автоматично',()=>{clearInterval(timer);pos=0;timer=setInterval(()=>{pos+=.025;angle=(pos-.5)*130;draw();if(pos>=1)clearInterval(timer)},100)});draw();return}
if(id==='05'){flowerLab();return}
if(id==='08'){greenhouseLab();return}
if(id==='06'){game.innerHTML='<div class="onion-study"><img src="assets/onion-cut.webp" alt="Розріз цибулини"><img src="assets/onion-green.webp" alt="Цибулина з корінням і зеленими листками"><img src="assets/tulip.webp" alt="Цибулини тюльпанів"></div>';[['Лусочки','У лусочках зберігаються поживні речовини.'],['Коріння','Коріння вбирає воду.'],['Листочки','З цибулини ростуть зелені листочки.'],['Тюльпан','Тюльпан також має цибулину.']].forEach(([x,y])=>btn(x,()=>{result.textContent=y}));return}
let step=0;let scene=document.createElement('div');scene.className='scene';scene.innerHTML=plant(0);game.append(scene);let cards=document.createElement('div');cards.className='choices';game.append(cards);[2,0,3,1].forEach(i=>{let b=document.createElement('button');b.innerHTML=plant(i+1);b.setAttribute('aria-label','Етап '+(i+1));b.onclick=()=>{if(i===step){step++;scene.innerHTML=plant(step);b.disabled=true;b.classList.add('done');result.textContent=step===4?'🌟':'✓'}else result.textContent='Спробуй ще'};cards.append(b)})}
// Steps represent observation times; this is a qualitative model, not a clock for real plants.
function flowerLab(){
  let colored=false,hours=0;
  const stage=document.createElement('div');stage.className='scene flower-lab';game.append(stage);
  const stageHours=[0,2,6,12,24];
  const time=document.createElement('p');time.className='plant-lab-status';game.append(time);
  const dye=btn('Додай синій барвник',()=>{colored=true;draw()},'💧 Додай синій барвник');
  const next=btn('Наступне спостереження',()=>{hours=Math.min(hours+1,4);draw()},'🕒 Далі в часі');
  function cup(x,tinted){
   const y=176, up=[0,34,72,118,126][hours];
   const amount=tinted&&colored?up:0;
   const veins=amount?`<path d="M${x} 176Q${x+3} 115 ${x} ${176-amount}" stroke="#268aca" stroke-width="2.4" fill="none"/>`:'';
   return `<g><path d="M${x-39} 151L${x-30} 220H${x+30}L${x+39} 151" fill="#eff9ff" stroke="#789cad" stroke-width="2"/>
   <path d="M${x-35} ${y}H${x+35}L${x+30} 218H${x-30}Z" fill="${tinted&&colored?'#55ace3':'#bce4eb'}" opacity=".83"/>
   <path d="M${x} 206Q${x+4} 120 ${x} 55" fill="none" stroke="#487b4a" stroke-width="5"/>
   <path d="M${x+1} 120Q${x+38} 89 ${x+29} 89Q${x+9} 91 ${x+1} 120 M${x} 105Q${x-40} 81 ${x-29} 88Q${x-15} 115 ${x} 105" fill="#74a352"/>${veins}
   ${Array.from({length:10},(_,i)=>`<ellipse cx="${x+Math.cos(i*.63)*23}" cy="${55+Math.sin(i*.63)*15}" rx="13" ry="10" fill="${amount>90?(amount>120?'#88c7ef':'#cfe7fa'):'#fffdf3'}" stroke="${amount>90?'#83afd9':'#daccc4'}"/>`).join('')}
   <circle cx="${x}" cy="55" r="10" fill="#f4e8c4"/></g>`
  }
  function draw(){
    stage.innerHTML=`<svg viewBox="0 0 320 240" role="img" aria-label="Дві білі гвоздики: у звичайній воді та у воді з барвником"><rect width="320" height="240" fill="#edf4e9"/><rect y="142" width="320" height="98" fill="#e6d3b8"/>${cup(84,false)}${cup(236,true)}</svg><div class="lab-dual-labels"><span>Чиста вода</span><span>${colored?'Вода з барвником':'Друга склянка'}</span></div>`;
    time.textContent='Минуло в моделі: '+stageHours[hours]+' год';
    dye.disabled=colored;next.disabled=!colored||hours===4;
    result.textContent=!colored?'Додай барвник лише у праву склянку. Зліва залиш чисту воду для порівняння.':hours===4?'Пелюстки справа змінили колір, а зліва ні: вода з барвником піднялася судинами стебла. Час і відтінок у досліді можуть відрізнятися.':hours>=3?'Барвник уже видно на пелюстках справа.':hours?'Подивись, як барвник піднімається стеблом.':'Тепер перевір, як зміняться квіти з часом.';
  }
  draw();
}
function greenhouseLab(){
  let planted=false,day=0,wet=0,growth=0,covered=false,air=2;
  const stage=document.createElement('div');stage.className='scene greenhouse-lab';game.append(stage);
  const status=document.createElement('p');status.className='plant-lab-status';game.append(status);
  const plantSeed=btn('Посади квасолину',()=>{planted=true;draw('Насінина в ґрунті. Корінця ще немає.')},'🌱 Посади квасолину');
  const water=btn('Полий',()=>{wet=Math.min(3,wet+1);draw(wet===3?'Ґрунт надто мокрий: зачекай або провітри.':'Полив не пришвидшує час. Натисни «Наступний день».')},'💧 Полий');
  const lid=btn('Накрий',()=>{covered=!covered;if(!covered)air=2;draw(covered?'Під накриттям волога зберігається довше.':'Теплицю відкрито: повітря оновилося, а ґрунт висихатиме швидше.')},'▱ Накрий');
  const morning=btn('Наступний день',()=>{
     day++;
     let tip;
     if(wet===0)tip='Ґрунт сухий. Рослина не підросла.';
     else if(wet===3)tip='Ґрунт надто мокрий. Ріст у моделі призупинився.';
     else if(covered&&air===0)tip='У моделі теплицю пора провітрити. Сьогодні рослина не підросла.';
     else if(growth<4){growth++;tip=['','Помітився корінець.','З’явився паросток.','Розгорнулися перші листочки.','Квасоля підросла!'][growth]}
     else tip='Квасоля вже підросла. Продовжуй спостерігати за вологістю.';
     if(covered)air=Math.max(0,air-1);
     if(!covered||day%2===0)wet=Math.max(0,wet-1);
     draw(tip);
  },'🗓 Наступний день');
  function draw(tip){
   stage.innerHTML=(planted?plant(growth,'08'):`<svg viewBox="0 0 320 240" role="img" aria-label="Ґрунт до висаджування квасолі">${defs}<rect width="320" height="240" fill="url(#sky)"/><rect y="160" width="320" height="80" fill="url(#soil)"/>${dirt}</svg>`)+(covered?'<div class="cover" aria-hidden="true"></div>':'');
   status.textContent=`День ${day} · Ґрунт: ${['сухий','вологий','вологий','надто мокрий'][wet]} · Теплиця: ${covered?'закрита':'відкрита'}`;
   plantSeed.disabled=planted; water.disabled=!planted; morning.disabled=!planted; lid.disabled=!planted;
   lid.textContent=covered?'↥ Провітри':'▱ Накрий';lid.setAttribute('aria-label',covered?'Провітри':'Накрий');lid.setAttribute('aria-pressed',String(covered));
   result.textContent=tip;
  }
  draw('Спочатку посади квасолину. Ріст відбувається лише після переходу до наступного дня. Це навчальна модель.');
}
function observation(i,k=id){
if(k==='03')return plant(Math.max(0,i-1));
let soil=['01','04','08'].includes(k), water=k==='02'||k==='06'||k==='07', root=i>=2, grow=i>=3;
let bg=`<rect width="320" height="240" fill="#edf4e8"/><rect x="18" y="12" width="284" height="160" rx="8" fill="url(#sky)"/><path d="M160 12V172 M18 85H302" stroke="#fff" stroke-width="6"/><rect y="180" width="320" height="60" fill="#d8c4a6"/>`;
let pot=soil?`<path d="M95 145H225L210 228H110Z" fill="#bd7950" stroke="#a3613b" stroke-width="2"/><ellipse cx="160" cy="145" rx="65" ry="12" fill="#59412e"/>`: `<path d="M99 110H221L211 228H109Z" fill="#d9eff1" fill-opacity=".65" stroke="#9ebfc6" stroke-width="3"/><path d="M106 158H214L209 225H111Z" fill="#a9dce8" opacity=".65"/>`;
if(k==='02')pot+=`<path d="M110 169Q125 150 140 168T170 168T210 165V220H110Z" fill="#fffdf6"/>`;
let base=k==='06'?`<path d="M160 82C146 103 110 110 115 139Q122 174 160 174Q198 174 205 139C210 110 174 103 160 82Z" fill="#bd8541" stroke="#8c592a" stroke-width="2"/><path d="M160 90Q127 130 150 169M160 90Q193 130 170 169" fill="none" stroke="#e5b775" stroke-width="3"/>`:k==='04'?`<path d="M160 151L143 97" stroke="#658a43" stroke-width="5"/>${leaf(143,97,60,1.25)}`:k==='07'?`<path d="M160 184L155 67" stroke="#8a6541" stroke-width="6"/>${leaf(155,80,10,.8)}${leaf(155,99,170,.8)}`:k==='01'?`<ellipse cx="160" cy="143" rx="8" ry="17" transform="rotate(32 160 143)" fill="#3e3930"/>`:`<path d="M143 143C130 127 155 121 173 133Q190 151 166 157Q150 159 143 143" fill="url(#seed)" stroke="#8c623f"/>`;
let roots=root?`<g fill="none" stroke="#f7e6bd" stroke-width="2.5">${Array.from({length:i+2},(_,j)=>`<path d="M160 ${k==='06'?170:151} Q${125+j*12} 185 ${122+j*12} ${199+j%3*9}"/>`).join('')}</g>`:'';
let h=35+(i-3)*23;let top=k==='06'?`<g fill="none" stroke="url(#stem)" stroke-linecap="round" stroke-width="8">${Array.from({length:grow?i:0},(_,j)=>`<path d="M160 100Q${130+j*12} 70 ${125+j*14} ${80-h}"/>`).join('')}</g>`:grow?`<path d="M160 145Q155 110 160 ${145-h}" stroke="url(#stem)" stroke-width="5" fill="none"/>${leaf(160,145-h,10,.65)}${leaf(160,145-h+5,165,.65)}${i>=4?leaf(160,125-h,70,.8):''}`:'';
let action=i===1?`<g transform="translate(235 52) rotate(-25)"><rect x="0" y="0" width="45" height="35" rx="9" fill="#619db7"/><path d="M0 12L-38 32" stroke="#619db7" stroke-width="9"/><path d="M45 5Q70 12 45 29" fill="none" stroke="#619db7" stroke-width="6"/></g>${[0,1,2,3].map(j=>`<ellipse cx="${190-j*7}" cy="${100+j*10}" rx="3" ry="5" fill="#53b6df"/>`).join('')}`:'';
let cover=k==='08'&&i<4?'<path d="M87 143V76Q87 44 140 35V19H180V35Q233 44 233 76V143Z" fill="#d8f5ff" fill-opacity=".18" stroke="#a1c9d0" stroke-width="3"/>':'';
return `<svg viewBox="0 0 320 240" aria-hidden="true">${defs}${bg}${pot}${base}${roots}${top}${action}${cover}</svg>`}
start();const cal=document.getElementById('calendar');let saved={};try{saved=JSON.parse(localStorage.getItem('plants-'+id)||'{}')}catch{};(id==='06'?['Поставив цибулю','Додав воду','Корінці','Зелений пагін','Зелені листки','Цибуля підросла']:id==='07'?['Поставив гілочку','Замінив воду','Корінці','Новий пагін','Нові листочки','Посадив у горщик']:id==='04'?['Посадив листочок','Зволожив','Корінці','Маленька розетка','Нові листочки','Фіалка підросла']:['Посадив','Полив','Корінець','Паросток','Листочки','Підросла']).forEach((s,i)=>{let b=document.createElement('button');function draw(){b.innerHTML=observation(i)+'<span>'+s+(saved[i]?' ✓ '+saved[i]:'')+'</span>';b.classList.toggle('done',!!saved[i])}b.onclick=()=>{if(saved[i])delete saved[i];else saved[i]=new Date().toLocaleDateString('uk-UA');try{localStorage.setItem('plants-'+id,JSON.stringify(saved))}catch{}draw()};draw();cal.append(b)});

if(id!=='03'&&id!=='05')document.querySelectorAll('.steps>div').forEach((el,i)=>{let art=document.createElement('div');art.className='lab-art';art.innerHTML=observation(id==='08'?[0,0,1,3,5][i]:[0,1,4][i]??5);if(id==='08'&&i===0)art.innerHTML='<svg viewBox="0 0 320 240"><rect width="320" height="240" fill="#edf4e8"/><path d="M95 120V65Q95 35 140 30V12H180V30Q225 35 225 65V120Z M95 150H225L210 225H110Z" fill="#c5e5ed" fill-opacity=".6" stroke="#82aebc" stroke-width="3"/><path d="M100 120H220" stroke="#b47849" stroke-width="3" stroke-dasharray="6 5"/></svg>';el.prepend(art);});
