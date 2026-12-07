/**
 * Minimal highlighter for the short code samples on marketing pages: escapes HTML, then marks
 * double-quoted strings and // comments. Anything fancier belongs in the docs toolchain.
 */
const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function highlight(code: string): string {
  return code
    .split('\n')
    .map((line) => {
      let out = '';
      let i = 0;
      while (i < line.length) {
        if (line.startsWith('//', i)) {
          out += `<span class="tok-comment">${escape(line.slice(i))}</span>`;
          break;
        }
        if (line[i] === '"') {
          const end = line.indexOf('"', i + 1);
          const stop = end === -1 ? line.length : end + 1;
          out += `<span class="tok-string">${escape(line.slice(i, stop))}</span>`;
          i = stop;
          continue;
        }
        out += escape(line[i]);
        i += 1;
      }
      return out;
    })
    .join('\n');
}
