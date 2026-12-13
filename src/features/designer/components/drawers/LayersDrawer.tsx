'use client';

import React from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  GripVertical,
  Lock,
  Trash2,
  Unlock,
} from 'lucide-react';
import { DesignerElement } from '@/types';

interface LayersDrawerProps {
  elements: DesignerElement[];
  selectedElId: string | null;
  selectedElIds: string[];
  onSelectElement: (id: string | null, additive?: boolean) => void;
  moveLayer: (id: string, dir: 'up' | 'down') => void;
  reorderLayers: (draggedId: string, targetId: string) => void;
  updateElement: (
    id: string,
    patch: Partial<DesignerElement>,
    skipHistory?: boolean
  ) => void;
  deleteElementById: (id: string) => void;
}

export function LayersDrawer({
  elements,
  selectedElId,
  selectedElIds,
  onSelectElement,
  moveLayer,
  reorderLayers,
  updateElement,
  deleteElementById,
}: LayersDrawerProps) {
  const [draggedLayerId, setDraggedLayerId] = React.useState<string | null>(
    null
  );
  const [dropTargetId, setDropTargetId] = React.useState<string | null>(null);
  const [previewOrder, setPreviewOrder] = React.useState<string[] | null>(null);
  const visibleElements = React.useMemo(() => {
    if (!previewOrder) return [...elements].reverse();
    const elementById = new Map(elements.map((element) => [element.id, element]));
    return previewOrder
      .map((id) => elementById.get(id))
      .filter((element): element is DesignerElement => Boolean(element));
  }, [elements, previewOrder]);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Layers ({elements.length})
        </p>
        <span className="text-[10px] text-slate-400">Top = Front</span>
      </div>
      <div className="space-y-1.5">
        {visibleElements.map((el) => {
          const active = selectedElIds.includes(el.id);
          return (
            <div
              key={el.id}
              draggable
              onDragStart={(event) => {
                setDraggedLayerId(el.id);
                setPreviewOrder([...elements].reverse().map((layer) => layer.id));
                event.dataTransfer.effectAllowed = 'move';
                event.dataTransfer.setData('text/plain', el.id);
              }}
              onDragEnter={() => {
                setDropTargetId(el.id);
                if (!draggedLayerId || draggedLayerId === el.id) return;
                setPreviewOrder((current) => {
                  if (!current) return current;
                  const fromIndex = current.indexOf(draggedLayerId);
                  const targetIndex = current.indexOf(el.id);
                  if (fromIndex < 0 || targetIndex < 0) return current;
                  const next = [...current];
                  const [draggedId] = next.splice(fromIndex, 1);
                  next.splice(targetIndex, 0, draggedId);
                  return next;
                });
              }}
              onDragOver={(event) => {
                event.preventDefault();
                if (draggedLayerId) {
                  event.dataTransfer.dropEffect = 'move';
                }
              }}
              onDrop={(event) => {
                event.preventDefault();
                const draggedId =
                  event.dataTransfer.getData('text/plain') || draggedLayerId;
                if (draggedId) reorderLayers(draggedId, el.id);
                setDraggedLayerId(null);
                setDropTargetId(null);
                setPreviewOrder(null);
              }}
              onDragEnd={() => {
                setDraggedLayerId(null);
                setDropTargetId(null);
                setPreviewOrder(null);
              }}
              className={`flex cursor-grab items-center justify-between gap-1 rounded-xl border px-2.5 py-2 text-xs transition active:cursor-grabbing ${
                draggedLayerId === el.id ? 'opacity-50' : ''
              } ${
                dropTargetId === el.id && draggedLayerId !== el.id
                  ? 'border-brand-400 ring-2 ring-brand-100'
                  : ''
              } ${
                active
                  ? 'border-brand-500 bg-brand-50 text-brand-900 shadow-sm'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
              title="Drag to reorder layer"
            >
              <span className="shrink-0 text-slate-400" aria-hidden="true">
                <GripVertical className="h-3.5 w-3.5" />
              </span>
              <button
                type="button"
                onClick={(event) => onSelectElement(el.id, event.shiftKey)}
                className="flex-1 min-w-0 text-left truncate font-medium cursor-pointer"
                aria-label={`Select layer ${el.label}`}
              >
                {el.label}
              </button>
              <div className="flex items-center gap-0.5 shrink-0">
                <button
                  type="button"
                  onClick={() => moveLayer(el.id, 'up')}
                  className="p-1 rounded hover:bg-slate-200/70"
                  title="Bring Forward"
                  aria-label={`Bring ${el.label} forward`}
                >
                  <ArrowUp className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => moveLayer(el.id, 'down')}
                  className="p-1 rounded hover:bg-slate-200/70"
                  title="Send Backward"
                  aria-label={`Send ${el.label} backward`}
                >
                  <ArrowDown className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => updateElement(el.id, { visible: !el.visible })}
                  className="p-1 rounded hover:bg-slate-200/70"
                  aria-label={el.visible ? `Hide ${el.label}` : `Show ${el.label}`}
                >
                  {el.visible ? (
                    <Eye className="h-3 w-3" />
                  ) : (
                    <EyeOff className="h-3 w-3 text-slate-400" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => updateElement(el.id, { locked: !el.locked })}
                  className="p-1 rounded hover:bg-slate-200/70"
                  aria-label={el.locked ? `Unlock ${el.label}` : `Lock ${el.label}`}
                >
                  {el.locked ? (
                    <Lock className="h-3 w-3 text-amber-600" />
                  ) : (
                    <Unlock className="h-3 w-3 text-slate-400" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => deleteElementById(el.id)}
                  className="p-1 rounded hover:bg-red-100 text-red-500"
                  aria-label={`Delete ${el.label}`}
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
