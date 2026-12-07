/**
 * The partition-and-converge diagram (spec E, core asset 2) in three stages:
 * 0 link down and both nodes keep writing, 1 link back and changes sync,
 * 2 a concurrent edit is resolved by policy or queued for review.
 * It comes in a wide layout (nodes side by side) and a tall one for phones (nodes stacked),
 * so its labels stay readable at every width. The slide caption carries the meaning for
 * assistive tech; the drawing itself is decorative.
 */
export type Stage = 0 | 1 | 2;

interface Box {
  x: number;
  y: number;
  w: number;
}

interface Layout {
  viewBox: string;
  nodeA: Box;
  nodeB: Box;
  /** Link end points. */
  link: [number, number, number, number];
  /** Where the "link down" / "syncing" label sits. */
  linkLabel: [number, number];
  conflict: Box;
  review: Box;
  axis: 'x' | 'y';
}

const NODE_H = 150;

const WIDE: Layout = {
  viewBox: '0 0 640 400',
  nodeA: { x: 20, y: 120, w: 220 },
  nodeB: { x: 400, y: 120, w: 220 },
  link: [240, 195, 400, 195],
  linkLabel: [320, 178],
  conflict: { x: 175, y: 10, w: 290 },
  review: { x: 175, y: 312, w: 290 },
  axis: 'x',
};

const TALL: Layout = {
  viewBox: '0 0 340 560',
  nodeA: { x: 10, y: 96, w: 320 },
  nodeB: { x: 10, y: 326, w: 320 },
  link: [170, 246, 170, 326],
  linkLabel: [186, 290],
  conflict: { x: 10, y: 0, w: 320 },
  review: { x: 10, y: 490, w: 320 },
  axis: 'y',
};

const LINE = 'stroke-paper-50/35';
const TEXT = 'font-mono fill-current text-[13px]';

function Node({ box, label, stage }: { box: Box; label: string; stage: Stage }) {
  const { x, y, w } = box;
  const pending = stage === 0;
  return (
    <g>
      <rect x={x} y={y} width={w} height={NODE_H} className={`fill-ink-850 ${LINE}`} />
      <text x={x + 16} y={y + 26} className={`${TEXT} opacity-80`}>
        {label}
      </text>
      <text x={x + w - 16} y={y + 26} textAnchor="end" className={`${TEXT} opacity-50`}>
        local store
      </text>
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={x + 16}
          y={y + 40 + i * 20}
          width={w - 32}
          height={12}
          className={
            pending && i > 0
              ? 'stroke-accent fill-accent/15'
              : 'fill-paper-50/25 stroke-transparent'
          }
        />
      ))}
      <text
        x={x + 16}
        y={y + NODE_H - 14}
        className={`${TEXT} ${pending ? 'fill-accent' : 'opacity-60'}`}
      >
        {pending ? '3 pending in outbox' : 'outbox empty'}
      </text>
    </g>
  );
}

function Diagram({
  layout,
  stage,
  className,
}: {
  layout: Layout;
  stage: Stage;
  className: string;
}) {
  const [x1, y1, x2, y2] = layout.link;
  const [lx, ly] = layout.linkLabel;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const wide = layout.axis === 'x';
  const anchor = wide ? 'middle' : 'start';
  // Packets are drawn at the origin of their axis and moved along the link by CSS keyframes.
  const packet = { width: 8, height: 8, x: wide ? 0 : x1 - 4, y: wide ? y1 - 4 : 0 };
  return (
    <svg
      viewBox={layout.viewBox}
      className={`text-paper-50 h-auto w-full ${className}`}
      aria-hidden="true"
    >
      <Node box={layout.nodeA} label="Node A" stage={stage} />
      <Node box={layout.nodeB} label="Node B" stage={stage} />

      {stage !== 0 ? (
        <g>
          <line x1={x1} y1={y1} x2={x2} y2={y2} className="stroke-paper-50/60" />
          <rect {...packet} className={`fill-accent hero-packet-${layout.axis}-forward`} />
          <rect {...packet} className={`fill-paper-50 hero-packet-${layout.axis}-back`} />
          <text x={lx} y={ly} textAnchor={anchor} className={`${TEXT} opacity-75`}>
            {stage === 1 ? 'syncing · priority first' : 'in sync'}
          </text>
        </g>
      ) : (
        <g>
          {wide ? (
            <>
              <line x1={x1} y1={y1} x2={mx - 16} y2={y2} strokeDasharray="4 5" className={LINE} />
              <line x1={mx + 16} y1={y1} x2={x2} y2={y2} strokeDasharray="4 5" className={LINE} />
            </>
          ) : (
            <>
              <line x1={x1} y1={y1} x2={x2} y2={my - 16} strokeDasharray="4 5" className={LINE} />
              <line x1={x1} y1={my + 16} x2={x2} y2={y2} strokeDasharray="4 5" className={LINE} />
            </>
          )}
          <path
            d={`M${mx - 7} ${my - 9}l14 18m0-18-14 18`}
            className="stroke-accent"
            strokeWidth={2}
          />
          <text x={lx} y={ly} textAnchor={anchor} className={`${TEXT} fill-accent`}>
            link down
          </text>
        </g>
      )}

      {stage === 2 && (
        <g>
          <rect
            x={layout.conflict.x}
            y={layout.conflict.y}
            width={layout.conflict.w}
            height={82}
            className={`fill-ink-900 ${LINE}`}
          />
          <text
            x={layout.conflict.x + 16}
            y={layout.conflict.y + 24}
            className={`${TEXT} opacity-70`}
          >
            concurrent edit · part 4471
          </text>
          <text
            x={layout.conflict.x + 16}
            y={layout.conflict.y + 46}
            className={`${TEXT} opacity-90`}
          >
            qty: A 12 · B 11
          </text>
          <text
            x={layout.conflict.x + 16}
            y={layout.conflict.y + 68}
            className={`${TEXT} fill-accent`}
          >
            policy: domain rule → resolved
          </text>
          <rect
            x={layout.review.x}
            y={layout.review.y}
            width={layout.review.w}
            height={64}
            className="fill-ink-900 stroke-accent"
          />
          <text x={layout.review.x + 16} y={layout.review.y + 26} className={`${TEXT} fill-accent`}>
            review queue · 1 item
          </text>
          <text x={layout.review.x + 16} y={layout.review.y + 48} className={`${TEXT} opacity-70`}>
            waiting for a human decision
          </text>
        </g>
      )}
    </svg>
  );
}

export default function PartitionDiagram({ stage }: { stage: Stage }) {
  return (
    <>
      <Diagram layout={TALL} stage={stage} className="mx-auto max-w-[22rem] md:hidden" />
      <Diagram layout={WIDE} stage={stage} className="hidden md:block" />
    </>
  );
}
