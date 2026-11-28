import { motion, useReducedMotion } from 'framer-motion';

interface CornerSquare {
  id: string;
  cornerClass: string;
  size: number;
  color: '#F4F03A' | '#111111' | '#E63228';
  dx: number;
  dy: number;
  duration: number;
  delay: number;
  rotateStep: number;
}

const CORNER_SQUARES: CornerSquare[] = [
  // Top-Left Corner Cluster
  { id: 'tl-1', cornerClass: 'top-3 left-3', size: 20, color: '#F4F03A', dx: 18, dy: 0, duration: 6.4, delay: 0, rotateStep: 90 },
  { id: 'tl-2', cornerClass: 'top-4 left-11', size: 14, color: '#111111', dx: 0, dy: 16, duration: 5.8, delay: 0.3, rotateStep: 0 },
  { id: 'tl-3', cornerClass: 'top-11 left-4', size: 16, color: '#E63228', dx: 14, dy: 10, duration: 7.1, delay: 0.5, rotateStep: 90 },
  { id: 'tl-4', cornerClass: 'top-3 left-20', size: 18, color: '#E63228', dx: -12, dy: 12, duration: 6.9, delay: 0.8, rotateStep: 0 },
  { id: 'tl-5', cornerClass: 'top-20 left-3', size: 14, color: '#F4F03A', dx: 0, dy: -14, duration: 6.2, delay: 0.2, rotateStep: 90 },
  { id: 'tl-6', cornerClass: 'top-14 left-14', size: 12, color: '#111111', dx: 12, dy: 0, duration: 5.5, delay: 1.0, rotateStep: 0 },

  // Top-Right Corner Cluster
  { id: 'tr-1', cornerClass: 'top-3 right-3', size: 20, color: '#E63228', dx: -18, dy: 0, duration: 6.8, delay: 0.1, rotateStep: 90 },
  { id: 'tr-2', cornerClass: 'top-4 right-11', size: 14, color: '#F4F03A', dx: 0, dy: 16, duration: 6.0, delay: 0.4, rotateStep: 0 },
  { id: 'tr-3', cornerClass: 'top-11 right-4', size: 16, color: '#111111', dx: -14, dy: 12, duration: 7.4, delay: 0.6, rotateStep: 90 },
  { id: 'tr-4', cornerClass: 'top-3 right-20', size: 16, color: '#111111', dx: 12, dy: 10, duration: 6.5, delay: 0.9, rotateStep: 0 },
  { id: 'tr-5', cornerClass: 'top-20 right-3', size: 18, color: '#F4F03A', dx: 0, dy: -16, duration: 7.0, delay: 0.3, rotateStep: 90 },
  { id: 'tr-6', cornerClass: 'top-14 right-14', size: 12, color: '#E63228', dx: -10, dy: 0, duration: 5.9, delay: 0.7, rotateStep: 0 },

  // Bottom-Left Corner Cluster
  { id: 'bl-1', cornerClass: 'bottom-3 left-3', size: 20, color: '#111111', dx: 18, dy: 0, duration: 7.2, delay: 0.2, rotateStep: 90 },
  { id: 'bl-2', cornerClass: 'bottom-4 left-11', size: 16, color: '#E63228', dx: 0, dy: -16, duration: 6.1, delay: 0.5, rotateStep: 0 },
  { id: 'bl-3', cornerClass: 'bottom-11 left-4', size: 18, color: '#F4F03A', dx: 14, dy: -10, duration: 6.7, delay: 0.8, rotateStep: 90 },
  { id: 'bl-4', cornerClass: 'bottom-3 left-20', size: 14, color: '#F4F03A', dx: -12, dy: -10, duration: 6.3, delay: 0.1, rotateStep: 0 },
  { id: 'bl-5', cornerClass: 'bottom-20 left-3', size: 14, color: '#E63228', dx: 0, dy: 14, duration: 5.9, delay: 0.9, rotateStep: 90 },
  { id: 'bl-6', cornerClass: 'bottom-14 left-14', size: 12, color: '#111111', dx: 12, dy: 0, duration: 5.6, delay: 0.4, rotateStep: 0 },

  // Bottom-Right Corner Cluster
  { id: 'br-1', cornerClass: 'bottom-3 right-3', size: 20, color: '#F4F03A', dx: -18, dy: 0, duration: 6.6, delay: 0.3, rotateStep: 90 },
  { id: 'br-2', cornerClass: 'bottom-4 right-11', size: 16, color: '#111111', dx: 0, dy: -16, duration: 6.4, delay: 0.6, rotateStep: 0 },
  { id: 'br-3', cornerClass: 'bottom-11 right-4', size: 18, color: '#E63228', dx: -14, dy: -10, duration: 7.3, delay: 0.1, rotateStep: 90 },
  { id: 'br-4', cornerClass: 'bottom-3 right-20', size: 14, color: '#E63228', dx: 12, dy: -12, duration: 6.1, delay: 0.7, rotateStep: 0 },
  { id: 'br-5', cornerClass: 'bottom-20 right-3', size: 14, color: '#111111', dx: 0, dy: 14, duration: 5.8, delay: 0.4, rotateStep: 90 },
  { id: 'br-6', cornerClass: 'bottom-14 right-14', size: 12, color: '#F4F03A', dx: -10, dy: 0, duration: 6.0, delay: 1.0, rotateStep: 0 },
];

export function CornerSquaresBackdrop() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0"
    >
      {CORNER_SQUARES.map((sq) => (
        <motion.div
          key={sq.id}
          initial={
            prefersReducedMotion
              ? { x: 0, y: 0, rotate: 0, scale: 1 }
              : { x: 0, y: 0, rotate: 0, scale: 0.92 }
          }
          animate={
            prefersReducedMotion
              ? { x: 0, y: 0, rotate: 0, scale: 1 }
              : {
                  x: [0, sq.dx, sq.dx * 0.35, 0],
                  y: [0, sq.dy, -sq.dy * 0.45, 0],
                  rotate: [0, sq.rotateStep, sq.rotateStep, 0],
                  scale: [0.92, 1.08, 0.96, 0.92],
                }
          }
          transition={
            prefersReducedMotion
              ? undefined
              : {
                  duration: sq.duration,
                  delay: sq.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }
          }
          style={{
            width: `${sq.size}px`,
            height: `${sq.size}px`,
            backgroundColor: sq.color,
          }}
          className={`absolute ${sq.cornerClass} border-[1.5px] border-[#111111] opacity-85`}
        />
      ))}
    </div>
  );
}
