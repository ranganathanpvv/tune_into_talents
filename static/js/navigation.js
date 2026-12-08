export function initMobileMenu() {
    const button = document.getElementById('mobile-menu-btn');
    const menu = document.getElementById('mobile-menu');
    if (!button || !menu) return;
    function setOpen(open) {
        menu.classList.toggle('hidden', !open);
        button.setAttribute('aria-expanded', String(open));
    }
    button.addEventListener('click', () => setOpen(menu.classList.contains('hidden')));
    menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !menu.classList.contains('hidden')) { setOpen(false); button.focus(); }
    });
    const desktop = matchMedia('(min-width: 768px)');
    if (desktop.addEventListener) desktop.addEventListener('change', event => { if (event.matches) setOpen(false); });
}
