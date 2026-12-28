// Presentation only. The copy control reads the original text from code.textContent.
const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '\r': '&#13;' };
const escape = text => text.replace(/[&<>"'\r]/g, ch => entities[ch]);
const span = (kind, text) => '<span class="bib-' + kind + '">' + escape(text) + '</span>';

export function highlightBibtex(raw) {
  let html = '', part = '', end = '', depth = 0, quoted = false, start = 0;
  function emit(i, token, kind) {
    const text = raw.slice(start, i);
    const body = text.trim();
    if (part && body) {
      const offset = text.indexOf(body);
      html += escape(text.slice(0, offset)) + span(part, body) + escape(text.slice(offset + body.length));
    } else {
      html += escape(text);
    }
    html += span(kind, token);
    start = i + token.length;
  }

  // Skip escaped characters. Only top-level commas introduce another field.
  for (const match of raw.matchAll(/\\[\s\S]|@[a-zA-Z][\w.-]*|[{}(),="#]/g)) {
    const token = match[0];
    if (!end && token.startsWith('@')) {
      emit(match.index, token, 'type');
    } else if (!end && (token === '{' || token === '(')) {
      emit(match.index, token, 'punct');
      end = token === '{' ? '}' : ')';
      part = 'key';
    } else if (end && (token === '{' || (token === '}' && depth))) {
      emit(match.index, token, 'punct');
      depth += token === '{' ? 1 : -1;
    } else if (end && !depth && token === '"') {
      emit(match.index, token, 'punct');
      quoted = !quoted;
    } else if (end && !depth && !quoted) {
      if (token === end) {
        emit(match.index, token, 'punct');
        end = part = '';
      } else if (token === ',' || token === '=' || token === '#') {
        emit(match.index, token, 'punct');
        part = token === ',' ? 'field' : 'value';
      }
    }
  }
  return html + escape(raw.slice(start));
}
