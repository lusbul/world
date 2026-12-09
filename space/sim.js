function speak(t){if('speechSynthesis'in window){speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(t);u.lang='uk-UA';u.rate=.85;speechSynthesis.speak(u)}}
function showVideo(){
  const m=document.getElementById('movie'),v=document.getElementById('video'),msg=document.getElementById('vmsg'),toggle=document.getElementById('videoToggle');
  m.hidden=!m.hidden;
  toggle.setAttribute('aria-expanded',String(!m.hidden));
  toggle.textContent=m.hidden?'▶ Відео':'✕ Закрити відео';
  if(m.hidden){v.pause();return}
  if(!v.getAttribute('src')||v.error){
    msg.textContent='Завантажуємо відео…';
    v.onloadedmetadata=()=>{msg.textContent=''};
    v.onerror=()=>{msg.textContent='Не вдалося завантажити відео. Закрий і відкрий його ще раз або прочитай історію нижче.'};
    v.src=videoPath;v.load();
  }
}
const c=document.getElementById('scene'),g=c.getContext('2d'),ctrl=document.getElementById('controls'),status=document.getElementById('status');let a=0,alt=0,sel=0,done=new Set(),rx=0,ry=0,signal=0,balls=[{x:200,y:150,vx:0,vy:0},{x:400,y:230,vx:0,vy:0},{x:600,y:120,vx:0,vy:0}];const colors=['#aaa','#e6bc78','#438fe9','#d96a43','#d9a56e','#e8d18c','#76d5d9','#567ce0'];const names=['Меркурій','Венера','Земля','Марс','Юпітер','Сатурн','Уран','Нептун'];const orbitDays=[88,224.7,365.2,687,4331,10747,30589,59800];function say(t){status.textContent=t;speak(t)}function button(t,f,label=t){let b=document.createElement('button');b.type='button';b.textContent=t;b.setAttribute('aria-label',label);b.onclick=f;ctrl.append(b);return b}function circle(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}function text(t,x,y,s=45){g.font=`${s}px sans-serif`;g.textAlign='center';g.fillStyle='white';g.fillText(t,x,y)}function line(x,y,X,Y,col='#78c9ff'){g.strokeStyle=col;g.lineWidth=3;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
function shape(points,fill,stroke='#253e56',width=2){
  g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
  if(fill){g.fillStyle=fill;g.fill();}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}
}
function capsule(x,y,w,h,r,fill,stroke='#253e56',width=2){
  g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);
  if(fill){g.fillStyle=fill;g.fill();}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}
}
function oval(x,y,rx,ry,fill,stroke,angle=0){
  g.beginPath();g.ellipse(x,y,rx,ry,angle,0,2*Math.PI);
  if(fill){g.fillStyle=fill;g.fill();}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=2;g.stroke();}
}
function grad(x,y,a,b,stops){
  const z=g.createLinearGradient(x,y,a,b);stops.forEach(([pos,color])=>z.addColorStop(pos,color));return z;
}
function backdrop(){
  g.fillStyle=grad(0,0,0,420,[[0,'#14243f'],[.55,'#192e4d'],[1,'#284764']]);g.fillRect(0,0,800,420);
  for(let k=0;k<3;k++){
    const x=[201,698,389][k],y=[95,112,368][k],r=[271,188,287][k];
    const halo=g.createRadialGradient(x,y,1,x,y,r);
    halo.addColorStop(0,['#3f619655','#9d6db82c','#4a87a43a'][k]);halo.addColorStop(1,'#15234100');circle(x,y,r,halo);
  }
  for(let i=0;i<110;i++){
    const x=(i*137+18)%800, y=(i*73+29)%420, r=i%16===0?1.9:.65;
    circle(x,y,r,i%4===0?'#fff2bd9c':'#c8deff91');
    if(i%16===0){
      line(x-4,y,x+4,y,'#d6ecff77');line(x,y-4,x,y+4,'#d6ecff77');
    }
  }
}
const terrainPieces=[
 [[-.94,-.25],[-.74,-.49],[-.44,-.58],[-.27,-.45],[-.31,-.25],[-.13,-.14],[-.20,.03],[-.48,.11],[-.59,-.06],[-.78,.05],[-.92,-.02]],
 [[-.48,.08],[-.20,.11],[-.17,.31],[-.26,.37],[-.26,.57],[-.49,.78],[-.59,.48],[-.44,.26]],
 [[-.01,-.27],[.10,-.49],[.47,-.56],[.72,-.39],[.83,-.13],[.56,-.15],[.40,.05],[.28,-.02],[.14,-.13]],
 [[.02,-.14],[.27,-.17],[.44,.10],[.29,.28],[.12,.47],[-.06,.18]],
 [[.49,.27],[.75,.23],[.88,.43],[.76,.55],[.48,.55],[.32,.42]]
];
function planet(x,y,r,col){
  const shade=g.createRadialGradient(x-r*.38,y-r*.44,Math.max(.2,r*.07),x,y,r*1.1);
  shade.addColorStop(0,'#fff1d1');shade.addColorStop(.38,col);shade.addColorStop(1,'#40536d');
  circle(x,y,r,shade);
  if(r>11){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.strokeStyle='#d7e4f36e';g.lineWidth=1.4;g.stroke();}
}
function earth(x,y,r){
  g.save();g.translate(x,y);g.scale(r,r);
  circle(0,0,1,'#468cbe');g.beginPath();g.arc(0,0,1,0,2*Math.PI);g.clip();
  const shade=g.createRadialGradient(-.37,-.46,.1,.04,.04,1.1);
  shade.addColorStop(0,'#99deef');shade.addColorStop(.48,'#4a9bc7');shade.addColorStop(1,'#235985');circle(0,0,1,shade);
  for(let k=0;k<terrainPieces.length;k++){
    const shift=Math.sin(a)*.19;
    shape(terrainPieces[k].map(([x,y])=>[x+shift,y]),k%2?'#86b78b':'#a2c681','#548c845a',.015);
  }
  for(let k=0;k<5;k++){
    g.beginPath();const X=-.67+k*.27,Y=-.66+((k*3)%5)*.29;
    g.moveTo(X,Y);g.quadraticCurveTo(X+.2,Y-.13,X+.32,Y-.035);g.strokeStyle='#f4f8e791';g.lineWidth=.04;g.lineCap='round';g.stroke();
  }
  g.restore();g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.strokeStyle='#bbecfd8c';g.lineWidth=2;g.stroke();
}
function sun(x,y,r){
  const glow=g.createRadialGradient(x,y,r*.67,x,y,r*1.52);
  glow.addColorStop(0,'#ffeaa1');glow.addColorStop(.43,'#f9c37c77');glow.addColorStop(1,'#f9c37c00');
  circle(x,y,r*1.55,glow);
  const z=g.createRadialGradient(x-r*.3,y-r*.35,r*.05,x,y,r);
  z.addColorStop(0,'#fff4be');z.addColorStop(.6,'#ffdc84');z.addColorStop(1,'#faa64e');circle(x,y,r,z);
  for(let k=0;k<5;k++){
    const X=x+r*(.08*(k%3)-.29),Y=y+r*(-.49+k*.22);
    oval(X,Y,r*.11,r*.033,'#f2ac6a89',null,-.28);
  }
}
function solarPlanet(i,x,y,r){
  if(i===2){earth(x,y,r);return;}
  planet(x,y,r,colors[i]);
  g.save();g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.clip();
  if(i===1||i>=4){
    for(let k=0;k<6;k++){
      const Y=y-r*.64+k*r*.27;
      g.beginPath();g.moveTo(x-r,Y);g.quadraticCurveTo(x,Y+r*.23,x+r,Y-r*.09);g.strokeStyle=k%2?'#fbdfac58':'#90666db3';g.lineWidth=Math.max(1,r*.10);g.stroke();
    }
    if(i===4)oval(x+r*.33,y+r*.23,r*.25,r*.11,'#ac584e',null,.06);
  }else{
    for(let k=0;k<4;k++)oval(x+(k%3-1)*r*.43,y+(k*.33-.46)*r,r*(.12+k*.016),r*.11,i===3?'#a85d53a6':'#8593a9a3');
  }
  g.restore();
}
function moonCrater(x,y,r){
  ellipseMoonShadow(x,y,r);
  for(let k=0;k<4;k++){
    const X=x+(k%3-1)*r*.33,Y=y+(k*.27-.37)*r;
    oval(X,Y,r*(.14+k*.015),r*(.09+k*.021),'#8792a67a','#e5edf066',-.21);
  }
}
function ellipseMoonShadow(x,y,r){planet(x,y,r,'#aab8c5');}
function house(x,y){
  g.save();g.translate(x,y);
  shape([[-14,-3],[0,-16],[14,-3],[13,11],[-13,11]],'#ebc88d','#6a5062',1.7);
  shape([[-17,-4],[0,-18],[17,-4],[13,-1],[0,-11],[-13,-1]],'#c47164','#66465c',1.5);
  capsule(-2,2,6,9,1,'#91595b',null);
  capsule(-9,0,5,5,1,'#f9edaa',null);capsule(6,0,5,5,1,'#f9edaa',null);
  g.restore();
}
function smallStar(x,y,r,color='#ffe9a1'){shape([[x,y-r],[x+r*.25,y-r*.22],[x+r,y],[x+r*.23,y+r*.2],[x,y+r],[x-r*.23,y+r*.22],[x-r,y],[x-r*.23,y-r*.22]],color,null);}
function piece(i,x,y){
  // Storybook shapes only; fitting targets and launch logic are unchanged.
  g.save();g.translate(x,y);
  const metal=grad(-39,-20,39,20,[[0,'#8aa9bf'],[.32,'#f8fbfb'],[.66,'#e3eaf1'],[1,'#8ca6bc']]);
  if(i===0){
    g.beginPath();g.moveTo(-33,40);g.lineTo(-33,-8);g.quadraticCurveTo(-27,-41,0,-58);
    g.quadraticCurveTo(27,-41,33,-8);g.lineTo(33,40);g.closePath();g.fillStyle=metal;g.fill();g.strokeStyle='#456781';g.lineWidth=2.5;g.stroke();
    g.beginPath();g.moveTo(-21,-28);g.quadraticCurveTo(-9,-47,0,-54);g.quadraticCurveTo(10,-47,21,-28);
    g.closePath();g.fillStyle='#ed8e73';g.fill();
    circle(0,1,18,'#577d9e');planet(0,1,14,'#62b9ea');oval(-4,-4,7,4,'#ffffff9a',null,-.42);
    line(-23,29,23,29,'#9ab1c0');
  }
  if(i===1){
    capsule(-33,-41,66,82,9,metal,'#496b83',3);
    capsule(-33,-10,66,20,3,grad(-33,-10,33,10,[[0,'#ad5b57'],[.55,'#ec9b77'],[1,'#b86b61']]),null);
    line(-22,-28,22,-28,'#a6bbce');line(-22,28,22,28,'#a6bbce');
    for(let k=0;k<4;k++){circle(-23+k*15,-32,2.3,'#6f8ca5');circle(-23+k*15,33,2.3,'#6f8ca5');}
    smallStar(0,0,8,'#fff2c5');
  }
  if(i===2){
    capsule(-31,-40,62,48,8,metal,'#466784');
    shape([[-22,-2],[-39,34],[39,34],[22,-2]],'#9cb6ca','#456782',3);
    capsule(-39,24,78,16,4,'#7896aa','#415d76');
    capsule(-25,28,50,10,3,'#405d74',null);
    shape([[-26,-26],[-48,10],[-47,30],[-25,22]],'#e8937c','#855667');
    shape([[26,-26],[48,10],[47,30],[25,22]],'#e8937c','#855667');
  }
  g.restore();
}
function moduleDraw(i,x,y){
  g.save();g.translate(x,y);
  const shell=grad(-46,-15,46,47,[[0,'#eff8f9'],[.54,'#aac6d7'],[1,'#7593ab']]);
  if(i===3){
    line(0,-6,0,53,'#aecbd8');capsule(-18,49,36,9,4,'#899eb4','#4c647c');
    shape([[-51,-30],[45,-35],[52,10],[-44,17]],'#4f83ae','#b6d7e5',3);
    for(let y=-25;y<12;y+=12)line(-44,y,47,y-5,'#9ed1e8a2');
    for(let x=-43;x<49;x+=17)line(x,-28,x+7,12,'#91bdd7b2');
    line(-47,-29,45,-33,'#ebf9ff9c');
  }else if(i===4){
    capsule(-19,47,38,11,4,'#a3b9cd','#4c647c');
    line(-3,-4,-3,48,'#aecde1');
    oval(-1,-15,48,23,'#c4e1eb','#537c98',-.58);
    oval(-4,-17,39,14,'#a4c6d9','#edf8ff',-.58);
    line(-2,-16,25,-55,'#7198af');circle(25,-55,4.8,'#ffd395');
    line(-17,1,-3,24,'#bcd2e1');
  }else{
    capsule(-46,3,92,52,14,shell,'#53778e');
    const roof=['#dfe2e5','#8fcde3','#97cfb8'][i];
    g.beginPath();g.moveTo(-41,14);g.quadraticCurveTo(-39,-39,0,-46);g.quadraticCurveTo(39,-39,41,14);g.closePath();g.fillStyle=roof;g.fill();g.strokeStyle='#5e879a';g.lineWidth=2.5;g.stroke();
    if(i===0){
      capsule(-11,20,22,33,7,'#517a99','#b8d3df');
      planet(0,-10,10,'#88cbe4');for(const X of [-25,25])capsule(X-7,23,14,10,3,'#f2cf90','#7895a2');
    }
    if(i===1){
      capsule(-30,17,60,22,8,'#4a91b4','#6aa5bd');
      shape([[0,3],[-10,19],[-8,29],[0,34],[8,29],[10,19]],'#ccefff','#92c8da',1.3);
      line(-35,42,35,42,'#7c9faf');
    }
    if(i===2){
      capsule(-28,17,56,23,8,'#518f82','#6ba99a');text('O₂',0,35,20);
      for(const X of [-28,28])circle(X,-13,4,'#eaf6e9');
    }
  }
  g.restore();
}
const buchArt=new Image();
if(mission===5){buchArt.onload=()=>requestScene();buchArt.src='../assets/storybook/buch.webp';}
function astro(x,y,isCat){
  g.save();g.translate(x,y);
  if(isCat&&buchArt.complete&&buchArt.naturalWidth){
    oval(0,-18,32,32,'#b9d9ef52','#c4e2f4');
    g.save();g.beginPath();g.arc(0,-18,29,0,2*Math.PI);g.clip();
    const ratio=Math.min(56/buchArt.naturalWidth,56/buchArt.naturalHeight);
    g.drawImage(buchArt,-buchArt.naturalWidth*ratio/2,-18-buchArt.naturalHeight*ratio/2,buchArt.naturalWidth*ratio,buchArt.naturalHeight*ratio);g.restore();
  }else if(isCat){
    oval(0,-5,24,27,'#263d56','#d2deeb');
    shape([[-25,-12],[-23,-45],[-5,-32],[14,-34],[24,-48],[25,-12]],'#293c51','#91acc2');
    oval(3,0,17,16,'#f4efe7');for(const X of [-10,9])circle(X,-13,4,'#a8ddab');
    circle(0,-3,3,'#d69d9a');
  }else{
    capsule(-19,-5,38,39,10,'#dcebf1','#5d8ba5');capsule(-26,22,20,16,6,'#b8d0de','#7499b3');capsule(7,22,20,16,6,'#b8d0de','#7499b3');
    capsule(-36,-5,19,15,7,'#ccdfe7','#5d8ba5');capsule(16,-5,19,15,7,'#ccdfe7','#5d8ba5');
    circle(0,-26,30,'#dbe7ed');circle(0,-25,24,grad(-8,-45,22,-12,[[0,'#c4e3f0'],[1,'#407da6']]));oval(-9,-32,10,5,'#ebfaff72',null,-.55);
    capsule(-12,11,24,11,4,'#6c98b0','#92b4c5');circle(-5,16,2.5,'#ffd289');circle(4,16,2.5,'#b5d0a0');
  }
  g.restore();
}
function moonDust(y=290){
  g.beginPath();g.ellipse(400,450,550,450-y+.3,0,0,2*Math.PI);g.fillStyle=grad(0,y,0,420,[[0,'#b8c2cd'],[1,'#64758a']]);g.fill();
  for(let k=0;k<16;k++){
    const x=(k*131+29)%800,Y=y+33+(k*19)%88;
    if(x<95||x>705||Y>345){oval(x,Y,17+k%11,5+k%4,'#5f708674','#c3cbd35a');}
  }
}
function marsTerrain(){
  g.fillStyle=grad(0,0,0,420,[[0,'#e4ad89'],[.57,'#bb7259'],[1,'#935744']]);g.fillRect(0,0,800,420);
  shape([[0,124],[69,78],[124,132],[187,99],[234,132],[313,81],[414,142],[472,115],[525,150],[588,107],[657,100],[800,165],[800,420],[0,420]],'#b87763a6',null);
  for(let i=0;i<35;i++){const x=(i*157+9)%800,y=35+(i*93)%368;oval(x,y,2+i%7,1+i%3,'#954e4b63');}
}
function marsRock(x,y,i){
  oval(x,y+18,34,8,'#733c4b50');
  shape([[x-26,y+17],[x-32,y+4],[x-16,y-19],[x+8,y-23],[x+25,y-10],[x+33,y+7],[x+15,y+21]],i%2?'#a96d62':'#ba7860','#794f51',2);
  shape([[x-26,y+10],[x-16,y-16],[x+8,y-21],[x+15,y-6],[x-4,y+2]],'#d79b7f',null);
  shape([[x+15,y-6],[x+25,y-9],[x+32,y+6],[x+14,y+18],[x-4,y+2]],'#925a56',null);
}
function rover(x,y){
  g.save();g.translate(x,y);
  oval(0,22,43,9,'#713e503f');line(-36,14,36,14,'#afc3d1');
  for(let i=-1;i<=1;i++){circle(i*23,18,12,'#3c4658');circle(i*23,18,8,'#56657a');circle(i*23,18,3,'#a4b4bb');}
  capsule(-34,-14,68,24,6,grad(-30,-14,19,10,[[0,'#f1f0dc'],[1,'#b0bcc2']]),'#53677b');
  capsule(-19,-13,34,13,3,'#678cac','#aecfe0');line(13,-15,13,-37,'#637689');
  capsule(3,-42,30,15,5,'#ddd8c5','#58738a');circle(28,-35,4,'#517291');
  line(-28,-3,-18,-3,'#fff0bf');g.restore();
}
function flag(x,y){
  line(x-15,y-35,x-15,y+24,'#e5e9de');shape([[x-13,y-33],[x+22,y-33],[x+30,y-14],[x-13,y-14]],'#f5e5be','#925d58',1.8);
  for(let i=0;i<4;i++)for(let j=0;j<2;j++)if((i+j)%2===0)capsule(x-9+i*7,y-30+j*6,7,6,1,'#7c6559',null);
}
const parts=['Корпус','Бак','Двигун'], slots=[{x:400,y:105},{x:400,y:190},{x:400,y:275}], picked={v:-1};let launch=0,spin=false,frame=0,phase=0,player=0;const objects=[{x:170,y:220,vx:0,vy:0},{x:180,y:320,vx:0,vy:0}];const rocks=[[1,0],[2,1],[1,3],[3,2],[4,1]];const mods=['Житло','Вода','Повітря','Енергія','Зв’язок'];let targets=[{x:130,y:260},{x:265,y:270},{x:400,y:260},{x:535,y:270},{x:670,y:260}];let recognition;
function choose(i){picked.v=i;status.textContent='Обрано: '+(mission===1?parts:mods)[i]+'. Торкнися місця на малюнку.';}
function place(i,j){if(i===j){done.add(i);picked.v=-1;status.textContent='✓ Деталь на місці!';if(done.size===(mission===1?3:5))say(mission===1?'Ракета готова до запуску!':'База готова! Є житло, вода, повітря, енергія і зв’язок.')}else say('Тут потрібна інша деталь. Спробуй інше місце.')}
function move(dx,dy) {
  if(rx===5&&ry===3){status.textContent='Місію виконано! Почни знову, щоб спробувати інший шлях.';return}
  let x=rx+dx,y=ry+dy;
  if(x<0||x>5||y<0||y>3){say('Тут край поля. Спробуй в інший бік.');return}
  if(rocks.some(r=>r[0]===x&&r[1]===y)){say('Тут камінь. Об’їдь його.');return}
  rx=x;ry=y;
  if(x===5&&y===3){say('Місію виконано!');return}
  status.textContent='Марсохід: стовпчик '+(x+1)+', рядок '+(y+1)+'.';
}
const phaseNames=['Повня','Спадний опуклий Місяць','Остання чверть','Спадний серп','Новий Місяць','Молодий серп','Перша чверть','Зростаючий опуклий Місяць'];
const daylight=['День','День','Вечір','Ніч','Ніч','Ніч','Ранок','День'];
function angleIndex(){return ((Math.round(a/(Math.PI/4))%8)+8)%8}
function turn(d){a+=d*Math.PI/4;status.textContent=(mission===2?'У будинку: '+daylight[angleIndex()]:'Вигляд із Землі: '+phaseNames[angleIndex()])+'.'}
function markLitMoon(x,y,r){
  moonCrater(x,y,r);circle(x,y,r,'#24384ab0');g.save();g.translate(x,y);
  g.fillStyle='#f5ebcd';g.beginPath();g.arc(0,0,r,Math.PI/2,3*Math.PI/2);g.closePath();g.fill();oval(-r*.43,r*.25,r*.18,r*.13,'#9da9b17a');oval(-r*.18,-r*.4,r*.15,r*.11,'#8f9db07a');g.restore();
}

