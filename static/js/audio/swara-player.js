import { swaraSettings } from './swara-settings.js';
import { createAudioEngine } from './audio-engine.js';
import { initSwaraWaves } from '../animations/swara-waves.js';
export function initSwaraPlayer() {
    const section=document.getElementById('swara'); if(!section) return;
    const buttons=[...section.querySelectorAll('[data-swara]')];
    const status=section.querySelector('.swara-status'), display=section.querySelector('.swara-display');
    const liveSettings={...swaraSettings};
    const engine=createAudioEngine(liveSettings), resonate=initSwaraWaves(section);
    const names=['Sa','Ri','Ga','Ma','Pa','Da','Ni','Upper Sa'];
    let request=0;
    buttons.forEach((button,index)=>{
        button.disabled=false;
        button.addEventListener('click',async()=>{
            document.dispatchEvent(new Event('tune:swara-start'));
            const ticket=++request;
            buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
            display.textContent=index===7?'Sa\u0307':names[index];
            resonate(index);
            try { await engine.play(index); if(ticket===request) status.textContent=names[index]+' — feel the resonance'; }
            catch (_) { if(ticket===request) { status.textContent='Audio unavailable. Please tap again.'; button.setAttribute('aria-pressed','false'); } }
        });
    });
    document.addEventListener('tune:shruti-change',event=>{
        if(liveSettings.source==='recorded')return;
        request++;engine.stop();liveSettings.tonicHz=event.detail.tonicHz;
        buttons.forEach(b=>b.setAttribute('aria-pressed','false'));
        display.textContent='Sa';status.textContent='Tap a swara to hear it in your chosen shruti.';
    });
    document.addEventListener('tune:voice-start',()=>{request++;engine.stop();buttons.forEach(b=>b.setAttribute('aria-pressed','false'));status.textContent='Tap a swara to listen.';});
    document.addEventListener('visibilitychange',()=>{if(document.hidden){request++;engine.stop();buttons.forEach(b=>b.setAttribute('aria-pressed','false'));status.textContent='Tap a swara to listen.';}});
    window.addEventListener('pagehide',()=>engine.stop());
}
