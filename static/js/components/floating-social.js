const dock = document.querySelector('.floating-social');
if (dock) {
    const toggle = dock.querySelector('.floating-social__toggle');
    const links = dock.querySelector('.floating-social__links');
    const icons = toggle.innerHTML;
    function setExpanded(expanded) {
        if (!expanded && links.contains(document.activeElement)) toggle.focus({preventScroll:true});
        dock.classList.toggle('is-expanded', expanded);
        toggle.setAttribute('aria-expanded', String(expanded));
        toggle.setAttribute('aria-label', expanded ? 'Close social links' : 'Open social links');
        toggle.innerHTML = expanded ? '<span aria-hidden="true">&times;</span>' : icons;
        links.inert = !expanded;
        links.setAttribute('aria-hidden', String(!expanded));
    }
    toggle.hidden = false;
    dock.classList.add('is-enhanced');
    setExpanded(false);
    toggle.addEventListener('click', () => setExpanded(!dock.classList.contains('is-expanded')));
    dock.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse' && matchMedia('(hover: hover) and (pointer: fine)').matches) setExpanded(true); });
    document.addEventListener('click', event => { if (!dock.contains(event.target)) setExpanded(false); });
    document.addEventListener('keydown', event => { if (event.key === 'Escape' && dock.classList.contains('is-expanded')) { setExpanded(false); toggle.focus({preventScroll:true}); } });
    window.addEventListener('scroll', () => { if (dock.classList.contains('is-expanded')) setExpanded(false); }, {passive:true});
    links.addEventListener('click', event => { if (event.target.closest('a')) setExpanded(false); });
}
