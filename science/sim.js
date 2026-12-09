(() => {
  'use strict';
  const canvas = document.querySelector('#c');
  const controls = document.querySelector('#controls');
  const result = document.querySelector('#result');
  const comparison = document.querySelector('#comparison');
  const readout = document.querySelector('#readout');
  const context = canvas.getContext('2d');
  const W = 760, H = 420;
  const ink = '#173b59', accent = '#167aba', pale = '#e9f4fa';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let state, frame = 0, start = null, prediction = null, observed = null;
  const px = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

  function path(points, fill, stroke, width = 2) {
    context.beginPath();
    points.forEach(([x,y],i) => i ? context.lineTo(x,y) : context.moveTo(x,y));
    if (fill) { context.closePath(); context.fillStyle = fill; context.fill(); }
    if (stroke) { context.lineWidth = width; context.strokeStyle = stroke; context.stroke(); }
  }
  function line(x,y,a,b,color = ink,width = 2) { path([[x,y],[a,b]],null,color,width); }
  function rect(x,y,w,h,color) { context.fillStyle=color;context.fillRect(x,y,w,h); }
  function ellipse(x,y,rx,ry,fill,stroke) {
    context.beginPath();context.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,2*Math.PI);
    if(fill){context.fillStyle=fill;context.fill();}
    if(stroke){context.lineWidth=2;context.strokeStyle=stroke;context.stroke();}
  }
  function label(t,x,y,font=22,color=ink){context.fillStyle=color;context.font=`600 ${font}px system-ui`;context.fillText(t,x,y);}
  function gradient(x,y,a,b,stops){
    const gr=context.createLinearGradient(x,y,a,b);
    stops.forEach(([p,c])=>gr.addColorStop(p,c));return gr;
  }
  function panel(x,y,w,h,color = '#fff'){rect(x,y,w,h,color);}
  function rounded(x,y,w,h,r,fill,stroke){
    context.beginPath();if(context.roundRect)context.roundRect(x,y,w,h,r);else context.rect(x,y,w,h);
    if(fill){context.fillStyle=fill;context.fill();}
    if(stroke){context.lineWidth=2;context.strokeStyle=stroke;context.stroke();}
  }
  function curve(x,y,x1,y1,x2,y2,X,Y,col,w=2){
    context.beginPath();context.moveTo(x,y);context.bezierCurveTo(x1,y1,x2,y2,X,Y);
    context.lineWidth=w;context.strokeStyle=col;context.stroke();
  }
  function timber(x,y,w,h){
    rounded(x,y,w,h,9,gradient(x,y,x,y+h,[[0,'#f6d4a3'],[.54,'#d6a377'],[1,'#bb835e']]),'#a57555');
    for(let i=1;i<4;i++)curve(x+8,y+i*h/5,x+w*.25,y+i*h/5-7,x+w*.62,y+i*h/5+7,x+w-8,y+i*h/5,'#96654540',1.6);
    line(x+10,y+6,x+w-10,y+6,'#fff0d1b8',3);
  }
  function benchArt(){
    rect(0,0,W,H,gradient(0,0,0,H,[[0,'#f4faf9'],[1,'#d7eae7']]));
    rounded(525,25,192,137,16,'#f8fffd','#b3ccca');
    rounded(537,37,168,113,10,gradient(535,37,535,150,[[0,'#b4dde9'],[1,'#f6f0ce']]));
    path([[537,124],[570,90],[610,120],[650,74],[704,130],[704,149],[537,149]],'#8bb6a7');
    line(621,39,621,149,'#f8fffd',6);line(539,95,703,95,'#f8fffd',6);
    rect(521,157,200,10,'#b3c8ba');
    rect(0,240,W,180,gradient(0,240,0,420,[[0,'#fff9eb'],[1,'#f0dfc7']]));
    for(let i=1;i<5;i++)curve(8,247+i*31,220,252+i*31,500,242+i*31,752,251+i*31,'#bc986e27',2);
  }
  function smallCoin(x,y){
    ellipse(x,y+3,17,6,'#b37529','#87581e');
    ellipse(x,y,17,6,'#f0bc52','#986827');
    ellipse(x,y,11,3,'#f9d784');
    line(x-13,y+2,x-10,y+4,'#fff0ad',1.6);
  }
  function lamp(x,y){
    path([[x-80,y-23],[x-42,y-23],[x-10,y-34],[x-10,y+34],[x-42,y+23],[x-80,y+23]],gradient(0,y-34,0,y+34,[[0,'#88a6c0'],[.48,'#526e8b'],[1,'#304a65']]),'#29445e',3);
    rounded(x-96,y-24,26,48,8,'#496482','#293f58');
    for(let i=0;i<4;i++)line(x-64+i*5,y-18,x-64+i*5,y+18,'#beccda69',2);
    rounded(x-13,y-35,14,70,4,'#cfdce2','#7293ab');
    ellipse(x,y,3.5,28,'#fff4b1');
  }
  function glassHighlight(x,y,w,h){
    curve(x,y,x+w*.15,y+h*.24,x+w*.43,y+h*.77,x+w,y+h,'#f1fcffb5',4.5);
  }
  function button(t,f){
    const b=document.createElement('button');b.type='button';b.textContent=t;b.addEventListener('click',f);controls.append(b);return b;
  }
  function range(t,min,max,initial,f){
    const label=document.createElement('label'),input=document.createElement('input');
    label.className='lab-range';label.append(t);input.type='range';input.min=min;input.max=max;input.value=initial;label.append(input);
    input.addEventListener('input',()=>f(+input.value));controls.append(label);return input;
  }
  function report(t,outcome,observation){
    result.textContent=t;
    if(outcome!=null) observed={outcome,observation};
    updateComparison();
  }
  function updateComparison(){
    if(!prediction){comparison.textContent='';return;}
    comparison.textContent=observed
      ? `Ти припустив / припустила: «${prediction.label}». У моделі: ${observed.observation}`
      : `Твоє припущення: «${prediction.label}». Тепер перевір його в моделі.`;
  }
  window.predict = (b) => {
    document.querySelectorAll('.predict').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    prediction={label:b.textContent.trim()};updateComparison();
  };
  function draw(progress=1){
    const ratio=Math.min(2,window.devicePixelRatio||1), wi=Math.round(W*ratio), hi=Math.round(H*ratio);
    if(canvas.width!==Math.round(wi)||canvas.height!==Math.round(hi)){canvas.width=wi;canvas.height=hi;}
    context.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);context.clearRect(0,0,W,H);
    rect(0,0,W,H,gradient(0,0,0,H,[[0,'#fbfdff'],[1,'#e1eff7']]));
    if([0,1,5,6,7].includes(mode))benchArt();
    models[mode].draw(progress);
  }
  function stop(){cancelAnimationFrame(frame);frame=0;start=null;}
  function animate(duration,progressFn,finish=()=>{},respectMotion=true){
    stop();
    if(respectMotion&&reduced.matches){progressFn(1);finish();return;}
    const step=now=>{
      if(start===null)start=now;
      const p=px((now-start)/duration,0,1);
      progressFn(p);
      if(p<1)frame=requestAnimationFrame(step);
      else{frame=0;start=null;finish();}
    };frame=requestAnimationFrame(step);
  }
  function reset(moveFocus=false){
    stop();observed=null;prediction=null;
    document.querySelectorAll('.predict').forEach(b=>b.setAttribute('aria-pressed','false'));
    state=models[mode].initial();controls.replaceChildren();models[mode].controls();
    const resetButton=button('↻ Спочатку',()=>reset(true));resetButton.className='reset-lab';
    if(moveFocus)resetButton.focus({preventScroll:true});
    report(models[mode].intro);readout.textContent='';draw();
  }
  function run(t=450){animate(t,draw);}
  const materials = [
    ['Сталева скріпка',true,'#9baebb'],
    ['Дерев’яний кубик',false,'#d29b64'],
    ['Алюмінієва пластинка',false,'#b1c7d4'],
    ['Пластикова кришка',false,'#50a680'],
  ];
  function magnetItem(i,x,y){
    const color=materials[i][2];
    if(i===0){
      context.lineCap='round';
      path([[x-31,y+19],[x+12,y+19],[x+28,y+9],[x+28,y-7],[x+13,y-18],[x-33,y-18],[x-41,y-7],[x-32,y+6],[x+13,y+6]],null,color,10);
      context.lineCap='butt';
    }
    if(i===1){path([[x-33,y-21],[x-12,y-36],[x+48,y-36],[x+33,y-21]],'#efc495');rect(x-33,y-21,66,45,color);path([[x+33,y-21],[x+48,y-36],[x+48,y+10],[x+33,y+24]],'#b67949');}
    if(i===1){
      for(let k=0;k<4;k++)curve(x-29,y-15+k*10,x-10,y-20+k*10,x+9,y-12+k*10,x+30,y-16+k*10,'#8b5c4366',1.4);
      ellipse(x+6,y+5,8,3,null,'#93644690');
    }
    if(i===2){context.save();context.translate(x,y);context.rotate(-.18);rect(-42,-19,84,38,gradient(-40,-10,42,15,[[0,'#96afbc'],[.55,'#f7fdff'],[1,'#9db6c4']]));
      line(-41,-18,41,-18,'#ecf5fa',2.4);line(-41,19,41,19,'#55738a',2.4);
      for(let k=0;k<4;k++)line(-28+k*12,-10,-6+k*12,11,'#e5f4fa80',1.8);
      context.restore();}
    if(i===3){ellipse(x,y+7,37,22,'#3f886a');ellipse(x,y,37,22,color,'#367d65');ellipse(x,y-3,24,12,null,'#8ad1b6');
      for(let k=0;k<8;k++)line(x-26+k*7,y+12,x-25+k*7,y+19,'#24725385',1.5);
    }
  }
  const models = [
    {
      intro:'Обери предмет. Піднеси до нього магніт і подивись, чи він зрушить.',
      initial:()=>({item:0,near:false}),
      controls(){
        const chooser=materials.map(([name],i)=>button(name,()=>{
          state.item=i;state.near=false;observed=null;stop();chooser.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));draw();
          report(`${name}: піднеси магніт.`);
        }));
        chooser[0].setAttribute('aria-pressed','true');
        button('🧲 Піднести магніт',()=>{
          state.near=true;const [name,yes]=materials[state.item];run(700);
          report(yes?'Скріпка рухається до магніту.':'Предмет залишився на місці.',yes?`${name.toLowerCase()} притягується.`:`${name.toLowerCase()} не притягується помітно.` , yes?'сталева скріпка притягується.':`${name.toLowerCase()} не притягується помітно.`);
        });
      },
      draw(p){
        const {item,near}=state, move=near?p:0, x=110+move*145;
        const ox=510-(near&&materials[item][1]?px((p-.58)/.42,0,1)*180:0);
        timber(40,280,680,56);
        context.save();context.translate(x,204);
        path([[-32,-42],[32,-42],[32,-14],[-15,-14],[-15,19],[32,19],[32,47],[-33,47],[-49,29],[-49,-24]],'#d95352','#8a343e',3);
        rounded(15,-42,20,29,3,gradient(15,-42,32,-13,[[0,'#f6fcfd'],[1,'#b3c8d4']]),'#8aa7b6');rounded(15,19,20,29,3,gradient(15,19,32,48,[[0,'#f6fcfd'],[1,'#afc5d1']]),'#8aa7b6');
        curve(-36,14,-41,-3,-35,-21,-22,-29,'#ffc9be',3);line(-24,-39,10,-39,'#ee9287',2);context.restore();
        ellipse(ox,272,58,7,'#51423632');magnetItem(item,ox,247);
        label(materials[item][0],48,89);label('Магніт',58,376);
      },
    },
    {
      intro:'Додавай однакові монети. Стеж, як край човника наближається до води.',
      initial:()=>({coins:0,old:0,sunk:false}),
      controls(){
        const add=button('＋ Додати монету',()=>{
          if(state.sunk)return;
          state.old=state.coins;state.coins++;state.sunk=state.coins===9;
          if(state.sunk)add.disabled=true;
          run(state.sunk?1150:330);
          readout.textContent=`Монет: ${state.coins}`;
          if(state.sunk)report('Вода перелилася через край — човник затонув.',9,'цьому човнику вистачило дев’ятої монети, щоб затонути.');
          else report(`Човник плаває. Монет: ${state.coins}. Край човника опускається.`);
        });
      },
      draw(p){
        const n=state.old+(state.coins-state.old)*p, sinking=state.sunk?px((p-.35)/.65,0,1):0;
        const y=128+n*9+65*sinking, water=208;
        rounded(29,87,702,268,12,'#edf8f8c9','#80aebb');timber(25,355,710,22);
        rect(36,90,688,117,'#d9eef1a8');
        rect(36,water,688,144,gradient(0,water,0,352,[[0,'#98d9f2'],[1,'#378fb6']]));
        context.save();context.beginPath();context.rect(34,90,692,265);context.clip();
        if(sinking){context.translate(380,y);context.rotate(-.08*sinking);context.translate(-380,-y);}
        path([[224,y],[536,y],[491,y+69],[269,y+69]],gradient(225,y,520,y+68,[[0,'#a2bac9'],[.43,'#e0ecf2'],[1,'#839eaf']]),'#526d82',3);
        ellipse(380,y+4,156,11,'#dbe5ec','#526d82');
        ellipse(380,y+5,144,7,'#adc1d0','#8ba6b7');
        curve(253,y+23,310,y+51,441,y+54,510,y+26,'#cfebf3bd',2.4);
        for(let k=0;k<7;k++)line(273+k*31,y+35,287+k*29,y+56,'#6e85974a',1.6);
        if(sinking)ellipse(380,y+5,146,8,'#6ebeda');
        for(let i=0;i<state.coins;i++)smallCoin(287+(i%5)*45,y+3-Math.floor(i/5)*10);
        context.restore();
        line(36,water,724,water,'#2a98c8',3);rect(36,water+3,688,142,'#60c2e643');
        path([[32,90],[32,355],[728,355],[728,90]],null,'#5f91ac',3);
        glassHighlight(44,120,35,165);glassHighlight(699,100,-22,83);
        for(let j=0;j<4;j++)line(704-j%2*4,220+j*30,721,220+j*30,'#eaf8fab0',2);
        label('Рівень води',51,water-9,18);label(`Монет: ${state.coins}`,50,62);
        if(sinking>.75)label('Затонув',525,324,20);
      },
    },
    {
      intro:'Ліхтарик уже світить. Постав призму на шляху променя та простеж за ним.',
      initial:()=>({prism:false}),
      controls(){
        const toggle=button('△ Поставити призму',()=>{
          state.prism=!state.prism;toggle.textContent=state.prism?'Прибрати призму':'△ Поставити призму';
          toggle.setAttribute('aria-pressed',String(state.prism));draw();
          if(state.prism)report('Біле світло розділилося на смугу кольорів.',1,'за призмою видно спектр, а не одну білу пляму.');
          else report('Без призми на екрані видно білу пляму.');
        });toggle.setAttribute('aria-pressed','false');
      },
      draw(){
        rect(0,0,W,H,gradient(0,0,0,H,[[0,'#263a50'],[1,'#102c3e']]));
        rect(0,340,W,H-340,gradient(0,340,0,H,[[0,'#283f51'],[1,'#10283a']]));
        line(0,340,W,340,'#708ea27f',2);
        ellipse(653,356,63,13,'#0c263880');
        rounded(645,66,14,298,5,gradient(645,66,659,66,[[0,'#eff9ff'],[1,'#aac4d4']]),'#80a2b8');
        path([[654,354],[672,370],[690,370]],null,'#8aa3b2',5);
        const y=174;
        lamp(137,y);
        if(!state.prism){
          line(137,y,642,y,'#fff',8);ellipse(645,y,6,15,'#fff');return;
        }
        // Evaluate Snell's law at the two faces of the same triangular cross-section.
        const tip=[351,122], l=[256,325], r=[446,325];
        path([[351,122],[372,113],[466,315],[446,325]],'#a9ecfd60','#94c7df',2);
        path([tip,l,r],gradient(280,159,437,325,[[0,'#b4f4ff31'],[.55,'#69b5d24d'],[1,'#bdf7ff90']]),'#c1f2ff',3);
        line(268,307,351,131,'#fff9',3);line(269,322,444,322,'#63aecb99',2);
        const at=[tip[0]+(l[0]-tip[0])*(y-tip[1])/(l[1]-tip[1]),y];
        line(137,y,at[0],y,'#fff',8);
        const normal=(ax,ay,bx,by)=>{const x=by-ay,y=-(bx-ax),m=Math.hypot(x,y);return [x/m,y/m];};
        const refract=(d,n,eta)=>{
          let q=d[0]*n[0]+d[1]*n[1];if(q>0){n=[-n[0],-n[1]];q=-q;}
          const k=1-eta*eta*(1-q*q);return k<0?null:[eta*d[0]-(eta*q+Math.sqrt(k))*n[0],eta*d[1]-(eta*q+Math.sqrt(k))*n[1]];
        };
        const left=normal(...tip,...l),right=normal(...tip,...r);
        function beam(n){
          const d=refract([1,0],left,1/n);if(!d)return;
          const A=r[0]-tip[0],B=r[1]-tip[1], q=(A*(at[1]-tip[1])-B*(at[0]-tip[0]))/(B*d[0]-A*d[1]);
          const exit=[at[0]+q*d[0],at[1]+q*d[1]];
          const out=refract(d,right,n);if(!out)return;
          return {exit, end:[645,exit[1]+(645-exit[0])*out[1]/out[0]]};
        }
        for(let i=0;i<60;i++){
          const v=i/59,b=beam(1.486+.039*v);
          if(!b)continue;
          const color=`hsl(${v*274} 96% 65%)`;
          line(at[0],at[1],b.exit[0],b.exit[1],color,3);
          line(b.exit[0],b.exit[1],...b.end,color,1.4);
          ellipse(b.end[0],b.end[1],4,1.3,color);
        }
        const spectrum=gradient(445,91,633,91,[
          [0,'#ff3d39'],[.17,'#ff941d'],[.36,'#ffe349'],[.52,'#78df43'],[.7,'#37baf9'],[.85,'#667df8'],[1,'#a866f2'],
        ]);
        rect(444,63,192,35,'#e4eef7');rect(446,65,188,31,spectrum);
        label('Спектр на екрані',444,54,18,'#dcecf4');label('Збільшено',446,119,14,'#dcecf4');
        label('Призма',308,104,19,'#dcecf4');label('Екран',590,393,19,'#dcecf4');
      },
    },
    {
      intro:'Пересувай предмет ближче до ліхтарика або екрана. Порівняй його тінь.',
      initial:()=>({x:260}),
      controls(){
        const change=n=>{
          state.x=n;draw();const scale=(480-90)/(n-90);
          readout.textContent=`Тінь приблизно в ${scale.toFixed(1).replace('.',',')} раза вища за предмет.`;
          report(n<260?'Біля ліхтарика тінь більша.':n>330?'Біля екрана тінь менша.':'Тінь змінюється разом із положенням предмета.',n<260?'big':'small',n<260?'предмет біля ліхтарика дає більшу тінь.':n>330?'коли предмет ближче до екрана, тінь менша.':'зміна відстані змінює розмір тіні.');
        };
        const slider=range('Положення предмета: від ліхтарика до екрана',185,415,260,change);
        button('Ближче до ліхтарика',()=>{slider.value=190;change(190);});
        button('Ближче до екрана',()=>{slider.value=405;change(405);});
      },
      draw(){
        const {x}=state,sx=90,sy=211, screen=480, d=(screen-sx)/(x-sx), cy=211;
        const silhouette=[[-11,-39],[12,-39],[12,-23],[24,-23],[24,-8],[11,-8],[11,17],[20,39],[-3,39],[-9,20],[-15,39],[-26,39],[-20,13],[-21,-10],[-12,-10]];
        const a=cy-39*d,b=cy+39*d;
        rect(0,0,W,H,gradient(0,0,0,H,[[0,'#e4f0f6'],[1,'#cddde2']]));
        rounded(515,43,224,336,16,'#b2c5d0','#7894a5');
        rounded(521,49,212,324,12,'#fbfdff','#95adbc');
        line(525,68,721,68,'#fff',2);
        path([[sx,sy],[screen,58],[screen,361]],'#fff1ac9a');
        path([[sx,sy],[screen,a],[screen,b]],'#84939888');
        line(sx,sy,screen,a,'#d29f3c',2);line(sx,sy,screen,b,'#d29f3c',2);
        line(screen,42,screen,374,'#6793ab',7);
        context.save();context.translate(sx,sy);context.scale(.86,.78);lamp(0,0);context.restore();
        path(silhouette.map(([a,b])=>[x+a*.65,cy+b]),gradient(x-16,cy-28,x+15,cy+37,[[0,'#77c0bf'],[1,'#32737d']]),ink);
        ellipse(x+4,cy-30,2.2,2.2,'#153d55');
        path(silhouette.map(([a,b])=>[626+a*d,cy+b*d]),'#354e67');
        label('Ліхтарик',20,399,19);label('Екран',440,399,19);label('Тінь на екрані',545,399,19);
      },
    },
  ];
  const stringLengths=[60,45,30];
  const stringFrequencies=stringLengths.map(cm=>220*60/cm);
  let audio;
  async function pluckAudio(f){
    try{
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)return;
      audio ??= new Audio();
      if(audio.state==='suspended')await audio.resume();
      const rate=audio.sampleRate,len=rate;
      const buffer=audio.createBuffer(1,len,rate),data=buffer.getChannelData(0);
      for(let i=0;i<len;i++){
        const t=i/rate;data[i]=.20*Math.min(1,t/.007)*Math.exp(-t*4.5)*
          (Math.sin(2*Math.PI*f*t)+.35*Math.exp(-t*3)*Math.sin(4*Math.PI*f*t)+.18*Math.exp(-t*5)*Math.sin(6*Math.PI*f*t));
      }
      const s=audio.createBufferSource();s.buffer=buffer;s.connect(audio.destination);s.start();
    }catch{ /* The diagram and text remain available even when audio is blocked. */ }
  }
  const coolingColors=['#087aaf','#b15c18','#6779af'];
  // Relative heat-transfer coefficients for a qualitative comparison, not calibrated materials.
  const remainingIce=(seconds,rate)=>Math.max(0,1-rate*seconds/60);

  models.push(
    {
      intro:'Затисни одну й ту саму струну в різних місцях і почуй, як змінюється звук.',
      initial:()=>({index:0,played:false}),
      controls(){
        const choices=stringLengths.map((cm,i)=>button(`${cm} см · ${i===0?'довга':i===1?'середня':'коротка'}`,()=>play(i)));
        const play=i=>{
          state.index=i;state.played=true;
          choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
          const f=stringFrequencies[i];
          pluckAudio(f);
          run(980);
          readout.textContent=`Вільна довжина: ${stringLengths[i]} см. Частота: ${Math.round(f)} Гц.`;
          report(`${i===0?'Довга':i===1?'Середня':'Коротка'} частина струни: ${Math.round(f)} коливань за секунду. Коротша струна дає вищий звук.`,i,`для ${stringLengths[i]} см частота становить приблизно ${Math.round(f)} Гц. Порівняй з іншою довжиною.`);
        };
        choices[0].setAttribute('aria-pressed','true');
        button('♫ Повторити звук',()=>play(state.index));
      },
      draw(p){
        const i=state.index, f=stringFrequencies[i], left=92, bridge=666, available=bridge-left;
        const fret=bridge-available*stringLengths[i]/60;
        panel(35,49,690,148,'#fff3e1');
        context.beginPath();context.moveTo(496,84);
        context.bezierCurveTo(536,79,550,45,598,49);
        context.bezierCurveTo(666,20,721,59,721,115);
        context.bezierCurveTo(719,176,665,192,613,184);
        context.bezierCurveTo(580,168,556,194,529,173);
        context.bezierCurveTo(512,161,510,144,496,141);context.closePath();
        context.fillStyle=gradient(511,50,708,184,[[0,'#f1c481'],[.58,'#d9a15e'],[1,'#b87542']]);context.fill();
        context.lineWidth=3;context.strokeStyle='#864b34';context.stroke();
        ellipse(581,115,35,34,'#c28b57','#89522d');
        ellipse(581,115,32,31,'#e7bb80','#965c3d');
        ellipse(581,115,28,27,'#673f2f','#ab6d48');
        for(let j=0;j<5;j++)curve(540+j*23,69,552+j*22,114,557+j*14,159,542+j*26,172,'#b9714035',1.5);
        rect(65,93,475,48,'#9f6646');rect(65,99,475,34,'#d5985d');
        path([[38,91],[80,91],[102,98],[102,137],[80,145],[38,145]],'#bc8153','#825138',3);
        for(let j=0;j<9;j++)line(112+j*45,96,112+j*45,137,'#f2d9b6c0',2);
        for(let j=0;j<3;j++){
          ellipse(49+j*13,88,4,6,'#abbed3','#6f879c');ellipse(49+j*13,149,4,6,'#abbed3','#6f879c');
        }
        for(let j=-2;j<=2;j++)if(j)line(left,118+j*3,bridge,118+j*3,'#7a533d70',.9);
        rect(bridge,87,10,61,'#f0eac6');rect(fret-5,89,9,56,'#e5e9eb');
        line(left,118,fret,118,'#365870',3);
        const points=Array.from({length:101},(_,j)=>{
          const u=j/100, damp=state.played?Math.exp(-p*5):0;
          return [fret+(bridge-fret)*u,118+13*damp*Math.sin(Math.PI*u)*Math.sin(p*2*Math.PI*f/52)];
        });
        path(points,null,'#1a4c61',4);
        line(fret,173,bridge,173,'#254f62',2);line(fret,169,fret,178,'#254f62',2);line(bridge,169,bridge,178,'#254f62',2);
        label(`${stringLengths[i]} см · вільна частина струни`,100,34,20);
        rounded(35,214,690,182,13,'#fff','#c7dde6');
        const x0=90,x1=695,y0=303;
        line(x0,248,x0,357,'#829baa');line(x0,y0,x1,y0,'#829baa');
        for(let j=0;j<4;j++){
          const x=x0+(x1-x0)*j/3;
          line(x,y0-4,x,y0+4,'#829baa');label(String(j*6),x-6,379,16);
        }
        const wave=Array.from({length:301},(_,j)=>{
          const u=j/300,t=u*.018;return [x0+(x1-x0)*u,y0-(state.played?1:0)*34*Math.sin(2*Math.PI*f*t)];
        });
        path(wave,null,accent,3);
        label(state.played?`Коливання · ${Math.round(f)} Гц`:'Хвиля з’явиться після щипка',106,243,18);
        label('мс',700,379,15);
      },
    },
    {
      intro:'Спершу піднеси непотерту кульку. Потім потри її тканиною і повтори.',
      initial:()=>({charged:false,near:false,seenNeutral:false}),
      controls(){
        button('🧣 Потерти об тканину',()=>{
          state.charged=true;state.near=false;stop();draw();report('Кулька набула заряду. Піднеси її до папірців.');
          readout.textContent='Кульку потерто тканиною.';
        });
        button('🎈 Піднести кульку',()=>{
          state.near=true;run(850);
          if(state.charged)report('Папірці підстрибують і торкаються кульки.',1,'після натирання легкі папірці притягуються до кульки.');
          else {state.seenNeutral=true;report('Папірці залишаються на столі. Спробуй потерти кульку.',0,'без натирання помітного притягання в моделі немає.');}
        });
      },
      draw(p){
        const {charged,near}=state,bx=385,by=near?111+57*p:111;
        timber(53,327,654,49);
        ellipse(bx,by,86,98,gradient(320,40,460,255,[[0,'#f4bc78'],[.45,'#e87b34'],[1,'#a4462c']]));
        ellipse(bx-31,by-41,19,24,'#fff3b966');
        curve(bx-58,by-27,bx-52,by-52,bx-37,by-65,bx-18,by-69,'#ffffdd9f',3);
        curve(bx+10,by+98,bx-6,by+94,bx-15,by+100,bx-22,by+104,'#843c2d',2);
        path([[bx-11,by+93],[bx+12,by+93],[bx+19,by+106],[bx-19,by+106]],'#ac4f29');
        for(let i=0;i<10;i++){
          const cx=226+i*34,cy=318-i%2*8;
          const speed=charged&&near?px((p-.47)*2.5-(i%3)*.085,0,1):0;
          const tx=bx+(i-4.5)*11,ty=by+93-Math.pow((i-4.5)/4.5,2)*15;
          context.save();context.translate(cx+(tx-cx)*speed,cy+(ty-cy)*speed);
          context.rotate(i*.65+speed);rounded(-9,-4,18,10,1.5,['#eb647b','#269bc7','#37ac80','#f5d267'][i%4],'#fff8');
          line(-5,0,4,0,'#fff9',1.5);context.restore();
        }
        if(charged)for(let i=0;i<5;i++)label('−',bx-62+i*25,by+49+(i%2)*14,24,'#652d25');
        label(charged?'Кулька заряджена':'Кулька не потерта',48,399,20);
      },
    },
    {
      intro:'Запусти час. Однакові крижинки лежать на поверхнях однакової початкової температури.',
      initial:()=>({time:0}),
      controls(){
        const update=seconds=>{
          state.time=seconds;clock.value=seconds;draw();
          readout.textContent=`Минуло в моделі: ${Math.round(seconds)} с. Льоду залишилося: ${['метал','дерево','пінопласт'].map((name,i)=>`${name} — ${Math.round(remainingIce(seconds,[1,.48,.22][i])*100)} %`).join('; ')}.`;
        };
        const clock=range('Час досліду в моделі, с',0,60,0,n=>{
          stop();update(n);if(n>0)report('Порівняй крижинки в один і той самий момент.',0,'найшвидше лід зменшується на металі.');
          else report('На початку всі крижинки однакові.');
        });
        button('▶ Запустити / продовжити',()=>{
          const from=state.time>=60?0:state.time;
          update(from);
          animate((60-from)*130,p=>update(from+(60-from)*p),()=>report('Дослід завершено. На металі лід розтанув першим.',0,'на металі лід розтанув першим.'),false);
          report('У моделі час іде швидше. Стеж за трьома крижинками.');
        });
        button('Ⅱ Пауза',()=>{
          stop();report('Час зупинено. Порівняй крижинки за однаковий час.',state.time>0?0:null,'на металі лід зменшується швидше.');
        });
      },
      draw(){
        const time=state.time, rates=[1,.48,.22], names=['Метал','Дерево','Пінопласт'];
        for(let i=0;i<3;i++){
          const x=56+i*233,y=180,portion=remainingIce(time,rates[i]),s=68*Math.cbrt(portion);
          ellipse(x+90,y+36,92,7,'#72685829');
          if(i===1)timber(x,y,180,32);
          else rounded(x,y,180,32,4,gradient(x,y,x,y+32,i===0?[[0,'#dce7f2'],[.4,'#9fb3c6'],[.67,'#aabfce'],[1,'#778ea3']]:[[0,'#fff'],[1,'#e1e5ef']]),i===0?'#69869b':'#c0c8d7');
          if(i===2){for(let j=0;j<20;j++)ellipse(x+7+j*8.5,y+8+(j*91)%19,2,1.5,'#b8c1d0');}
          line(x,y+32,x+180,y+32,coolingColors[i],5);
          if(portion<1)ellipse(x+90,y,54*Math.sqrt(1-portion),8*Math.sqrt(1-portion),'#7bc4e0');
          if(s>0){
            const X=x+90-s*.5;
            path([[X,y-s],[X+s*.24,y-s-14],[X+s*1.24,y-s-14],[X+s,y-s]],'#d7f6ff','#609eac');
            path([[X,y-s],[X+s,y-s],[X+s,y],[X,y]],gradient(X,y-s,X+s,y,[[0,'#f0fbff'],[1,'#88cce3']]),'#609eac');
            path([[X+s,y-s],[X+s*1.24,y-s-14],[X+s*1.24,y-14],[X+s,y]],'#6eb7d0','#609eac');
            line(X+s*.17,y-s*.82,X+s*.38,y-s*.91,'#fff',2.4);
            path([[X+s*.32,y-s*.71],[X+s*.5,y-s*.58],[X+s*.45,y-s*.39],[X+s*.75,y-s*.22]],null,'#f3ffffa0',1.6);
          }
          label(names[i],x+12,245,20,coolingColors[i]);label(`${Math.round(100*portion)} %`,x+12,274,21);
        }
        rounded(38,296,684,100,12,'#fff','#c7dde6');const x0=101,x1=690, y0=369,y1=321;
        line(x0,y1,x0,y0);line(x0,y0,x1,y0);label('100%',47,326,14);label('0%',66,375,14);
        for(let j=0;j<4;j++)label(String(j*20),x0-3+j*(x1-x0)/3,391,14);
        label('с',704,392,14);
        for(let i=2;i>=0;i--){
          line(x0,y1,x1,y0-(y0-y1)*remainingIce(60,rates[i]),coolingColors[i]+'50',4);
          if(time>0)line(x0,y1,x0+(x1-x0)*time/60,y0-(y0-y1)*remainingIce(time,rates[i]),coolingColors[i],4);
        }
        label('Залишилося льоду · час у моделі',47,53,23);
      },
    },
    {
      intro:'Додай соду й оцет у відкриту склянку. Подивись, що зміниться.',
      initial:()=>({soda:false,vinegar:false,reacting:false}),
      controls(){
        const add=key=>{
          state[key]=true;(key==='soda'?soda:vinegar).disabled=true;
          if(state.soda&&state.vinegar){
            state.reacting=true;draw(reduced.matches ? .35 : 0);
            if(!reduced.matches)animate(3200,p=>draw(p),()=>{state.reacting=false;draw();report('Шипіння вщухло. Бульбашки — це газ, який утворився у суміші.',1,'газ утворився лише після змішування соди з оцтом.');});
            report('Речовини змішалися. З’явилися бульбашки!',1,'бульбашки з’явилися після змішування, а не після додавання лише однієї речовини.');
          }else{
            draw();report(key==='soda'?'Додано соду. Бульбашок ще немає.':'Додано оцет. Бульбашок ще немає.');
          }
          readout.textContent=[state.soda&&'Додано соду',state.vinegar&&'Додано оцет'].filter(Boolean).join('. ')+'.';
        };
        const soda=button('🥄 Додати соду',()=>add('soda'));
        const vinegar=button('💧 Додати оцет',()=>add('vinegar'));
      },
      draw(p){
        const {soda,vinegar,reacting}=state;
        rounded(147,337,466,31,12,'#d5b57a','#967852');
        rounded(155,339,450,14,6,'#ecd19e','#ad8b5e');
        ellipse(382,350,151,9,'#5e54322e');
        path([[259,90],[284,318],[299,344],[461,344],[479,317],[502,90]],'#d5eff76e','#628ea4',4);
        if(vinegar){
          path([[275,237],[486,237],[479,317],[461,341],[299,341],[284,317]],'#91c5d980','#5699ad',2);
          ellipse(380,237,106,12,'#c6e6edaf','#5699ad');
        }
        if(soda)for(let i=0;i<17;i++)ellipse(310+(i*19)%137,328+(i*7)%9,4,2,'#f4f7fa');
        ellipse(381,90,121,14,null,'#628ea4');
        glassHighlight(275,113,23,166);glassHighlight(470,104,-17,94);
        for(let i=0;i<5;i++)line(456-i%2*5,145+i*35,475,145+i*35,'#6597a86d',2);
        if(reacting){
          for(let i=0;i<35;i++){
            const begin=i*.019,t=(p-begin)/(.21+(i%6)*.028);
            if(t<0||t>1)continue;
            const x=299+(i*37)%166+t*Math.sin(i)*13,y=325-t*125;
            ellipse(x,y,2+i%6,2+i%6,'#f8fcffcb','#5588a0');
          }
        }
        label(soda&&vinegar?'Сода + оцет':soda?'Сода':vinegar?'Оцет':'Відкрита склянка',50,58,23);
        if(soda&&vinegar&&!reacting)label('Помітне шипіння вщухло',465,305,16);
      },
    },
  );
  window.addEventListener('resize',()=>{if(!frame)draw();});
  reset();
})();
