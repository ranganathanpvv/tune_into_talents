import { ambientSettings as settings } from './ambient-settings.js';
import { swaraSettings } from './swara-settings.js';
export function initAmbientShruti(){
 const header=document.querySelector('.navbar-sticky'), row=header?.querySelector('.flex.items-center.justify-between');
 if(!settings.enabled||!row)return;
 const button=document.createElement('button');button.type='button';button.className='ambient-toggle';button.setAttribute('aria-label','Ambient shruti');button.innerHTML='<i class="fa-solid fa-volume-xmark" aria-hidden="true"></i><span class="ambient-label">Shruti</span>';row.insertBefore(button,row.lastElementChild);
 const panel=document.querySelector('.shruti-explore'),listen=panel?.querySelector('.shruti-listen'),feedback=panel?.querySelector('.shruti-feedback'),voice=document.querySelector('#mentor-voice audio');
 const audio=new Audio();audio.loop=true;audio.preload='none';audio.volume=0;let wanted=false,blocked=false,revision=0,fade,failed=false;
 let choice=settings.choices.find(c=>Math.abs(c.hz-(settings.tonicHz??swaraSettings.tonicHz))<.01)||settings.choices[0];const choices=[];
 function update(){button.setAttribute('aria-pressed',String(wanted));button.dataset.paused=String(blocked&&wanted);button.querySelector('i').className='fa-solid '+(wanted&&!blocked?'fa-volume-low':'fa-volume-xmark');if(listen){listen.textContent=wanted?'Mute':'Listen';listen.setAttribute('aria-pressed',String(wanted));}if(feedback)feedback.textContent=failed?'Audio unavailable. Tap Listen to retry.':blocked&&wanted?'Paused for recording':wanted?'Drone on · play a swara':'Tap Listen, then play a swara';for(const [b,c] of choices)b.setAttribute('aria-pressed',String(c===choice));}
 function ramp(target,seconds,done){clearInterval(fade);const start=audio.volume,at=performance.now();fade=setInterval(()=>{const p=Math.min(1,(performance.now()-at)/(Math.max(.05,seconds)*1000));audio.volume=start+(target-start)*p;if(p===1){clearInterval(fade);done?.();}},35);}
 function stop(immediate=false){revision++;clearInterval(fade);if(immediate){audio.pause();audio.volume=0;}else ramp(0,settings.fadeOut,()=>audio.pause());}
 async function start(){if(!wanted||blocked||document.hidden)return;const ticket=++revision;clearInterval(fade);try{const url=new URL('../../audio/tanpura/'+choice.file,import.meta.url).href;if(audio.src!==url){audio.pause();audio.src=url;audio.volume=0;}await audio.play();if(ticket!==revision)return;failed=false;ramp(Math.min(.25,Math.max(0,settings.volume)),settings.fadeIn);update();}catch(e){if(ticket===revision){wanted=false;failed=true;stop(true);update();}}}
 function toggle(){wanted=!wanted;failed=false;blocked=Boolean(voice&&!voice.paused&&!voice.ended);if(wanted)start();else stop();update();}
 button.addEventListener('click',toggle);listen?.addEventListener('click',toggle);
 if(panel&&swaraSettings.source!=='recorded'){for(const c of settings.choices){const b=document.createElement('button');b.type='button';b.textContent=c.label;b.setAttribute('aria-label','Set shruti to '+c.label);panel.querySelector('.shruti-choices').append(b);choices.push([b,c]);b.addEventListener('click',()=>{if(c===choice)return;stop(true);choice=c;document.dispatchEvent(new CustomEvent('tune:shruti-change',{detail:{tonicHz:c.hz}}));update();start();});}panel.hidden=false;document.dispatchEvent(new CustomEvent('tune:shruti-change',{detail:{tonicHz:choice.hz}}));}else{button.hidden=true;return;}
 document.addEventListener('tune:voice-start',()=>{blocked=true;stop(true);update();});
 if(voice)for(const event of ['pause','ended','error'])voice.addEventListener(event,()=>{blocked=false;update();start();});
 function reset(){wanted=false;blocked=false;stop(true);update();}document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});window.addEventListener('pagehide',reset);update();
}
