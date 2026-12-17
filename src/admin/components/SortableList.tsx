import { useState, type KeyboardEvent, type ReactNode } from 'react';
import { Reorder, useDragControls } from 'framer-motion';
import { Icon } from './ui';

/** Vertical list reordered by dragging the handle (or arrow keys on it). */
export function SortableList<T extends { id: string }>({
  items,
  onReorder,
  renderItem,
  disabled,
}: {
  items: T[];
  onReorder: (ids: string[]) => void;
  renderItem: (item: T) => ReactNode;
  disabled?: boolean;
}) {
  const [local, setLocal] = useState(items);
  const [source, setSource] = useState(items);
  if (source !== items) {
    // New data from the parent: drop any local drag order.
    setSource(items);
    setLocal(items);
  }

  const commit = (list: T[]) => {
    const ids = list.map((i) => i.id);
    if (ids.join() !== items.map((i) => i.id).join()) onReorder(ids);
  };
  const moveBy = (id: string, delta: number) => {
    const list = [...local];
    const from = list.findIndex((i) => i.id === id);
    const to = from + delta;
    if (to < 0 || to >= list.length) return;
    list.splice(to, 0, list.splice(from, 1)[0]);
    setLocal(list);
    commit(list);
  };

  return (
    <Reorder.Group axis="y" values={local} onReorder={setLocal} className="space-y-2">
      {local.map((item) => (
        <SortableRow key={item.id} item={item} onDrop={() => commit(local)} onMove={moveBy} disabled={disabled}>
          {renderItem(item)}
        </SortableRow>
      ))}
    </Reorder.Group>
  );
}

function SortableRow<T extends { id: string }>({
  item,
  children,
  onDrop,
  onMove,
  disabled,
}: {
  item: T;
  children: ReactNode;
  onDrop: () => void;
  onMove: (id: string, delta: number) => void;
  disabled?: boolean;
}) {
  const controls = useDragControls();
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      onMove(item.id, -1);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      onMove(item.id, 1);
    }
  };
  return (
    <Reorder.Item
      value={item}
      dragListener={false}
      dragControls={controls}
      onDragEnd={onDrop}
      className="relative flex items-center gap-2 rounded-2xl border border-outline-variant/20 bg-surface-container-low/80 p-2 pr-3 transition-shadow hover:border-outline-variant/40"
      whileDrag={{ scale: 1.01, boxShadow: '0 20px 40px rgba(0,0,0,0.2)', zIndex: 10 }}
    >
      {!disabled && (
        <button
          type="button"
          aria-label="Drag to reorder (or use arrow keys)"
          title="Drag to reorder"
          onPointerDown={(e) => controls.start(e)}
          onKeyDown={onKey}
          className="flex h-10 w-7 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg text-on-surface-variant/60 hover:bg-primary/10 hover:text-primary active:cursor-grabbing"
        >
          <Icon name="drag_indicator" />
        </button>
      )}
      <div className="min-w-0 flex-1">{children}</div>
    </Reorder.Item>
  );
}
