/* Dark mode toggle. The initial theme is applied by an inline script in default.hbs. */
(function () {
    var root = document.documentElement;

    document.querySelectorAll('.gh-dark-toggle').forEach(function (button) {
        button.addEventListener('click', function () {
            var next = root.classList.contains('dark') ? 'light' : 'dark';
            root.classList.remove('dark', 'light');
            root.classList.add(next);
            try { localStorage.setItem('theme', next); } catch (e) {}
        });
    });
})();
