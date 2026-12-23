// Turns a case study's `drill` frontmatter into per-phase states. Phase 0 is steady state; phase n is after step n.
import type { CollectionEntry } from 'astro:content';

export type Drill = NonNullable<CollectionEntry<'work'>['data']['drill']>;
export type NodeState = Drill['nodes'][number]['state'];
export const STATE_WORD: Record<NodeState, string> = { ok: 'healthy', busy: 'working', failed: 'failed', idle: 'standby' };

/** Grid cell size of the board's coordinate system; nodes sit in the middle of their cell. */
export const CELL = 100;
export const centre = (at: readonly number[]) => ({ x: (at[0] - 0.5) * CELL, y: (at[1] - 0.5) * CELL });

export function nodeStates(d: Drill, id: string): NodeState[] {
  let now = d.nodes.find((n) => n.id === id)!.state;
  return [now, ...d.steps.map((s) => (now = s.set[id] ?? now))];
}

/** A link is down if either end has failed, busy if either end is working, and idle if either end is on standby. */
export function edgeStates(d: Drill, [a, b]: readonly string[]): NodeState[] {
  const other = nodeStates(d, b);
  return nodeStates(d, a).map((s, i) => (['failed', 'busy', 'idle'] as const).find((k) => s === k || other[i] === k) ?? 'ok');
}

/** Wire between two nodes: straight along a row or column, otherwise an elbow through the gap between columns. */
export function wire(d: Drill, [a, b]: readonly string[]): string {
  const p = centre(d.nodes.find((n) => n.id === a)!.at);
  const q = centre(d.nodes.find((n) => n.id === b)!.at);
  if (p.x === q.x || p.y === q.y) return `M${p.x} ${p.y}L${q.x} ${q.y}`;
  const mid = (p.x + q.x) / 2;
  return `M${p.x} ${p.y}H${mid}V${q.y}H${q.x}`;
}

export const rows = (d: Drill) => Math.max(...d.nodes.map((n) => n.at[1]));
