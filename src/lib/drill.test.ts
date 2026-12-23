import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { edgeStates, nodeStates, wire, type Drill } from './drill';

const dir = 'src/content/work';
const drills = readdirSync(dir).flatMap((f) => {
  const d = parse(readFileSync(`${dir}/${f}`, 'utf8').split('---')[1]).drill;
  // The schema's default, which only the collection loader applies.
  return d ? [[f, { ...d, nodes: d.nodes.map((n: object) => ({ state: 'ok', ...n })) } as Drill] as const] : [];
});

describe('failure drills', () => {
  it('exist', () => expect(drills.length).toBeGreaterThan(0));

  it.each(drills)('%s breaks something first and ends with a working system', (_, d) => {
    const states = d.nodes.map((n) => nodeStates(d, n.id));
    expect(states.some((s) => s[0] === 'failed')).toBe(false);
    expect(states.some((s) => s[1] === 'failed')).toBe(true);
    // A lost region stays lost; recovery means the service runs elsewhere and nothing is left half done.
    expect(states.filter((s) => s.at(-1) === 'ok').length).toBeGreaterThan(states.filter((s) => s.at(-1) === 'failed').length);
    expect(states.some((s) => s.at(-1) === 'busy')).toBe(false);
    expect(d.steps[0].trap, 'the failure itself has no wrong answer').toBeUndefined();
  });

  it.each(drills)('%s gives every system its own place on the board', (_, d) => {
    expect(new Set(d.nodes.map((n) => n.at.join())).size).toBe(d.nodes.length);
  });

  it('a link takes the worse state of its two ends', () => {
    const d = { nodes: [{ id: 'a', at: [1, 1], state: 'ok' }, { id: 'b', at: [2, 2], state: 'idle' }], steps: [{ set: { a: 'failed' } }, { set: { a: 'ok', b: 'ok' } }] } as unknown as Drill;
    expect(edgeStates(d, ['a', 'b'])).toEqual(['idle', 'failed', 'ok']);
    expect(wire(d, ['a', 'b'])).toBe('M50 50H100V150H150');
  });
});
