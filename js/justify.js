/* Justificado sin cortar palabras, para los <p> dentro de [data-justify].
   Elige los saltos de línea de todo el párrafo a la vez (no línea por línea) y reparte el sobrante
   entre los espacios y, muy poco, entre las letras. Sin JavaScript el texto queda a la izquierda. */
(function () {
  'use strict';

  var MAX_TRACK = 0.55;   // px que puede abrirse cada letra
  var MIN_TRACK = -0.2;  // px que puede cerrarse cada letra

  var paragraphs = Array.prototype.slice.call(document.querySelectorAll('[data-justify] p'));
  if (!paragraphs.length || !document.fonts) return;
  var originals = paragraphs.map(function (p) { return p.innerHTML; });

  // Una palabra puede tener trozos en etiquetas distintas («<strong>venta</strong>.»)
  function readWords(p) {
    var scale = p.offsetWidth ? p.getBoundingClientRect().width / p.offsetWidth : 1;
    var walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
    var range = document.createRange();
    var words = [], word = null, node, match;

    while ((node = walker.nextNode())) {
      var tokens = /[ \t\r\n]+|[^ \t\r\n]+/g;
      while ((match = tokens.exec(node.data))) {
        var text = match[0];
        if (/^[ \t\r\n]/.test(text)) { word = null; continue; }
        if (!word) words.push(word = { parts: [], width: 0, length: 0 });
        range.setStart(node, match.index);
        range.setEnd(node, match.index + text.length);
        Array.prototype.forEach.call(range.getClientRects(), function (rect) {
          word.width += rect.width / scale;
        });
        word.length += text.length;
        word.parts.push({ text: text, tag: node.parentNode === p ? null : node.parentNode });
      }
    }
    return words;
  }

  function spaceWidth(p) {
    var probe = document.createElement('span');
    probe.style.whiteSpace = 'pre';
    probe.textContent = ' ';
    p.appendChild(probe);
    var width = probe.offsetWidth && probe.getBoundingClientRect().width;
    p.removeChild(probe);
    return width || 4;
  }

  function breakLines(words, width, space) {
    var n = words.length;
    var best = [], choice = [];
    best[n] = 0;

    for (var i = n - 1; i >= 0; i--) {
      best[i] = Infinity;
      var natural = -space, chars = -1;

      for (var j = i; j < n; j++) {
        natural += words[j].width + space;
        chars += words[j].length + 1;
        var gaps = j - i;
        var slack = width - natural;
        if (gaps && slack < MIN_TRACK * chars - gaps * space * 0.15) break;

        var last = j === n - 1;
        var track = Math.max(MIN_TRACK, Math.min(MAX_TRACK, (slack < 0 ? slack : slack / 2) / chars));
        var rest = gaps ? (slack - track * chars) / gaps : 0;
        var cost;

        if (last) {
          track = Math.min(track, 0);
          rest = Math.min(rest, 0);
          // la última línea es libre, pero se evita dejar una palabra suelta
          cost = natural < width * 0.35 ? 5 + 60 * (1 - natural / (width * 0.35)) : 0;
        } else if (!gaps) {
          cost = 1e9;  // una palabra sola a mitad de párrafo: solo si no cabe nada más
        } else {
          cost = 1 + 100 * Math.pow(Math.abs(rest / space), 3) + (track < 0 ? 20 * Math.pow(track / MIN_TRACK, 2) : 6 * Math.pow(track / MAX_TRACK, 2));
        }

        if (cost + best[j + 1] < best[i]) {
          best[i] = cost + best[j + 1];
          choice[i] = { end: j + 1, last: last, track: track, squeeze: Math.min(rest, 0) };
        }
      }
    }

    var lines = [];
    for (var at = 0; at < n; at = choice[at].end) {
      var line = choice[at];
      line.words = words.slice(at, line.end);
      lines.push(line);
    }
    return lines;
  }

  function render(p, lines) {
    p.textContent = '';
    lines.forEach(function (line, index) {
      var row = document.createElement('span');
      row.style.cssText = 'display:block;white-space:nowrap';
      if (!line.last) row.style.textAlignLast = 'justify';
      row.style.letterSpacing = line.track.toFixed(3) + 'px';
      if (line.squeeze) row.style.wordSpacing = line.squeeze.toFixed(3) + 'px';

      var tag = null, wrapper = row;
      line.words.forEach(function (word, w) {
        word.parts.forEach(function (part, q) {
          var gap = q === 0 && w > 0 ? ' ' : '';
          if (part.tag !== tag) {
            if (gap) row.appendChild(document.createTextNode(gap));
            gap = '';
            tag = part.tag;
            wrapper = tag ? row.appendChild(tag.cloneNode(false)) : row;
          }
          wrapper.appendChild(document.createTextNode(gap + part.text));
        });
      });

      if (index) p.appendChild(document.createTextNode(' '));
      p.appendChild(row);
    });
  }

  function justifyAll() {
    paragraphs.forEach(function (p, i) {
      p.innerHTML = originals[i];
      p.style.width = '100%';  // sin esto el párrafo se encoge a su línea más larga
    });
    paragraphs.map(function (p) {
      var width = p.clientWidth;
      if (!width) return null;
      return { p: p, lines: breakLines(readWords(p), width - 0.5, spaceWidth(p)) };
    }).forEach(function (job) {
      if (job) render(job.p, job.lines);
    });
  }

  var viewport = window.innerWidth;
  var timer;
  document.fonts.ready.then(justifyAll);
  window.addEventListener('load', justifyAll);
  window.addEventListener('resize', function () {
    // en celular, mostrar u ocultar la barra del navegador no cambia el ancho
    if (window.innerWidth === viewport) return;
    viewport = window.innerWidth;
    clearTimeout(timer);
    timer = setTimeout(justifyAll, 150);
  });
}());
