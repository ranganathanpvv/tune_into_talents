import { heroSettings as settings } from './hero-settings.js';

export function initHeroMotion() {
    const hero = document.querySelector('.cinematic-hero');
    if (!hero) return;
    const next = document.getElementById('swara') || document.getElementById('about');
    if (next) hero.querySelectorAll('[data-journey]').forEach(link => { link.href = `#${next.id}`; });
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = true, frame = 0, heroTop = 0;
    hero.style.setProperty('--hero-duration', `${settings.durationSeconds}s`);
    hero.style.setProperty('--hero-travel', `${settings.floatPixels}px`);
    function allowed() { return settings.enabled && !reduced.matches && visible && !document.hidden; }
    function render() {
        frame = 0;
        if (!allowed()) return;
        const distance = Math.max(0, window.scrollY - heroTop);
        hero.style.setProperty('--hero-parallax', `${Math.min(settings.maxParallaxPixels, distance * settings.parallaxFactor)}px`);
    }
    function schedule() { if (allowed() && !frame) frame = requestAnimationFrame(render); }
    function sync() {
        hero.classList.toggle('motion-paused', !allowed());
        if (!allowed()) {
            if (frame) cancelAnimationFrame(frame);
            frame = 0;
            if (reduced.matches || !settings.enabled) hero.style.setProperty('--hero-parallax', '0px');
        } else schedule();
    }
    if ('IntersectionObserver' in window) new IntersectionObserver(entries => { visible = entries[0].isIntersecting; sync(); }).observe(hero);
    window.addEventListener('scroll', schedule, { passive: true });
    document.addEventListener('visibilitychange', sync);
    if (reduced.addEventListener) reduced.addEventListener('change', sync);
    else if (reduced.addListener) reduced.addListener(sync);
    const measure = () => { heroTop = hero.getBoundingClientRect().top + window.scrollY; schedule(); };
    requestAnimationFrame(measure);
    window.addEventListener("resize", measure, {passive:true});
    sync();
}
