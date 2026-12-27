import {flushSync} from 'react-dom';
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;

/** Restart a CSS animation class on an element. */
export function replay(el:Element|null|undefined,name:string){
  if(!el)return;
  el.classList.remove(name);void (el as HTMLElement).offsetWidth;el.classList.add(name);
}

/** Change page so that the new one grows out of the button that was tapped. Falls back to a plain change. */
export function growFrom(from:HTMLElement|undefined,change:()=>void){
  const start=(document as any).startViewTransition?.bind(document);
  if(!start||!from||calm()){change();return;}
  const r=from.getBoundingClientRect(),root=document.documentElement;
  root.style.setProperty('--grow-x',r.x+r.width/2+'px');
  root.style.setProperty('--grow-y',r.y+r.height/2+'px');
  const t=start(()=>flushSync(change));
  t.ready?.catch(()=>{});t.finished?.catch(()=>{});
}

/** Small celebration around a correct answer. */
export function burst(el:HTMLElement){
  if(calm()||typeof el.animate!=='function')return;
  for(let i=0;i<14;i++){
    const bit=document.createElement('span'),a=i/14*Math.PI*2,d=90+i%3*45;
    bit.className='pl-bit';bit.setAttribute('aria-hidden','true');
    bit.style.background=['#FFC124','#D8361F','#fff','#6440E0'][i%4];
    if(i%2)bit.style.borderRadius='50%';
    el.append(bit);
    bit.animate([{transform:'scale(.3)'},{transform:`translate(${Math.cos(a)*d*1.7}px,${Math.sin(a)*d}px) rotate(${200+i*30}deg)`,opacity:1,offset:.7},{transform:`translate(${Math.cos(a)*d*1.8}px,${Math.sin(a)*d+50}px) rotate(400deg) scale(.4)`,opacity:0}],{duration:750,easing:'cubic-bezier(.1,.7,.3,1)'}).onfinish=()=>bit.remove();
  }
}
