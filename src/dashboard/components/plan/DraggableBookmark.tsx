import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Assignment } from '@/shared/types';
import { InlineEdit } from './InlineEdit';
import { usePlanStore } from '@/stores/planStore';
import { GripVertical, ExternalLink } from '@/shared/icons';

interface Props {
  assignment: Assignment;
}

export function DraggableBookmark({ assignment }: Props) {
  const updateAssignment = usePlanStore((s) => s.updateAssignment);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: assignment.url });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const handleRename = (newTitle: string) => {
    updateAssignment(assignment.url, { newTitle, action: 'move+rename' });
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-2 py-1.5 px-2 rounded-lg bg-surface-50 hover:bg-surface-100 group"
    >
      <button
        {...attributes}
        {...listeners}
        aria-label="拖拽排序"
        className="text-gray-300 hover:text-gray-500 cursor-grab active:cursor-grabbing shrink-0"
      >
        <GripVertical size={16} className="text-gray-400" />
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          {assignment.originalTitle !== (assignment.newTitle || assignment.originalTitle) && (
            <span className="text-xs text-gray-400 line-through truncate max-w-[120px]">
              {assignment.originalTitle}
            </span>
          )}
          <InlineEdit
            value={assignment.newTitle || assignment.originalTitle}
            onSave={handleRename}
            className="text-sm text-gray-700 truncate"
          />
        </div>
      </div>

      <a
        href={assignment.url}
        target="_blank"
        rel="noopener"
        aria-label="在新标签页中打开"
        className="text-xs text-gray-300 hover:text-primary opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
        title={assignment.url}
      >
        <ExternalLink size={14} />
      </a>
    </div>
  );
}
