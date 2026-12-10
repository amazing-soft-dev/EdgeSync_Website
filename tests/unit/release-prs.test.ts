import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const openPr = readFileSync('.github/workflows/open-pull-request.yml', 'utf8');
const mergeDev = readFileSync('.github/workflows/merge-into-dev.yml', 'utf8');

describe('release pull requests', () => {
  it('opens dev into main and does not open main into dev', () => {
    expect(openPr).toContain('upsert dev main "release: dev → main"');
    expect(openPr).not.toContain('upsert main dev');
    expect(openPr).not.toContain('back-merge main into dev');
  });

  it('auto-merges feature branches into dev and does not auto-merge main into dev', () => {
    expect(mergeDev).toContain('feat/*:dev');
    expect(mergeDev).toContain('fix/*:dev');
    expect(mergeDev).toContain('docs/*:dev');
    expect(mergeDev).toContain('ci/*:dev');
    expect(mergeDev).toContain('build/*:dev');
    expect(mergeDev).not.toContain('main:dev');
  });
});
