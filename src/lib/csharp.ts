// Build-time C# highlighter for the static code panels on Home (no client code). Returns escaped HTML with
// <span class="tk-*"> tokens: k keyword, t type, s string, c comment, n number, f method, p punctuation.
const KEYWORDS = new Set(['using', 'public', 'private', 'protected', 'internal', 'static', 'class', 'void', 'int', 'bool', 'decimal', 'string', 'var', 'new', 'return', 'if', 'else', 'null', 'true', 'false', 'this', 'base', 'override', 'async', 'await', 'readonly', 'namespace', 'get', 'set']);
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const TOKEN = /(\/\/.*$)|("(?:[^"\\]|\\.)*")|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|(\s+)|([\s\S])/g;

export function highlightCs(code: string): string {
  let out = '';
  let prevWord = '';
  let prevSig = '';
  for (const m of code.matchAll(TOKEN)) {
    const [text, comment, str, num, word, space] = m;
    if (comment) out += `<span class="tk-c">${esc(text)}</span>`;
    else if (str) { out += `<span class="tk-s">${esc(text)}</span>`; prevSig = '"'; }
    else if (num) { out += `<span class="tk-n">${text}</span>`; prevSig = '0'; }
    else if (word) {
      const rest = code.slice((m.index ?? 0) + text.length);
      const call = /^\s*\(/.test(rest);
      const afterDot = prevSig === '.';
      let cls = '';
      if (KEYWORDS.has(word) && !afterDot) cls = 'tk-k';
      else if (call && !(prevWord === 'new' && !afterDot)) cls = 'tk-f';
      else if (/^[A-Z]/.test(word) && !afterDot) cls = 'tk-t';
      else if (prevWord === 'new' || prevWord === 'class') cls = 'tk-t';
      out += cls ? `<span class="${cls}">${text}</span>` : text;
      prevWord = word; prevSig = 'w';
    } else if (space) out += text;
    else { out += /[{}()\[\];,.<>=!?:+\-*\/&|]/.test(text) ? `<span class="tk-p">${esc(text)}</span>` : esc(text); prevSig = text; }
  }
  return out;
}