if(mission===1)button('🚀 Старт',()=>{if(done.size===3)launch=1;else say('Спочатку збери ракету')});if([2,3].includes(mission)){button('↶',()=>turn(-1),'Попереднє положення');button('↷',()=>turn(1),'Наступне положення');status.textContent=mission===2?'У будинку: День.':'Вигляд із Землі: Повня.'}if(mission===4){const orbitButton=button('▶ Рух',()=>{spin=!spin;orbitButton.textContent=spin?'⏸ Пауза':'▶ Рух';orbitButton.setAttribute('aria-pressed',String(spin));orbitButton.setAttribute('aria-label',spin?'Призупинити рух планет':'Запустити рух планет')},'Запустити рух планет');orbitButton.setAttribute('aria-pressed','false');names.forEach((n,i)=>button(n,()=>{sel=i;status.textContent=n+': один оберт навколо Сонця ≈ '+String(orbitDays[i]).replace('.',',')+' діб.'}))}if(mission===5){button('Лео',()=>player=0);button('Буч',()=>player=1);for(let [t,x,y] of [['⬅',-2,0],['➡',2,0],['⬆',0,-2],['⬇',0,2]])button(t,()=>{objects[player].vx=x;objects[player].vy=y})}if(mission===6)button('📡',()=>{signal=1;status.textContent='Сигнал вирушив!'});if(mission===7){for(let [t,label,x,y] of [['⬅','Ліворуч',-1,0],['⬆','Угору',0,-1],['⬇','Униз',0,1],['➡','Праворуч',1,0]])button(t,()=>move(x,y),label);c.tabIndex=0;c.addEventListener('keydown',e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(d){e.preventDefault();move(...d)}});status.textContent='Проведи марсохід до прапорця. Натискай стрілки.';button('🎙 Голос',()=>{let R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R){status.textContent='Голосове керування недоступне. Використай стрілки.';return}recognition=new R();recognition.lang='uk-UA';recognition.onresult=e=>{let t=e.results[0][0].transcript.toLowerCase();if(/ліворуч|вліво/.test(t))move(-1,0);else if(/праворуч|вправо/.test(t))move(1,0);else if(/вперед|вгору/.test(t))move(0,-1);else if(/назад|вниз/.test(t))move(0,1);else status.textContent='Скажи: вперед, назад, ліворуч, праворуч';requestScene()};recognition.onerror=()=>status.textContent='Мікрофон недоступний. Використай стрілки.';try{recognition.start()}catch(e){status.textContent='Спробуй ще раз'}})}if(mission===1||mission===8){
 let labels=mission===1?parts:mods;
 const row=document.createElement('div');row.className='place-controls';row.setAttribute('role','group');row.setAttribute('aria-label','Вибір деталі та місця');ctrl.append(row);
 function nativeButton(t,fn,label){const b=document.createElement('button');b.type='button';b.textContent=t;b.setAttribute('aria-label',label);b.addEventListener('click',fn);row.append(b);return b}
 const choiceButtons=labels.map((label,i)=>nativeButton(label,()=>{if(!done.has(i))choose(i);choiceButtons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===picked.v)))},'Вибрати деталь: '+label));
 labels.forEach((label,j)=>nativeButton(String(j+1),()=>{if(picked.v<0){status.textContent='Спершу вибери деталь.';return}place(picked.v,j);choiceButtons.forEach((b,i)=>{b.disabled=done.has(i);b.setAttribute('aria-pressed',String(i===picked.v))})},'Поставити в місце '+(j+1)));
}
button('↻ Почати знову',()=>{a=0;alt=0;sel=0;done.clear();rx=0;ry=0;signal=0;picked.v=-1;launch=0;spin=false;phase=0;player=0;objects.forEach((o,i)=>Object.assign(o,{x:i?180:170,y:i?320:220,vx:0,vy:0}));const spinBtn=[...ctrl.querySelectorAll('button')].find(b=>b.textContent==='⏸ Пауза');if(spinBtn){spinBtn.textContent='▶ Рух';spinBtn.setAttribute('aria-pressed','false');spinBtn.setAttribute('aria-label','Запустити рух планет')}ctrl.querySelectorAll('.place-controls button').forEach(b=>{b.disabled=false;b.removeAttribute('aria-pressed')});status.textContent=mission===2?'У будинку: День.':mission===3?'Вигляд із Землі: Повня.':'Починаємо знову.'},'Почати знову');
function pos(e){let r=c.getBoundingClientRect();return [(e.clientX-r.left)*800/r.width,(e.clientY-r.top)*420/r.height]};let drag=false, dragAt=null;c.onpointermove=e=>{if(drag){dragAt=pos(e);requestScene()}};c.onpointercancel=()=>{drag=false;dragAt=null;requestScene()};c.onpointerdown=e=>{let [x,y]=pos(e);if(mission===1||mission===8){let count=mission===1?3:5;let i=mission===1?Math.round((y-105)/85):Math.round((x-130)/135);if((mission===1?x<240:y<130)&&i>=0&&i<count&&!done.has(i)){choose(i);drag=true;dragAt=null;c.setPointerCapture(e.pointerId)}}};c.onpointerup=e=>{let [x,y]=pos(e);if((mission===1||mission===8)&&picked.v>=0){let j=mission===1?Math.round((y-105)/85):Math.round((x-130)/135);if(mission===1?x>300&&x<510:y>170&&y<350)place(picked.v,j);drag=false;dragAt=null}if(mission===6){signal=1}if(mission===4){let nearest=positions.reduce((best,p,i)=>Math.hypot(p.x-x,p.y-y)<Math.hypot(positions[best].x-x,positions[best].y-y)?i:best,0);sel=nearest;status.textContent=names[sel]}};
let positions=names.map(()=>({x:0,y:0}));let pendingFrame=0,lastFrame=0;function requestScene(){if(!pendingFrame&&!document.hidden)pendingFrame=requestAnimationFrame(draw)}
function draw(now=0){pendingFrame=0;const dt=lastFrame?Math.min(35,now-lastFrame)/16.67:1;lastFrame=now;frame++;const dpr=Math.min(devicePixelRatio||1,2),w=Math.round(800*dpr),h=Math.round(420*dpr);if(c.width!==w||c.height!==h){c.width=w;c.height=h;}g.setTransform(w/800,0,0,h/420,0,0);backdrop();
if(mission===1){earth(400,680,330);if(launch){launch+=3*dt;if(launch>420){launch=420;status.textContent='🚀 Ракета в космосі!'}for(let i=0;i<3;i++)piece(i,400,105+i*85-launch+100);if(launch<420){oval(400,420-launch,17,25,'#f8ab69',null);oval(400,414-launch,10,18,'#ffe69b',null)}}else{for(let i=0;i<3;i++){if(!done.has(i))piece(i,145,105+i*85);g.strokeStyle='#88b9e0';g.setLineDash([7,5]);capsule(350,65+i*85,100,80,10,'#d3eefa14','#91b7d3',2);g.setLineDash([]);if(done.has(i))piece(i,400,105+i*85);else text(String(i+1),435,120+i*85,20)}shape([[235,201],[275,201],[275,186],[300,210],[275,234],[275,219],[235,219]],'#f6ce8d','#a57d7a')}}
if(mission===2){sun(100,210,75);for(let i=0;i<7;i++)line(185,100+i*36,345,100+i*36,'#ffd05c');earth(500,210,135);g.fillStyle='#02091cbb';g.beginPath();g.arc(500,210,135,-Math.PI/2,Math.PI/2);g.fill();let x=500-115*Math.cos(a),y=210+43*Math.sin(a);g.strokeStyle='#e7f6ff70';g.beginPath();g.ellipse(500,210,115,43,0,0,7);g.stroke();circle(x,y,11,'#ffa956');house(x,y);text(daylight[angleIndex()],500,385,30)}
if(mission===3){sun(80,210,58);earth(350,210,57);g.strokeStyle='#80a7c8';g.beginPath();g.ellipse(350,210,145,130,0,0,7);g.stroke();let x=350+Math.cos(a)*145,y=210+Math.sin(a)*130;g.setLineDash([5,5]);line(350,210,x,y,'#90a9c3');g.setLineDash([]);markLitMoon(x,y,24);capsule(568,112,194,195,22,'#1d3752','#53728c');circle(665,210,76,'#263044');g.save();g.translate(665,210);g.beginPath();g.arc(0,0,76,0,7);g.clip();let f=Math.cos(a),side=Math.sin(a)>=0?-1:1;g.fillStyle='#d9e0e7';g.beginPath();for(let k=0;k<=100;k++){let yy=-76+152*k/100,xx=Math.sqrt(Math.max(0,76*76-yy*yy));g.lineTo(side*xx,yy)}for(let k=100;k>=0;k--){let yy=-76+152*k/100,xx=Math.sqrt(Math.max(0,76*76-yy*yy));g.lineTo(-side*f*xx,yy)}g.closePath();g.fill();
for(let k=0;k<6;k++){
  const xx=-46+(k*27)%88, yy=-45+(k*41)%95, reach=Math.sqrt(Math.max(0,76*76-yy*yy));
  if(side*xx>-f*reach+9){oval(xx,yy,8+k%4,4+k%4,'#8396a259','#f2f1de63',-.26);}
}
g.restore();text('Вигляд із Землі',665,325,20);text(phaseNames[angleIndex()],665,354,13)}
if(mission===4){if(spin)phase+=22*dt/60;sun(320,210,37);for(let i=0;i<8;i++){let r=52+i*34,ry=r*.62;g.strokeStyle='#47617c';g.beginPath();g.ellipse(320,210,r,ry,0,0,7);g.stroke();let t=i*1.7+phase*2*Math.PI/orbitDays[i],x=320+r*Math.cos(t),y=210+ry*Math.sin(t);positions[i]={x,y};solarPlanet(i,x,y,[7,11,12,9,23,20,15,14][i]);if(i===5){g.strokeStyle='#ead8a6';g.beginPath();g.ellipse(x,y,30,8,-.35,0,7);g.stroke()}}capsule(625,76,130,178,15,'#203c586b','#5d7d94');solarPlanet(sel,690,150,54);if(sel===5)oval(690,150,70,15,null,'#e5ce9e',-.36);text(names[sel],690,235,23);text('Не в масштабі',675,389,16)}
if(mission===5){capsule(29,29,742,362,24,grad(30,30,750,390,[[0,'#53758c'],[.5,'#426684'],[1,'#6997a8']]),'#b0c9dc',8);
for(let k=0;k<7;k++){
  const x=60+k*100;line(x,54,x,365,'#afc7dc55');line(x,330,x+49,330,'#adc9d380');
}
for(let k=0;k<4;k++){
  const x=73+k*143;capsule(x,67,104,79,20,'#9db7c9','#6b8da6');
  capsule(x+8,75,88,63,14,'#253c5c','#bdd6e5');line(x+18,88,x+70,88,'#799dbc');circle(x+52,102,1.5,'#edf1ff');
}
capsule(658,87,23,246,11,'#e5d3a3','#69899b');line(665,101,665,318,'#fff7d8');objects.forEach((o,i)=>{o.x+=o.vx*dt;o.y+=o.vy*dt;if(o.x<65||o.x>735){o.vx=0;o.x=Math.max(65,Math.min(735,o.x))}if(o.y<65||o.y>355){o.vy=0;o.y=Math.max(65,Math.min(355,o.y))}astro(o.x,o.y,Boolean(i));if(Math.abs(o.x-670)<30){o.vx=o.vy=0;status.textContent='✓ Поручень!'}})}
if(mission===6){earth(400,550,285);moduleDraw(4,170,310);moduleDraw(3,348,105);moduleDraw(3,452,105);planet(400,105,27,'#cadce6');moduleDraw(4,400,88);moduleDraw(4,630,310);if(signal){signal+=.012*dt;let t=Math.min(1,signal-1);let x=t<.5?170+460*t:400+460*(t-.5),y=t<.5?270-330*t:105+330*(t-.5);smallStar(x,y,14,'#ffea9b');if(signal>=2){signal=0;status.textContent='✓ Сигнал отримано!'}}}
if(mission===7){marsTerrain();for(let x=0;x<6;x++)for(let y=0;y<4;y++){g.strokeStyle='#f2c49c66';g.strokeRect(100+x*100,30+y*90,100,90)}rocks.forEach(([x,y],i)=>marsRock(150+x*100,75+y*90,i));flag(675,360);let x=150+rx*100,y=75+ry*90;rover(x,y)}
if(mission===8){earth(680,75,43);moonDust(233);for(let i=0;i<5;i++){let x=130+i*135;if(!done.has(i))moduleDraw(i,x,75);g.strokeStyle='#e2f0ff';g.setLineDash([5,5]);capsule(x-57,190,114,125,14,'#f3f4ff19','#e4eff9',2);g.setLineDash([]);if(done.has(i))moduleDraw(i,x,260);else text(String(i+1),x,270,28)}if(done.size===5){for(let i=0;i<4;i++)line(130+i*135,305,265+i*135,305,'#ffd85e');text('✓',400,380,40)}}if(dragAt&&picked.v>=0){g.save();g.globalAlpha=.75;if(mission===1)piece(picked.v,...dragAt);if(mission===8)moduleDraw(picked.v,...dragAt);g.restore()}if((mission===1&&launch>0&&launch<420)||(mission===4&&spin)||(mission===5&&objects.some(o=>o.vx||o.vy))||(mission===6&&signal))requestScene();else lastFrame=0}
for(const type of ['click','pointerup','keydown'])document.addEventListener(type,requestScene);window.addEventListener('resize',requestScene);document.addEventListener('visibilitychange',()=>{lastFrame=0;requestScene()});requestScene();
