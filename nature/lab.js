const c=document.querySelector('canvas');let g=c.getContext('2d');const ctx=g;const controls=document.querySelector('#controls'),out=document.querySelector('#result');let a=0,b=0,t=0,run=false,choice=0,lastFrame=0,played=0,fall=0,velocity=0;let picked=null,done=false;const locale=n=>n.toLocaleString('uk-UA',{minimumFractionDigits:1,maximumFractionDigits:1});const instructions=['Додавай краплі на монету. Скільки втримається?','Нагрій воду, охолоди повітря, створи дощ.','Зміни силу та напрямок вітру.','Обери температуру і спостерігай за льодом.','Перемісти ліхтарик пальцем або повзунком.','Обери речовину, додай у воду та перемішай.','Обери форму фольги та додавай вантаж.','Обери розмір парашута і відпусти іграшку.'];document.querySelector('#instruction').textContent=instructions[topic-1];function button(s,f){let e=document.createElement('button');e.textContent=s;e.onclick=f;controls.append(e);return e}function range(s,min,max,v,f){let l=document.createElement('label');l.textContent=s;let e=document.createElement('input');e.type='range';e.min=min;e.max=max;e.value=v;e.defaultValue=v;e.oninput=()=>f(+e.value);l.append(e);controls.append(l);return e}function text(s,x,y){g.fillStyle='#173b59';g.font='22px system-ui';g.fillText(s,x,y)}function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}function ellipse(x,y,rx,ry,color){g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,7);let shade=g.createLinearGradient(x-rx,y-ry,x+rx,y+ry);shade.addColorStop(0,'#ffffffaa');shade.addColorStop(.35,color);shade.addColorStop(1,color);g.fillStyle=shade;g.save();g.shadowColor='#254c6025';g.shadowBlur=7;g.shadowOffsetY=3;g.fill();g.restore()}function line(x,y,X,Y,color,w=4){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=color;g.lineWidth=w;g.stroke()}function drop(x,y){ellipse(x,y,5,9,'#258ed1')}function reset(){a=0;b=0;t=0;played=0;fall=0;velocity=0;run=false;choice=0;done=false;out.textContent='';if(topic===5)a=380; if(topic===8)a=80; if(topic===4)a=10;controls.querySelectorAll('input').forEach(e=>e.value=e.defaultValue);if(picked)picked.disabled=false;}document.querySelector('#reset').onclick=reset;
if(topic===1)picked=button('Додати краплинку',()=>{a++;t=0;if(a>22)picked.disabled=true;out.textContent=a>22?'Вода розлилася! У моделі втрималося 22 краплі. У реальному досліді число може відрізнятися.':`Краплинок: ${a}`});
if(topic===2){
 button('Сонце нагріває воду',()=>{if(run)return;a=Math.min(3,a+1);out.textContent='Вода випаровується. Рух стрілок показує шлях невидимої водяної пари.'});
 button('Охолодити повітря',()=>{if(run)return;if(a){a--;b=Math.min(3,b+1);out.textContent='У прохолодному повітрі з пари утворюються дрібні краплинки хмари.'}else out.textContent='Спочатку нагрій воду й утвори водяну пару.'});
 button('Дощ',()=>{if(run)return;if(b>=2){run=true;played=0;out.textContent='Краплинки злилися в більші краплі. Вони падають і повертаються у воду.'}else out.textContent='Спочатку створи більше краплинок хмари.'});
}
if(topic===3){
 range('Сила вітру',0,10,0,v=>a=v);button('Змінити напрямок',()=>b=1-b);
 button('Як виникає вітер?',()=>{
  choice=1-choice;
  out.textContent=choice?'Сонце нагріває поверхню нерівномірно. Над теплішим місцем повітря піднімається, а прохолодніше рухається на його місце. Це один із прикладів виникнення вітру.':'Поспостерігай за вертушкою, змінюючи силу й напрямок вітру.';
 });
}

if(topic===4){
 range('Температура повітря, °C',0,35,10,v=>{a=v;t=0;played=0;run=false;out.textContent='Температуру змінено. Запусти новий дослід з таким самим кубиком.'});
 button('Почати танення',()=>{t=0;played=0;run=a>0;out.textContent=a>0?'Порівняй, скільки часу потрібно за різної температури.':'За 0 °C у цій моделі лід не отримує тепла від повітря й не тане.'});
}

