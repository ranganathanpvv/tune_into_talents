import { mentorSettings as settings } from './mentor-settings.js';
export function initMentorGallery() {
    const root = document.querySelector('[data-mentor-gallery]');
    if (!root) return;
    const stage = root.querySelector('[data-mentor-stage]');
    const original = stage.querySelector('img');
    const base = new URL('.', original.src);
    const controls = root.querySelector('[data-mentor-controls]');
    const dots = root.querySelector('[data-mentor-dots]');
    const status = root.querySelector('[data-mentor-status]');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const photos = settings.photos.filter(p => p.enabled);
    if (!photos.length) return;
    let active = 0, frame = 0, visible = true, start = null;
    const cards = [];
    const repeatOnScroll = settings.repeatOnScroll !== false;
    dots.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 3; i++) { const dot = document.createElement("span"); dot.className = i === 1 ? "mentor-dot active" : "mentor-dot"; dots.append(dot); }
    let dotAnimation;
    function render() {
        frame = 0;
        const rect = stage.getBoundingClientRect();
        const motion = settings.enabled && !reduced.matches;
        const spread = motion ? Math.max(.12, Math.min(1, (innerHeight - rect.top) / Math.max(1, rect.height * .8))) : 1;
        cards.forEach((card, i) => {
            const n = cards.length;
            let offset = (i - active + n) % n;
            if (offset > n / 2) offset -= n;
            const side = Math.sign(offset), distance = Math.abs(offset);
            const shown = distance <= 1;
            card.hidden = !shown;
            card.style.zIndex = String(10 - distance);
            card.style.transform = `translateX(${side * rect.width * settings.spread * spread}px) translateY(${distance * 14}px) rotate(${motion ? side * settings.rotation * spread : 0}deg) rotateY(${motion ? -side * settings.perspectiveRotation * spread : 0}deg) scale(${1 - distance * .18})`;
            card.setAttribute('aria-pressed', String(i === active));

        });
    }
    function schedule() { if (visible && !document.hidden && !frame) frame = requestAnimationFrame(render); }
    function select(i) {
        const next = (i + cards.length) % cards.length;
        if (next === active) return;
        const direction = (next - active + cards.length) % cards.length === 1 ? 1 : -1;
        active = next; render();
        status.textContent = `Photograph ${active + 1} of ${cards.length}: ${photos[active].alt}`;
        if (!reduced.matches && dots.animate) {
            dotAnimation?.cancel();
            dotAnimation = dots.animate([{transform:`translateX(${direction * 8}px)`, opacity:.55},{transform:'translateX(0)', opacity:1}], {duration:260,easing:'ease-out'});
        }
    }
    photos.forEach((photo, i) => {
        const card = document.createElement('button');
        card.type = 'button'; card.className = 'mentor-card'; card.setAttribute('aria-label', photo.alt);
        const img = document.createElement('img'); img.alt = photo.alt; img.loading = 'lazy'; img.decoding = 'async';
        img.style.objectPosition = photo.position || 'center';
        img.addEventListener('error', () => { if (img.src !== original.src) img.src = original.src; }, { once: true });
        img.src = new URL(photo.file, base).href; card.append(img);
        card.addEventListener('click', () => select(i)); stage.append(card); cards.push(card);

    });
    status.textContent = `Photograph 1 of ${cards.length}: ${photos[0].alt}`;
    original.hidden = true;
    root.classList.add('mentor-enhanced');
    if (cards.length > 1) {
        controls.hidden = false; root.querySelector('[data-mentor-hint]').hidden = false;
        root.querySelector('[data-mentor-prev]').onclick = () => select(active - 1);
        root.querySelector('[data-mentor-next]').onclick = () => select(active + 1);
        stage.addEventListener('pointerdown', e => { start = { x: e.clientX, y: e.clientY }; });
        stage.addEventListener('pointercancel', () => { start = null; });
        stage.addEventListener('pointerup', e => { if (!start) return; const dx = e.clientX - start.x, dy = e.clientY - start.y; start = null; if (Math.abs(dx) > settings.swipeThreshold && Math.abs(dx) > Math.abs(dy)) { select(active + (dx < 0 ? 1 : -1)); suppressClick = true; setTimeout(() => { suppressClick = false; }, 350); } });
        let suppressClick = false;
        stage.addEventListener('click', e => { if (suppressClick) { e.preventDefault(); e.stopPropagation(); suppressClick = false; } }, true);
    }
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(entries => { visible = entries[0].isIntersecting; if (visible) schedule(); else if (repeatOnScroll && settings.enabled && !reduced.matches) { cards.forEach((card,i) => { if(i !== active) card.style.transform = 'translateX(0) scale(.82)'; }); } }).observe(stage);
        if (settings.enabled && !reduced.matches) {
            const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.intersectionRatio >= .12) { entry.target.classList.add('mentor-revealed'); if (!repeatOnScroll) observer.unobserve(entry.target); } else if (!entry.isIntersecting && repeatOnScroll) { entry.target.classList.remove('mentor-revealed'); } }), { threshold: [0, .12] });
            document.querySelectorAll('#about .credential').forEach(el => { el.classList.add('mentor-reveal'); observer.observe(el); });
        }
    }
    addEventListener('scroll', schedule, { passive: true }); addEventListener('resize', schedule);
    document.addEventListener('visibilitychange', schedule);
    if (reduced.addEventListener) reduced.addEventListener('change', render);
    render();
}
