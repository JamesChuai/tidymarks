import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { TaxonomyFolder, Assignment } from '@/shared/types';
import { DraggableBookmark } from './DraggableBookmark';
import { InlineEdit } from './InlineEdit';
import { usePlanStore } from '@/stores/planStore';
import { useState } from 'react';

interface Props {
  folder: TaxonomyFolder;
  assignments: Assignment[];
}

export function DraggableFolder({ folder, assignments }: Props) {
  const [isExpanded, setIsExpanded] = useState(true);
  const plan = usePlanStore((s) => s.plan);
  const setPlan = usePlanStore((s) => s.setPlan);

  const { isOver, setNodeRef } = useDroppable({
    id: folder.id,
  });

  const handleRenameFolder = (newName: string) => {
    if (!plan) return;
    setPlan({
      ...plan,
      taxonomy: plan.taxonomy.map(t =>
        t.id === folder.id ? { ...t, name: newName } : t
      ),
    });
  };

  return (
    <div
      ref={setNodeRef}
      className={`card transition-all ${isOver ? 'ring-2 ring-primary shadow-glow' : ''}`}
      style={{ borderLeft: `4px solid ${folder.color}` }}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">{folder.icon}</span>
          <InlineEdit
            value={folder.name}
            onSave={handleRenameFolder}
            className="font-bold text-gray-800"
          />
          <span className="text-xs text-gray-400 bg-surface-100 px-2 py-0.5 rounded-full">
            {assignments.length}
          </span>
        </div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-gray-400 hover:text-gray-600 text-sm"
        >
          {isExpanded ? '收起' : '展开'}
        </button>
      </div>

      {folder.description && (
        <p className="text-xs text-gray-400 mb-3">{folder.description}</p>
      )}

      {isExpanded && (
        <SortableContext items={assignments.map(a => a.url)} strategy={verticalListSortingStrategy}>
          <div className="space-y-1">
            {assignments.map((assignment) => (
              <DraggableBookmark key={assignment.url} assignment={assignment} />
            ))}
            {assignments.length === 0 && (
              <p className="text-xs text-gray-300 py-4 text-center">
                拖拽书签到这里
              </p>
            )}
          </div>
        </SortableContext>
      )}
    </div>
  );
}