if(topic===5){
 function lamp(x){a=x;out.textContent=x<345?'Ліхтарик ліворуч: тінь простягається праворуч.':x>415?'Ліхтарик праворуч: тінь простягається ліворуч.':'Джерело майже над предметом: тінь біля його основи.'}
 const slider=range('Положення ліхтарика',60,700,380,lamp);
 c.onpointerdown=c.onpointermove=e=>{if(e.buttons||e.type==='pointerdown'){let x=Math.max(60,Math.min(700,(e.clientX-c.getBoundingClientRect().left)*760/c.clientWidth));slider.value=x;lamp(+slider.value)}};
}
if(topic===6){
 ['Цукор','Сіль','Пісок','Олія'].forEach((s,i)=>button(s,()=>{choice=i;a=1;b=0;played=0;out.textContent='Речовину додано до нової склянки з водою. Перемішай.'}));
 button('Перемішати',()=>{if(a){b=1;played=0;out.textContent='Спостерігай, що станеться після перемішування.'}});
}

if(topic===7){
 let ballast;
 function choose(n){choice=n;a=0;done=!n;ballast.disabled=done;out.textContent=n?'Порожній човник плаває. Додавай вантаж і стеж за лінією води.':'Щільно зім’ята кулька в цій моделі тоне без вантажу.'}
 button('Кулька фольги',()=>choose(0));button('Човник',()=>choose(1));
 ballast=button('Додати монету',()=>{if(done)return;a++;done=a>8;ballast.disabled=done;out.textContent=done?'Край човника опинився під водою, модель затонула. Межа вантажу умовна.':`Вантаж: ${a} з 8 умовних монет до затоплення.`});
 controls.insertAdjacentHTML('afterend','<p class="lab-model-note">У моделі беремо однакові шматки фольги. Скільки монет витримає справжній човник, залежить від його форми та розміру.</p>');
 let first=document.querySelector('#reset');
 first.addEventListener('click',()=>choose(1));
 queueMicrotask(()=>choose(1));
}


if(topic===8){
 range('Розмір купола',0,160,80,v=>{a=v;t=0;played=0;fall=0;velocity=0;run=false;out.textContent='Розмір змінено. Початкова висота та іграшка лишилися ті самі.'});
 button('Відпусти',()=>{t=0;played=0;fall=0;velocity=0;run=true;done=false;out.textContent='Засічено час від однакової висоти.'});
}

