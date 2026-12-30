(()=>{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
if(typeof SITE!=='undefined'){const m=$('#mail');m.textContent=SITE.email;m.href='mailto:'+SITE.email;}
$('#yr').textContent=new Date().getFullYear();
const SLIT={W:['v',50],O:['v',50],R:['v',29],K:['v',27],U:['v',50],T:['h',21],F:['v',29],E:['v',29],S:['v',50],H:['v',29],I:['h',52],Y:['h',50],N:['v',29],X:['h',50],C:['v',52],A:['h',62],D:['v',30],G:['v',50],M:['v',50]};
function slit(el,c){const s=SLIT[c];if(!s)return;const w='.034em',d=s[0]==='v'?'90deg':'180deg';
 const m=`linear-gradient(${d},#000 calc(${s[1]}% - ${w}),transparent calc(${s[1]}% - ${w}) calc(${s[1]}% + ${w}),#000 calc(${s[1]}% + ${w}))`;el.style.webkitMaskImage=m;el.style.maskImage=m;}
$$('[data-split]').forEach(el=>{const t=el.textContent;el.textContent='';const st=el.hasAttribute('data-stencil');
 [...t].forEach(c=>{const s=document.createElement('span');s.className='ch';s.textContent=c===' '?'\u00a0':c;if(st)slit(s,c);el.appendChild(s);});});
['row1','row2'].forEach(id=>{const r=document.getElementById(id);const t=r.dataset.text;let h='';
 for(let k=0;k<6;k++){[...t].forEach(c=>{h+=c===' '?'<span class="gap"></span>':`<span class="ch">${c}</span>`});h+='<span class="gap"></span>';}
 r.innerHTML=h;r.querySelectorAll('.ch').forEach(s=>slit(s,s.textContent));});
const U=()=>innerWidth<=820?innerWidth/390:Math.min(innerWidth/1440,innerHeight/956);
function fitWord(){const w=$('#word');w.style.letterSpacing='0px';const target=(innerWidth<=820?370:1384)*U();
 w.style.letterSpacing=((target-w.getBoundingClientRect().width)/(w.textContent.length-1))+'px';}
document.fonts.ready.then(fitWord);addEventListener('resize',fitWord);
const show=el=>{el.style.opacity=1};
if(RM){$$('.anim-hide').forEach(show);return;}
const failsafe=setTimeout(()=>$$('.anim-hide').forEach(show),6000);
const MOBILE=()=>innerWidth<=820;
const bez=(x1,y1,x2,y2)=>x=>{if(x<=0)return 0;if(x>=1)return 1;let lo=0,hi=1,t=x;for(let i=0;i<28;i++){t=(lo+hi)/2;const bx=3*x1*t*(1-t)*(1-t)+3*x2*t*t*(1-t)+t*t*t;bx<x?lo=t:hi=t;}return 3*y1*t*(1-t)*(1-t)+3*y2*t*t*(1-t)+t*t*t;};
const STRIP=bez(.3,0,.2,1);
const tween=(dur,fn,ease)=>new Promise(res=>{const t0=performance.now();const f=now=>{const t=Math.min(1,(now-t0)/dur);fn(ease(t));t<1?requestAnimationFrame(f):res();};requestAnimationFrame(f);});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const fade=(el,delay,dur)=>el.animate([{opacity:0},{opacity:1}],{duration:dur,delay,easing:'cubic-bezier(.25,.6,.3,1)',fill:'both'});
function strips(el,dur,pitch,ease=STRIP){const set=f=>{const a=Math.max(.6,f*pitch);const m=`repeating-linear-gradient(180deg,#000 0 ${a}px,transparent ${a}px ${pitch}px)`;el.style.webkitMaskImage=m;el.style.maskImage=m;};
 set(0);return tween(dur,set,ease).then(()=>{el.style.webkitMaskImage=el.style.maskImage='none';});}
const LETTER=110;
const hideLetters=r=>r.querySelectorAll('.line .ch').forEach(c=>{c.style.clipPath='inset(0 0 100% 0)';c.style.opacity=0;});
function wipeLine(line,delay,step){const cs=[...line.querySelectorAll('.ch')];cs.forEach((c,i)=>{
 c.animate([{clipPath:'inset(0 0 100% 0)',opacity:.35},{clipPath:'inset(0 0 0% 0)',opacity:1}],{duration:LETTER,delay:delay+i*step,easing:'cubic-bezier(.3,.6,.4,1)',fill:'forwards'})
 .finished.then(()=>{c.style.clipPath='none';c.style.opacity=1;});});return delay+(cs.length-1)*step+LETTER;}
const person=$('#person'),pw=$('#personWrap'),h1=$('#h1');
hideLetters(h1);pw.style.opacity=0;
async function heroIn(){
 await Promise.race([(person.decode?person.decode():Promise.resolve()).catch(()=>{}),wait(3000)]);
 await document.fonts.ready;clearTimeout(failsafe);
 const u=U();
 fade($('#navL'),0,550);fade($('#navR'),0,550);
 pw.style.opacity=1;strips(pw,650,(MOBILE()?50:83)*u);
 person.animate([{transform:`translateY(${60*u}px)`},{transform:'none'}],{duration:620,delay:700,easing:'cubic-bezier(.3,0,.15,1)',fill:'both'});
 fade($('#vcard'),1130,550);fade($('#heroCopy'),1240,350);fade($('#rays'),1100,600);fade($('#ctas'),1370,500);
 const [l1,l2]=h1.querySelectorAll('.line');
 wipeLine(l1,1540,18);const e=wipeLine(l2,1570,40);setTimeout(retype,e+150);
}
async function retype(){const ch=[...$('#typed').querySelectorAll('.ch')];
 for(let k=ch.length-1;k>=3;k--){ch[k].classList.add('typed-off');await wait(45);}
 await wait(450);for(let k=3;k<ch.length;k++){ch[k].classList.remove('typed-off');await wait(50);}}
heroIn();
const cMidImg=$('#cMidImg'),mCard=$('#mCard'),row1=$('#row1'),row2=$('#row2'),mTitle=$('#mTitle');
cMidImg.style.opacity=0;hideLetters(mTitle);
let cDone=false,fDone=false,drifting=false,drift=0,lastT=performance.now();
const md=(a,b)=>((a%b)+b)%b;
function onFrame(now){const vh=innerHeight,dt=Math.min(64,now-lastT);lastT=now;const u=U();
 const cr=$('#collage').getBoundingClientRect();
 if(!cDone&&((cr.top<vh*.18&&cr.bottom>vh*.3)||(cr.top>=0&&cr.bottom<=vh+2))){cDone=true;cMidImg.style.opacity=1;strips(cMidImg,470,40*u);
  ['#cLeft','#cRight','#word','#pTr','#pBl'].forEach(s=>fade($(s),0,500));}
 const mr=$('#fits').getBoundingClientRect();if(drifting)drift+=dt*.05*u;
 const d=-mr.top*.45+drift,w1=row1.scrollWidth/6,w2=row2.scrollWidth/6,o=-6*u;
 row1.style.transform=`translate3d(${md(d,w1)-w1+o}px,0,0)`;row2.style.transform=`translate3d(${o-md(d,w2)}px,0,0)`;
 if(!fDone&&((mr.top<vh*.15&&mr.bottom>vh*.4)||(mr.top>=0&&mr.bottom<=vh+2))){fDone=true;fade($('#mTag'),0,150);
  const [a,b]=mTitle.querySelectorAll('.line');wipeLine(a,150,18);const e=wipeLine(b,180,40);setTimeout(()=>{drifting=true;swap();},e+400);}
 requestAnimationFrame(onFrame);}
requestAnimationFrame(onFrame);
async function swap(){const sl=[...mCard.querySelectorAll('.slide')];let i=0;
 while(true){await wait(1600);const nx=(i+1)%sl.length,n=sl[nx];n.style.zIndex=2;n.style.opacity=1;sl[i].style.zIndex=1;
  await strips(n,300,34*U(),bez(.3,0,.3,1));sl[i].style.opacity=0;n.style.zIndex=1;i=nx;}}
})();
