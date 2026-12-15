/* Inline footnotes: write ^[note text] anywhere in a post (normal editor, any card) and this turns
   each one into a numbered footnote, the same markup Ghost's Markdown cards produce
   (markdown-it-footnote), numbered across the whole post with one list at the end.

   - The note can contain formatting and links, and brackets as long as they're balanced.
   - A note must start and end in the same paragraph (or list item, heading, etc.).
   - Text inside code and pre blocks is left alone.
   - Runs in the browser only: email newsletters and RSS show the raw ^[...] text.
   Styles: section 26 of screen.css. Runs before the TOC scripts (concat order and default.hbs). */
(function () {
    var content = document.querySelector('.gh-content');
    if (!content) return;

    var SKIP = 'code, pre, script, style, .gh-sidebar, .footnote-ref, .footnotes';
    var BLOCK = 'p, li, h1, h2, h3, h4, h5, h6, blockquote, figcaption, td, th, dd, dt';

    function walker(root) {
        return document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
            acceptNode: function (node) {
                if (node.nodeType === Node.TEXT_NODE) return NodeFilter.FILTER_ACCEPT;
                return node.matches(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP;
            }
        });
    }

    // Find the "]" closing a note whose text starts at (node, offset), staying inside `block`.
    function findClose(node, offset, block) {
        var depth = 1;
        var scan = walker(block);
        scan.currentNode = node;
        for (var current = node; current; current = scan.nextNode(), offset = 0) {
            var text = current.data;
            for (var i = offset; i < text.length; i++) {
                if (text[i] === '[') depth++;
                else if (text[i] === ']' && --depth === 0) return { node: current, offset: i };
            }
        }
        return null;
    }

    function removeEmptyAncestors(node, block) {
        var element = node.parentElement;
        while (element && element !== block && element.textContent === '' &&
            !element.querySelector('img, br, svg, video, iframe')) {
            var parent = element.parentElement;
            element.remove();
            element = parent;
        }
    }

    var notes = [];
    var walk = walker(content);
    var node;

    while ((node = walk.nextNode())) {
        var start = node.data.indexOf('^[');
        if (start === -1) continue;

        var block = node.parentElement.closest(BLOCK) || content;
        var close = findClose(node, start + 2, block);
        if (!close) {
            // Unclosed ^[ : leave it as text and look further along this node
            var rest = node.splitText(start + 2);
            walk.currentNode = rest.previousSibling;
            continue;
        }

        var n = notes.length + 1;

        // Remove the closing "]", lift out the note's contents, then remove the opening "^["
        close.node.deleteData(close.offset, 1);
        var range = document.createRange();
        range.setStart(node, start + 2);
        range.setEnd(close.node, close.offset);
        notes.push(range.extractContents());
        node.deleteData(start, 2);

        // <sup class="footnote-ref"><a href="#fn1" id="fnref1">[1]</a></sup>
        var sup = document.createElement('sup');
        sup.className = 'footnote-ref';
        var ref = document.createElement('a');
        ref.href = '#fn' + n;
        ref.id = 'fnref' + n;
        ref.textContent = '[' + n + ']';
        sup.appendChild(ref);

        var after = node.splitText(start);
        after.parentNode.insertBefore(sup, after);
        // A note that ended inside formatting (e.g. "^[... <b>word]</b>") leaves an empty <b> behind.
        // Done after inserting the marker, so an element holding the marker is never removed.
        removeEmptyAncestors(close.node, block);
        walk.currentNode = sup; // carry on after the marker (its subtree is skipped)
    }

    if (!notes.length) return;

    // <hr class="footnotes-sep"><section class="footnotes"><ol class="footnotes-list">
    //   <li id="fn1" class="footnote-item"><p>… <a href="#fnref1" class="footnote-backref">↩︎</a></p></li>
    var hr = document.createElement('hr');
    hr.className = 'footnotes-sep';
    var section = document.createElement('section');
    section.className = 'footnotes';
    var list = document.createElement('ol');
    list.className = 'footnotes-list';

    notes.forEach(function (fragment, index) {
        var n = index + 1;
        var item = document.createElement('li');
        item.id = 'fn' + n;
        item.className = 'footnote-item';
        var paragraph = document.createElement('p');
        paragraph.appendChild(fragment);
        var back = document.createElement('a');
        back.href = '#fnref' + n;
        back.className = 'footnote-backref';
        back.textContent = '↩︎';
        paragraph.appendChild(document.createTextNode(' '));
        paragraph.appendChild(back);
        item.appendChild(paragraph);
        list.appendChild(item);
    });

    section.appendChild(list);
    content.appendChild(hr);
    content.appendChild(section);
})();
