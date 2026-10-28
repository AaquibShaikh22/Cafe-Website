// Bean & Bloom: shared animations (loaded in <head> on every page)
document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- 1. Scroll reveal ---------- */
    if (!reduceMotion && 'IntersectionObserver' in window) {
        document.querySelectorAll('.about .pic').forEach(el => el.dataset.reveal = 'left');
        document.querySelectorAll('.about > div:not(.pic)').forEach(el => el.dataset.reveal = 'right');

        const selectors = [
            '.about .pic', '.about > div:not(.pic)',
            '.menu-group h2', '.menu-group .sub', '.menu-item', '.menu-cta',
            '.contact-info h2', '.contact-info > p', '.contact-info .info-card',
            '.form-card'
        ].join(',');

        const io = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                el.classList.add('show');
                io.unobserve(el);
                // after the entrance, switch back to fast hover transitions
                setTimeout(() => {
                    el.classList.add('done');
                    el.style.transitionDelay = '';
                }, 1300);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        document.querySelectorAll(selectors).forEach(el => {
            // stagger siblings (cards in a grid come in one after another)
            const index = Array.prototype.indexOf.call(el.parentElement.children, el);
            el.style.transitionDelay = Math.min(index, 8) * 0.08 + 's';
            el.classList.add('reveal');
            io.observe(el);
        });
    }

    /* ---------- 2. Scroll progress bar, hero parallax, back-to-top ---------- */
    const bar = document.createElement('div');
    bar.className = 'progress';
    document.body.appendChild(bar);

    const topBtn = document.createElement('button');
    topBtn.className = 'to-top';
    topBtn.type = 'button';
    topBtn.setAttribute('aria-label', 'Back to top');
    topBtn.textContent = '↑';
    topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    document.body.appendChild(topBtn);

    const header = document.querySelector('header');
    let ticking = false;

    function onScroll() {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
        topBtn.classList.toggle('show', y > 500);
        if (header && !reduceMotion && y < header.offsetHeight) {
            header.style.setProperty('--py', (y * 0.3) + 'px');
        }
        ticking = false;
    }

    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(onScroll);
            ticking = true;
        }
    }, { passive: true });
    onScroll();

    /* ---------- 3. Menu page: filter tabs ---------- */
    const groups = document.querySelectorAll('.menu-group');
    if (groups.length) {
        const tabs = document.createElement('div');
        tabs.className = 'menu-tabs';
        const names = ['All'];
        groups.forEach(g => names.push(g.querySelector('h2').textContent.trim()));

        names.forEach((name, i) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.textContent = name;
            if (i === 0) b.classList.add('active');
            b.addEventListener('click', () => {
                tabs.querySelectorAll('button').forEach(x => x.classList.remove('active'));
                b.classList.add('active');
                groups.forEach(g => {
                    const match = name === 'All' || g.querySelector('h2').textContent.trim() === name;
                    g.style.display = match ? '' : 'none';
                    g.classList.remove('filter-in');
                    if (match) {
                        void g.offsetWidth; // restart the animation
                        g.classList.add('filter-in');
                    }
                });
            });
            tabs.appendChild(b);
        });
        groups[0].parentElement.insertBefore(tabs, groups[0]);
    }

    /* ---------- 4. Fade out when leaving the page ---------- */
    document.addEventListener('click', (e) => {
        const a = e.target.closest('a');
        if (!a || reduceMotion) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        if (a.target || a.hasAttribute('download')) return;
        if (a.protocol !== location.protocol || a.host !== location.host) return;
        if (a.pathname === location.pathname) return; // same page / #anchor

        e.preventDefault();
        document.body.classList.add('leaving');
        setTimeout(() => { window.location.href = a.href; }, 300);
    });

    // when coming back with the browser's Back button, un-fade the page
    window.addEventListener('pageshow', (e) => {
        if (e.persisted) document.body.classList.remove('leaving');
    });
});
