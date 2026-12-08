import { waveSettings as settings } from './swara-wave-settings.js';
export function initSwaraWaves(section) {
    const canvas = section.querySelector('canvas');
    const ctx = canvas?.getContext('2d');
    if (!ctx || !settings.enabled) return () => {};
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = !('IntersectionObserver' in window), frame = 0, pitch = 0, pulse = 0, last = 0, elapsed = 0;
    function allowed() { return visible && !document.hidden && !reduced.matches; }
    function draw(time) {
        frame = 0;
        if (!visible || document.hidden) return;
        const w = canvas.clientWidth, h = canvas.clientHeight;
        if (!w || !h) return;
        const compact = w <= 600;
        if (compact && last && time-last < 32 && allowed()) { frame=requestAnimationFrame(draw); return; }
        const layers = compact ? Math.min(settings.layers, 16) : settings.layers;
        const step = compact ? 7 : 5;
        const d = Math.min(devicePixelRatio || 1, settings.maxPixelRatio);
        if (canvas.width !== Math.round(w*d) || canvas.height !== Math.round(h*d)) { canvas.width = Math.round(w*d); canvas.height = Math.round(h*d); }
        ctx.setTransform(d,0,0,d,0,0); ctx.clearRect(0,0,w,h);
        const dt = last ? Math.min(50,time-last) : 0; last = time;
        if (!reduced.matches) elapsed += dt;
        pulse *= Math.exp(-dt/450);
        const t = elapsed * .001 * settings.speed;
        for (let j=0;j<5;j++) {
            ctx.beginPath(); const r=34+j*18+pulse*16;
            ctx.ellipse(w/2,h*.51,r,r*.66,-.2,0,Math.PI*2);
            ctx.strokeStyle='rgba(185,154,87,.19)'; ctx.lineWidth=.8; ctx.stroke();
        }
        for(let k=0;k<layers;k++) {
            ctx.beginPath();
            for(let x=0;x<=w+step;x+=step) {
                const u=x/w, depth=k-layers/2;
                const y=h*.53+depth*3.5+Math.sin(u*(7+pitch*.35)+t+k*.10)*(24+pulse*24)*settings.intensity+Math.cos(u*12-t*.7+k*.12)*12;
                if(x===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
            }
            ctx.strokeStyle=k%5===0?'rgba(45,119,121,.28)':'rgba(185,154,87,.26)'; ctx.lineWidth=k%5===0?1.5:.8; ctx.stroke();
        }
        if(allowed()) frame=requestAnimationFrame(draw);
    }
    function sync(){ if(frame) cancelAnimationFrame(frame); frame=0; last=0; if(visible&&!document.hidden) draw(performance.now()); }
    if('IntersectionObserver' in window) new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(section);
    if('ResizeObserver' in window) new ResizeObserver(sync).observe(section); else window.addEventListener('resize',sync);
    document.addEventListener('visibilitychange',sync);
    if(reduced.addEventListener) reduced.addEventListener('change',sync); else reduced.addListener(sync);
    sync();
    return index=>{pitch=index;pulse=1.6;if(!frame) sync();};
}
