const celebrateButton = document.querySelector('.celebrate-button');
const fireworksLayer = document.querySelector('.fireworks-layer');
const celebrationMessage = document.querySelector('.celebration-message');
const fireworkColors = ['#d99716', '#e84d81', '#357954', '#8855cf', '#218faf', '#ed7038'];
let celebrationTimers = [];

// Set up the celebration first so a problem elsewhere cannot disable the button.
celebrateButton.addEventListener('click', startCelebration);

function t(key) {
    return window.siteI18n ? window.siteI18n.t(key) : '';
}

const siteHeader = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const siteNavigation = document.querySelector('#site-navigation');
const monogramButton = document.querySelector('.site-name');
const discoStage = document.querySelector('.disco-stage');
const desktopMenu = window.matchMedia('(min-width: 48rem)');
let discoTimer;

monogramButton.addEventListener('click', () => {
    clearTimeout(discoTimer);
    const buttonBounds = monogramButton.getBoundingClientRect();
    const discoX = Math.max(42, Math.min(window.innerWidth - 42, buttonBounds.left + buttonBounds.width / 2));
    discoStage.style.left = `${discoX}px`;
    discoStage.hidden = false;
    discoStage.classList.remove('is-active');
    void discoStage.offsetWidth;
    discoStage.classList.add('is-active');
    monogramButton.classList.add('is-disco');
    monogramButton.setAttribute('aria-label', t('monogram.extendDisco'));
    discoTimer = setTimeout(() => {
        discoStage.classList.remove('is-active');
        discoStage.hidden = true;
        monogramButton.classList.remove('is-disco');
        monogramButton.setAttribute('aria-label', t('monogram.showDisco'));
    }, 7000);
});

function setMenuOpen(isOpen) {
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', t(isOpen ? 'menu.close' : 'menu.open'));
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

if (desktopMenu.addEventListener) {
    desktopMenu.addEventListener('change', () => setMenuOpen(false));
} else {
    desktopMenu.addListener(() => setMenuOpen(false));
}

setMenuOpen(false);
siteHeader.classList.add('navigation-ready');
menuToggle.hidden = false;

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

document.addEventListener('site:languagechange', () => {
    setMenuOpen(menuToggle.getAttribute('aria-expanded') === 'true');
    monogramButton.setAttribute('aria-label', t(monogramButton.classList.contains('is-disco') ? 'monogram.extendDisco' : 'monogram.showDisco'));
    if (celebrationMessage.textContent) celebrationMessage.textContent = t('celebration.message');
});

function clearCelebration() {
    celebrationTimers.forEach(clearTimeout);
    celebrationTimers = [];
    fireworksLayer.textContent = '';
    celebrationMessage.textContent = '';
}

function burstFirework(x, y, radius) {
    const color = fireworkColors[Math.floor(Math.random() * fireworkColors.length)];
    const ring = document.createElement('span');
    ring.className = 'firework-ring';
    ring.style.left = `${x}px`;
    ring.style.top = `${y}px`;
    ring.style.color = color;
    ring.style.setProperty('--radius', `${radius}px`);
    fireworksLayer.append(ring);

    for (let i = 0; i < 72; i += 1) {
        const angle = (Math.PI * 2 * i) / 72;
        const distance = radius * (0.4 + Math.random() * 0.6);
        const dx = Math.cos(angle) * distance;
        const dy = Math.sin(angle) * distance;
        const spark = document.createElement('span');
        spark.className = 'firework-spark';
        spark.style.left = `${x}px`;
        spark.style.top = `${y}px`;
        spark.style.color = i % 4 === 0 ? '#d99716' : color;
        spark.style.setProperty('--dx', `${dx}px`);
        spark.style.setProperty('--dy', `${dy}px`);
        spark.style.setProperty('--fall', `${dy + 100}px`);
        spark.style.setProperty('--angle', `${angle}rad`);
        spark.style.setProperty('--duration', `${1500 + Math.random() * 600}ms`);
        fireworksLayer.append(spark);
    }
}

function showerConfetti() {
    for (let i = 0; i < 150; i += 1) {
        const confetti = document.createElement('span');
        confetti.className = 'confetti-piece';
        confetti.style.left = `${Math.random() * 100}%`;
        confetti.style.backgroundColor = fireworkColors[i % fireworkColors.length];
        confetti.style.borderRadius = i % 3 === 0 ? '50%' : '1px';
        confetti.style.setProperty('--drift', `${(Math.random() - 0.5) * 240}px`);
        confetti.style.setProperty('--drop', `${window.innerHeight + 80}px`);
        confetti.style.setProperty('--spin', `${(Math.random() - 0.5) * 1440}deg`);
        confetti.style.setProperty('--delay', `${Math.random() * 1600}ms`);
        confetti.style.setProperty('--duration', `${2600 + Math.random() * 1400}ms`);
        fireworksLayer.append(confetti);
    }
}

fireworksLayer.addEventListener('animationend', (event) => {
    if (event.target !== fireworksLayer) event.target.remove();
});

function startCelebration() {
    // Restart the show so repeated clicks never accumulate particles or timers.
    clearCelebration();
    celebrationMessage.textContent = t('celebration.message');

    // This button explicitly starts the animation, even when ambient motion is reduced.
    // CSS animations also work without the Web Animations API.
    const buttonBounds = celebrateButton.getBoundingClientRect();
    const radius = Math.min(window.innerWidth * 0.4, 260);
    burstFirework(buttonBounds.left + buttonBounds.width / 2, buttonBounds.top, radius);
    showerConfetti();

    const bursts = [
        { x: 0.22, y: 0.32, delay: 180 },
        { x: 0.78, y: 0.28, delay: 450 },
        { x: 0.5, y: 0.2, delay: 850 },
        { x: 0.3, y: 0.45, delay: 1300 },
        { x: 0.72, y: 0.42, delay: 1750 },
        { x: 0.5, y: 0.3, delay: 2300 },
    ];
    bursts.forEach(({ x, y, delay }) => {
        celebrationTimers.push(setTimeout(() => {
            burstFirework(window.innerWidth * x, window.innerHeight * y, radius);
        }, delay));
    });

    celebrationTimers.push(setTimeout(clearCelebration, 6000));
}

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') clearCelebration();
});

document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearCelebration();
});
if (reducedMotion.addEventListener) {
    reducedMotion.addEventListener('change', clearCelebration);
} else {
    reducedMotion.addListener(clearCelebration);
}
