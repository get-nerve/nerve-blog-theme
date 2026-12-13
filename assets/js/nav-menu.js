/* Hamburger menu: toggle on click, close on outside click or Escape */
(function () {
    document.querySelectorAll('.gh-menu').forEach(function (menu) {
        var button = menu.querySelector('.gh-menu-toggle');
        var panel = menu.querySelector('.gh-menu-panel');

        function setOpen(open) {
            panel.hidden = !open;
            button.setAttribute('aria-expanded', open ? 'true' : 'false');
        }

        button.addEventListener('click', function () {
            setOpen(panel.hidden);
        });

        document.addEventListener('click', function (event) {
            if (!menu.contains(event.target)) setOpen(false);
        });

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && !panel.hidden) {
                setOpen(false);
                button.focus();
            }
        });
    });
})();