reset();
if([4,8].includes(topic))controls.insertAdjacentHTML('afterend','<p class="lab-model-note">Час умовної моделі, не вимірювання справжнього досліду. Запам’ятай перший результат і порівняй його з наступним.</p>');
function grad(x,y,X,Y,stops){let q=g.createLinearGradient(x,y,X,Y);stops.forEach(([n,v])=>q.addColorStop(n,v));return q}
function path(points,fill,stroke,w=1){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}}
function oval(x,y,rx,ry,fill,stroke){g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=2;g.stroke()}}
function glass(x,y,w,h,level){let water=y+h*(1-level);rect(x+7,water,w-14,y+h-water,grad(x,water,x+w,water,[[0,'#70b9d599'],[.5,'#d5f5ff88'],[1,'#499ac4aa']]));oval(x+w/2,water,w/2-7,13,'#bde9f4aa','#79b7ce');oval(x+w/2,y+h,w/2,14,'#9ac4d44d','#789aa8');rect(x,y,w,h,grad(x,y,x+w,y,[[0,'#b3d8e388'],[.06,'#ffffffcc'],[.14,'#ffffff00'],[.85,'#ffffff00'],[.94,'#ffffffaa'],[1,'#7da4b777']]));line(x,y,x,y+h,'#7599aa',2);line(x+w,y,x+w,y+h,'#7599aa',2);oval(x+w/2,y,w/2,14,'#ffffff22','#8baebc')}
function wood(){rect(0,292,760,88,grad(0,292,0,380,[[0,'#e5c49b'],[1,'#9c6d42']]));for(let i=0;i<22;i++){let y=298+i*4;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(230,y+Math.sin(i)*8,480,y-5,760,y+3);g.strokeStyle=i%4?'#80502a25':'#80502a55';g.lineWidth=1;g.stroke()}}
function sky(){rect(0,0,760,380,grad(0,0,0,380,[[0,'#75b9e8'],[.72,'#e8f5fc'],[1,'#dcecc7']]));for(let i=0;i<5;i++){oval(70+i*170,65+(i%2)*30,58,17,'#ffffffa0');oval(90+i*170,50+(i%2)*30,30,23,'#ffffffa0')}oval(160,360,300,105,'#91b879');oval(620,370,340,125,'#78a568');rect(0,330,760,50,'#8caf68');for(let i=0;i<100;i++){let x=(i*83)%760,y=333+(i*17)%47;line(x,y,x+3,y-7,'#547e4366',1)}}
function indoor(){rect(0,0,760,380,grad(0,0,760,380,[[0,'#f5eee1'],[1,'#c4d9d6']]));rect(36,22,175,180,'#f9faf4');rect(45,31,157,162,'#b8ddec');line(123,31,123,193,'#fff',8);line(45,112,202,112,'#fff',8);wood()}
// Static storybook scenery is drawn only once. The model is rendered over it.
function patch(x,y,w,h){
  const q=grad(x,y,x,y+h,[[0,'#fcfff6'],[1,'#f4f1e6']]);
  g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,15);else g.rect(x,y,w,h);g.fillStyle=q;g.fill();
  g.strokeStyle='#986b4a45';g.lineWidth=2;g.stroke();
}
function brush(x,y,tx,ty,rw,color,w=2){
 g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+tx)/2,(y+ty)/2+rw,tx,ty);
 g.strokeStyle=color;g.lineWidth=w;g.lineCap='round';g.stroke();
}
function fern(x,y,k,tone='#527b60'){
 g.save();g.translate(x,y);g.scale(k,k);g.lineCap='round';
 brush(0,0,-2,-72,-10,'#6a7756',3);
 for(let i=0;i<5;i++){
  let d=-13-i*11;
  g.save();g.translate(0,d);g.rotate(-.68+i*.11);
  oval(-10,0,13-i,3.3,tone,'#345945');g.restore();
  g.save();g.translate(0,d-2);g.rotate(.52-i*.1);
  oval(10,0,13-i,3.3,'#81a575','#476349');g.restore();
 }
 g.restore();
}
function storyBackdrop(){
 const layer=document.createElement('canvas');layer.width=760;layer.height=380;g=layer.getContext('2d');
 if([2,3,8].includes(topic)){
  sky();
  g.save();g.globalAlpha=.58;oval(88,351,220,22,'#cae2a2');oval(660,329,205,24,'#bcdb98');g.restore();
  for(let i=0;i<15;i++){let x=(i*53+7)%745,y=345+(i*17)%35;brush(x,y,x+12,y-4,2,'#dbe7ab',1.6)}
  if(topic===3||topic===8){
   fern(57,347,.61);fern(717,362,.89);fern(683,358,.5);
   for(const [x,y,k] of [[31,341,.8],[73,355,.75],[730,347,.65],[704,359,.9]]){
    line(x,y,x,y-22*k,'#47815f',2);oval(x,y-22*k,5*k,4*k,'#fff5bc','#617c50');
   }
  }
  if(topic===8){
   brush(161,327,587,327,-12,'#f1e4bf',24);
   brush(167,323,585,323,-12,'#b89e74',2);
   for(let x=172;x<590;x+=21)brush(x,325,x+7,326,0,'#fff6dd',2);
  }
 }else{
  indoor();
  g.save();g.beginPath();g.rect(46,34,154,155);g.clip();
  oval(74,174,112,49,'#a1c5aa','#84ad9a');
  oval(177,187,103,70,'#93b8ab','#87b09f');
  oval(174,60,18,18,'#faecbf');
  for(let j=0;j<3;j++)brush(56+j*15,57+j*11,154+j*13,82+j*10,-12,'#f7ffef88',5);
  g.restore();line(123,32,123,192,'#fff8e9',6);line(45,112,202,112,'#fff8e9',6);
  oval(669,291,57,10,'#8b563235');
  fern(673,256,1);fern(649,261,.62);fern(699,259,.56);
  path([[637,251],[705,251],[696,293],[647,293]],grad(640,252,705,285,[[0,'#f0c795'],[.6,'#d39473'],[1,'#b97a62']]),'#805b46',2);
  oval(671,252,35,7,'#866047','#775542');
  brush(651,267,695,267,5,'#f2c9a1',2);
  if([1,6,7].includes(topic)){
   path([[138,303],[605,303],[657,363],[99,363]],grad(30,300,760,366,[[0,'#f7e6c6'],[1,'#debb9f']]),'#9b744e88',2);
   for(let y=313;y<362;y+=8)brush(112+(362-y)*.46,y,652-(362-y)*.55,y,1,'#a8775540',1.25);
  }
 }
 g=ctx;return layer;
}
const backdrop=storyBackdrop();
function frame(now){const dt=lastFrame?Math.min(.05,Math.max(0,(now-lastFrame)/1000)):0;lastFrame=now;g.drawImage(backdrop,0,0);
if(topic===1){oval(380,293,177,35,'#7b583c44');oval(380,278,170,40,'#f6f7f2','#a6b6b7');oval(380,278,125,25,'#dce4e3','#b3a997');brush(252,284,506,284,21,'#ffffffa0',2);oval(380,265,89,22,'#8b672c');oval(380,259,89,22,grad(290,240,470,280,[[0,'#8c672c'],[.4,'#f5d88a'],[1,'#b58a42']]),'#947239');oval(380,259,77,17,'#caa75b','#f5db91');for(let j=0;j<18;j++){let u=j*Math.PI/9;oval(380+68*Math.cos(u),259+13*Math.sin(u),1.6,1.2,'#916f48');}text('1',374,267);if(a){oval(380,252-Math.min(a,22)*1.5,Math.min(85,12+a*3.3),Math.min(47,5+a*2),'#76c8ef99','#c5f2ff');oval(360,245-Math.min(a,22)*1.5,15,4,'#ffffffbb')}if(a>22)oval(380,280,125,23,'#65bce388');rect(365,25,30,90,grad(365,0,395,0,[[0,'#779fae'],[.4,'#e8faff'],[1,'#91b6c6']]));oval(380,25,22,30,'#405a68');path([[365,115],[395,115],[384,150],[376,150]],'#b5d9e5','#789aa8');if(a&&t<25)drop(380,155+(t++)*3.5);}
if(topic===2){oval(105,72,55,55,'#fae7a65e');oval(105,72,40,40,grad(69,41,132,108,[[0,'#fff2b0'],[1,'#f5b66a']]),'#cc9858');for(let i=0;i<12;i++){let r=i*Math.PI/6;line(105+47*Math.cos(r),72+47*Math.sin(r),105+55*Math.cos(r),72+55*Math.sin(r),'#f6d597',2)}rect(0,295,760,85,grad(0,295,0,380,[[0,'#8bd2e6'],[1,'#367eaa']]));for(let i=0;i<30;i++)line((i*97)%760,302+(i*13)%75,(i*97)%760+35,302+(i*13)%75,'#d8f7ff88',2);for(let i=0;i<a*3;i++){let y=275-(t*1.2+i*28)%140,x=155+i*49;line(x,y,x,y-15,'#ffffffbb',2);line(x,y-15,x-4,y-8,'#ffffffbb',2);line(x,y-15,x+4,y-8,'#ffffffbb',2)}for(let i=0;i<b*5;i++)oval(245+i*22,100+Math.sin(i)*17,50,28,grad(0,70,0,135,[[0,'#ffffff'],[1,'#829bab']]));if(run){
 played+=dt;
 for(let i=0;i<30;i++){let x=220+i*12,y=130+(played*250+i*17)%165;line(x,y,x-3,y+12,'#338bc7',2)}
 if(played>=3){run=false;b=0;a=0;out.textContent='Дощ повернув воду на поверхню. Нагрій її, щоб знову почався колообіг.'}
 }t++}
if(topic===3){line(380,180,380,350,'#745032',12);line(376,180,376,350,'#d9b17c',3);g.save();g.translate(380,180);g.rotate(t*(b?-1:1));for(let i=0;i<4;i++){g.rotate(Math.PI/2);path([[0,0],[110,-65],[112,0],[55,30]],grad(0,0,110,-65,[[0,'#ffffff'],[.25,['#e8a23c','#2f9a85','#4a93cf','#e47b73'][i]],[1,'#395d72']]),'#ffffff88');line(0,0,110,-65,'#ffffff88',2)}oval(0,0,16,16,'#a78560','#5d513d');oval(-2,-3,9,9,'#ecd6a5','#ab9061');g.restore();for(let i=0;i<a;i++){let x=(t*70+i*90)%760;line(x,40+i*28,x+(b?-50:50),40+i*28,'#ffffffbb',3)}t+=a*.012;text('Вітер: '+a,20,35);if(choice){rect(22,67,233,193,'#ffffffdd');text('Рух повітря',42,100);oval(180,211,55,18,'#efb374');oval(80,211,32,17,'#8dc3e2');line(82,180,155,180,'#2987c6',5);line(155,180,143,172,'#2987c6',5);line(155,180,143,188,'#2987c6',5);line(184,185,184,124,'#c15b37',5);line(184,124,177,136,'#c15b37',5);line(184,124,191,136,'#c15b37',5);text('прохолодне',35,246);text('тепле',164,246)}}
if(topic===4){if(run){const step=Math.min(dt,(100-t)/(a*3.2));played+=step;t+=a*3.2*step;}let remaining=Math.max(0,1-t/100),z=100*Math.cbrt(remaining);glass(240,145,280,145,.35+t/400);if(z){let x=380-z/2,y=270-z;path([[x,y],[x+z*.25,y-z*.2],[x+z*1.2,y-z*.2],[x+z,y]],'#e4faff','#8bc8e2');path([[x,y],[x+z,y],[x+z,270],[x,270]],grad(x,y,x+z,270,[[0,'#f3ffff'],[.5,'#a3dff4bb'],[1,'#61a8cf']]),'#a6d6e7');path([[x+z,y],[x+z*1.2,y-z*.2],[x+z*1.2,250],[x+z,270]],'#82c6e2aa','#a6d6e7');line(x+z*.2,y+8,x+z*.4,y+z*.55,'#ffffffaa',3);brush(x+z*.15,y+z*.76,x+z*.85,y+z*.67,z*.11,'#eefbffb0',Math.max(1,z*.019));oval(x+z*.54,y+z*.38,Math.max(.2,z*.036),Math.max(.2,z*.06),'#ffffff88','#b8d6e1')}rect(90,80,20,180,'#fff');rect(96,250-a*4,8,a*4,'#d85c4c');oval(100,260,15,15,'#d85c4c');patch(14,12,145,37);patch(488,12,225,66);text(a+' °C',25,39);text('Час: '+locale(played)+' с',500,40);text('Лід: '+Math.round(remaining*100)+'%',500,70);if(run&&remaining<1e-6){run=false;out.textContent='Лід розтанув за '+locale(played)+' с у моделі.'}}
if(topic===5){rect(0,0,760,292,grad(0,0,760,292,[[0,'#304758'],[.55,'#637783'],[1,'#979389']]));let q=g.createRadialGradient(380,230,10,380,230,240);q.addColorStop(0,'#fff4b9cc');q.addColorStop(1,'#fff4b900');rect(0,0,760,292,q);const ground=300, lampY=80, top=180, L=350, R=410, atFloor=x=>a+(x-a)*(ground-lampY)/(top-lampY), shadowL=Math.min(L,atFloor(L)), shadowR=Math.max(R,atFloor(R));path([[a,lampY],[shadowL,ground],[shadowR,ground]],'#fff0a333');g.save();g.setLineDash([8,8]);[[L,atFloor(L)],[R,atFloor(R)]].forEach(([edge,x])=>{line(a,lampY,edge,top,'#fff0af',2);line(edge,top,x,ground,'#a4a8aa',2)});g.restore();path([[shadowL,ground],[shadowR,ground],[shadowR+13,ground+14],[shadowL+13,ground+14]],'#152433bb');rect(350,180,60,120,grad(350,180,410,180,[[0,'#a65f38'],[.5,'#e4aa70'],[1,'#97552f']]));path([[350,180],[365,165],[425,165],[410,180]],'#f1c28c');g.save();g.translate(a,70);g.rotate(Math.atan2(230-70,380-a)-Math.PI/2);rect(-17,-38,34,54,'#354a56');path([[-17,16],[17,16],[28,35],[-28,35]],'#607783');oval(0,35,28,9,'#fff1a1','#cdbc76');oval(0,35,19,5,'#fdfbd6');line(-13,-14,13,-14,'#92a8ae',3);g.restore();}
if(topic===6){
 oval(380,299,158,16,'#7d503a35');glass(260,75,240,215,.7);brush(269,95,269,262,2,'#ffffffaa',3);
 if(a){
  if(b===1){played=Math.min(2,played+dt);if(played>=2){b=2;out.textContent=choice<2?'Речовина розчинилася: її не видно, але вона є у воді.':choice===2?'Пісок не розчинився. Він осів на дно.':'Олія не розчинилася й зібралася окремим шаром зверху.'}}
  const p=b?played/2:0;
  if(choice===3&&b===2){
   rect(267,138,226,14,'#e7bc4caa');oval(380,138,113,12,'#f6d879aa');
  }else if(choice>=2||p<1){
   g.save();if(choice<2)g.globalAlpha=1-p;
   for(let i=0;i<42;i++){
    let x=278+(i*47)%203,y=159+(i*31)%116;
    if(b){x+=10*Math.sin(i+played*9)*(1-p);y=y+(choice===2?283-y:choice===3?146-y:0)*p;}
    oval(x,y,choice===3?6:3,choice===3?3.4:2,choice===2?'#a17a4e':choice===3?'#ecc05b':'#fff');
   }
   g.restore();
  }
  g.save();g.translate(385,190);g.rotate(b===1?Math.sin(played*11)*.24:-.22);rect(-5,-160,10,180,grad(-5,0,5,0,[[0,'#75858b'],[.5,'#fff'],[1,'#879ba4']]));oval(0,28,15,25,'#a8bac4','#768891');g.restore();
 }
}
if(topic===7){oval(377,327,295,27,'#7d503a28');glass(90,100,580,220,.65);let y=done||!choice?270:164+a*4;text('Лінія води',475,162);let metal=grad(250,y-40,510,y+40,[[0,'#637681'],[.22,'#eaf2f5'],[.5,'#8b9ba4'],[.7,'#f7ffff'],[1,'#72848f']]);if(choice){path([[250,y-25],[510,y-25],[470,y+35],[290,y+35]],metal,'#6b808d',2);path([[250,y-25],[290,y-42],[470,y-42],[510,y-25],[470,y-10],[290,y-10]],'#c6d3da','#82939b');for(let i=0;i<Math.min(a,12);i++)oval(300+i%6*30,y-20-Math.floor(i/6)*9,13,6,'#c5a04c','#8d7136')}else{oval(380,y,30,30,metal,'#81919a');for(let i=0;i<8;i++)line(355+i*6,y-15,365+i*4,y+17,'#ffffff88',2)}line(105,177,655,177,'#166389aa',2);patch(14,10,159,37);text('Монет: '+a,25,35)}
if(topic===8){
 if(run){
   // Qualitative quadratic-drag model, equal toy/height and a larger drag term for larger canopies.
   const acceleration=9.81-(a===0?.03:.18+1.5*(a/160)**2)*velocity*velocity;
   velocity=Math.max(0,velocity+acceleration*dt);
   let step=velocity?Math.min(dt,(4-fall)/velocity):dt;
   played+=step;fall=Math.min(4,fall+velocity*step);
 }
 t=235*(fall/4);let y=55+t;patch(12,12,162,37);text('Час: '+locale(played)+' с',24,38);line(120,55,120,290,'#31506e',1.5);[0,1,2,3,4].forEach(i=>line(114,55+i*58.75,126,55+i*58.75,'#31506e',1.5));
 if(a){g.beginPath();g.ellipse(380,y,a/2,a*.30,0,Math.PI,2*Math.PI);g.fillStyle=grad(380-a/2,y,380+a/2,y,[[0,'#d46d35'],[.45,'#ffe1a0'],[1,'#d46d35']]);g.fill();for(let i=-2;i<=2;i++)line(380+i*a/4,y,380,y+40,'#657786',1.5)}oval(380,y+45,11,11,'#f1c8a1','#815c48');oval(377,y+45,1.35,1.35,'#344656');oval(383,y+45,1.35,1.35,'#344656');oval(380,y+64,13,17,'#5993a7','#365769');brush(373,y+59,387,y+59,4,'#a7c8c9',2);line(374,y+77,374,y+88,'#243d55',7);line(386,y+77,386,y+88,'#243d55',7);if(run&&fall>=3.9999){run=false;out.textContent='Іграшка приземлилася за '+locale(played)+' с у моделі. Зміни розмір купола та порівняй.'}}
requestAnimationFrame(frame)}requestAnimationFrame(frame);