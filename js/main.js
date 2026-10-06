const siteHeader = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const siteNavigation = document.querySelector('#site-navigation');
const desktopMenu = window.matchMedia('(min-width: 48rem)');

function setMenuOpen(isOpen) {
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Lukk meny' : 'Åpne meny');
    siteHeader.classList.toggle('menu-open', isOpen);
    siteNavigation.inert = !desktopMenu.matches && !isOpen;
}

menuToggle.addEventListener('click', () => {
    setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
});

siteHeader.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;

    setMenuOpen(false);
    document.getElementById(link.hash.slice(1))?.focus({ preventScroll: true });
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuToggle.focus();
    }
});

document.addEventListener('click', (event) => {
    if (!siteHeader.contains(event.target) && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
    }
});

desktopMenu.addEventListener('change', () => setMenuOpen(false));

setMenuOpen(false);
siteHeader.classList.add('navigation-ready');
menuToggle.hidden = false;
