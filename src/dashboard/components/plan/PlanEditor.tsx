import { useState } from 'react';
import { DndContext, DragOverlay, closestCenter, type DragEndEvent, type DragStartEvent } from '@dnd-kit/core';
import { usePlanStore } from '@/stores/planStore';
import { DraggableFolder } from './DraggableFolder';
import { EditToolbar } from './EditToolbar';
import { useNavigate } from 'react-router-dom';

interface Props {
  onBack: () => void;
}

export function PlanEditor({ onBack }: Props) {
  const navigate = useNavigate();
  const plan = usePlanStore((s) => s.plan);
  const updateAssignment = usePlanStore((s) => s.updateAssignment);
  const resetToOriginal = usePlanStore((s) => s.resetToOriginal);
  const [activeId, setActiveId] = useState<string | null>(null);

  if (!plan) return null;

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const bookmarkUrl = active.id as string;
    const targetFolderId = over.id as string;

    // Find the assignment and update its folder
    const assignment = plan.assignments.find(a => a.url === bookmarkUrl);
    if (assignment && assignment.folderId !== targetFolderId) {
      updateAssignment(bookmarkUrl, { folderId: targetFolderId, action: 'move+rename' });
    }
  };

  const activeAssignment = activeId ? plan.assignments.find(a => a.url === activeId) : null;

  return (
    <div className="py-8 px-4">
      <EditToolbar onReset={resetToOriginal} onExecute={() => navigate('/execute')} onBack={onBack} />

      <DndContext
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="space-y-6">
          {plan.taxonomy.map((folder) => {
            const folderAssignments = plan.assignments.filter(
              a => a.folderId === folder.id && a.action !== 'delete'
            );
            return (
              <DraggableFolder
                key={folder.id}
                folder={folder}
                assignments={folderAssignments}
              />
            );
          })}
        </div>

        <DragOverlay>
          {activeAssignment && (
            <div className="bg-white shadow-card rounded-lg px-3 py-2 text-sm text-gray-700 max-w-xs">
              {activeAssignment.newTitle || activeAssignment.originalTitle}
            </div>
          )}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
