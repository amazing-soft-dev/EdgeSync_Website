import { describe, expect, it } from 'vitest';
import { highlight } from '../../src/lib/highlight';

describe('code sample highlighter', () => {
  it('marks strings and comments', () => {
    expect(highlight('f("a") // note')).toBe(
      'f(<span class="tok-string">"a"</span>) <span class="tok-comment">// note</span>',
    );
  });

  it('escapes HTML so a sample can never inject markup', () => {
    expect(highlight('a < b && "<img>"')).toBe(
      'a &lt; b &amp;&amp; <span class="tok-string">"&lt;img&gt;"</span>',
    );
  });

  it('does not treat // inside a string as a comment', () => {
    expect(highlight('get("http://x")')).toBe('get(<span class="tok-string">"http://x"</span>)');
  });

  it('keeps line breaks and survives an unclosed string', () => {
    expect(highlight('a\n"b')).toBe('a\n<span class="tok-string">"b</span>');
  });
});
