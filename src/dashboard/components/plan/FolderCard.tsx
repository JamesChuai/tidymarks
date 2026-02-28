import type { TaxonomyFolder } from '@/shared/types';

interface Props {
  folder: TaxonomyFolder;
  bookmarkCount: number;
}

export function FolderCard({ folder, bookmarkCount }: Props) {
  return (
    <div className="card hover:shadow-glow transition-shadow cursor-pointer" style={{ borderLeft: `4px solid ${folder.color}` }}>
      <div className="flex items-start gap-3">
        <span className="text-2xl">{folder.icon}</span>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-gray-800">{folder.name}</h3>
          <p className="text-xs text-gray-400 mt-1">{folder.description}</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-sm font-medium text-primary">{bookmarkCount} 条书签</span>
            {folder.children && folder.children.length > 0 && (
              <span className="text-xs text-gray-400">
                {folder.children.length} 个子分类
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
