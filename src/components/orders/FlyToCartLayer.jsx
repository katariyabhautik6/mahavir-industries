import React, { useEffect, useRef } from 'react';
import { useApp } from '../../hooks/useApp';

function FlyingBubble({ item }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof el.animate !== 'function') return;

    const dx = item.endX - item.startX;
    const dy = item.endY - item.startY;
    const midX = dx * 0.45;
    const midY = Math.min(0, dy * 0.35) - 90;

    el.animate(
      [
        {
          transform: 'translate(-50%, -50%) translate3d(0px, 0px, 0) scale(0.95)',
          opacity: 1,
        },
        {
          transform: `translate(-50%, -50%) translate3d(${midX}px, ${midY}px, 0) scale(1.32)`,
          opacity: 1,
          offset: 0.42,
        },
        {
          transform: `translate(-50%, -50%) translate3d(${dx * 0.88}px, ${dy * 0.88}px, 0) scale(0.75)`,
          opacity: 0.9,
          offset: 0.85,
        },
        {
          transform: `translate(-50%, -50%) translate3d(${dx}px, ${dy}px, 0) scale(0.35)`,
          opacity: 0.15,
        },
      ],
      {
        duration: 850,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      }
    );
  }, [item]);

  return (
    <div
      ref={ref}
      style={{ left: `${item.startX}px`, top: `${item.startY}px` }}
      className="fixed flex items-center gap-1.5 p-1.5 rounded-2xl bg-white dark:bg-slate-900 border-2 border-emerald-500 ring-4 ring-emerald-400/35 shadow-2xl will-change-transform"
    >
      {item.image ? (
        <img
          src={item.image}
          alt={item.name}
          className="w-14 h-14 rounded-xl object-contain bg-white"
        />
      ) : null}
      <span className="px-2.5 py-1 rounded-xl bg-emerald-600 text-white text-sm font-extrabold tabular-nums shadow-sm">
        +{item.qty}
      </span>
    </div>
  );
}

export default function FlyToCartLayer() {
  const { flyItems } = useApp();

  if (!flyItems || flyItems.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-50 overflow-hidden"
    >
      {flyItems.map((item) => (
        <FlyingBubble key={item.id} item={item} />
      ))}
    </div>
  );
}
