/* Mobile table of contents (partials/mobile-toc.hbs). The tab shows the heading you're currently in,
   using the same headings and "current" rule as the desktop TOC: the last heading scrolled past the
   top of the screen, or the first heading before you reach any. */
(function () {
    var toc = document.querySelector('.gh-mobile-toc');
    var content = document.querySelector('.gh-content');
    if (!toc || !content) return;

    // Same selector as tocbot's headingSelector in default.hbs
    var headings = Array.prototype.filter.call(content.querySelectorAll('h1, h2, h3, h4'), function (heading) {
        return heading.textContent.trim() !== '';
    });
    if (!headings.length) return;

    var tab = toc.querySelector('.gh-mobile-toc-tab');
    var label = toc.querySelector('.gh-mobile-toc-current');
    var panel = toc.querySelector('.gh-mobile-toc-panel');
    var list = toc.querySelector('.gh-mobile-toc-list');
    var activeIndex = -1;

    function setOpen(open) {
        panel.hidden = !open;
        tab.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open && activeIndex >= 0) {
            // Bring the current heading into view inside the panel
            var link = links[activeIndex];
            panel.scrollTop = link.offsetTop - (panel.clientHeight - link.offsetHeight) / 2;
        }
    }

    var links = headings.map(function (heading, index) {
        if (!heading.id) heading.id = 'toc-heading-' + index;
        var item = document.createElement('li');
        var link = document.createElement('a');
        link.href = '#' + heading.id;
        link.textContent = heading.textContent.trim();
        link.className = 'gh-mobile-toc-link is-' + heading.tagName.toLowerCase();
        link.addEventListener('click', function () {
            setOpen(false);
        });
        item.appendChild(link);
        list.appendChild(item);
        return link;
    });

    // A heading counts as "passed" once its top is above this line (just below the sticky tab)
    var THRESHOLD = 80;

    function update() {
        var index = 0;
        for (var i = 0; i < headings.length; i++) {
            if (headings[i].getBoundingClientRect().top > THRESHOLD) break;
            index = i;
        }
        if (index === activeIndex) return;
        if (activeIndex >= 0) {
            links[activeIndex].classList.remove('is-active');
            links[activeIndex].removeAttribute('aria-current');
        }
        links[index].classList.add('is-active');
        links[index].setAttribute('aria-current', 'location');
        label.textContent = links[index].textContent;
        activeIndex = index;
    }

    var ticking = false;
    function onScroll() {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(function () {
            ticking = false;
            update();
        });
    }

    tab.addEventListener('click', function () {
        setOpen(panel.hidden);
    });

    document.addEventListener('click', function (event) {
        if (!toc.contains(event.target)) setOpen(false);
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && !panel.hidden) {
            setOpen(false);
            tab.focus();
        }
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    update();
    toc.hidden = false;
})();
