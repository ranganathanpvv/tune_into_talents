export const harmonySettings = Object.freeze({ sideMotion: true });
export function initVisualHarmony() {
    const nav = document.querySelector('.navbar-sticky');
    let frame = 0;
    const update = () => { frame = 0; const scrolled = window.scrollY > 12; nav?.classList.toggle('harmony-scrolled', scrolled); };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', schedule, {passive:true});
    schedule();
    if (!harmonySettings.sideMotion) return;
    for (const side of ['left','right']) {
        const edge = document.createElement('div');
        edge.className = `harmony-edge harmony-edge-${side}`;
        edge.setAttribute('aria-hidden','true');
        edge.innerHTML = `<svg viewBox="0 0 100 800" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">${Array.from({length:5},(_,i)=>`<path d="M${i*9-25} 0 C${i*9+100} 150 ${i*9-50} 280 ${i*9+15} 400 S${i*9-35} 650 ${i*9+35} 800" fill="none" stroke="${side==='left'?'#b99a57':'#2d7779'}" stroke-width=".8"/>`).join('')}</svg>`;
        document.body.prepend(edge);
    }
    const sync = () => document.querySelectorAll('.harmony-edge svg').forEach(svg => svg.style.animationPlayState = document.hidden ? 'paused' : 'running');
    document.addEventListener('visibilitychange', sync);
    sync();
}
