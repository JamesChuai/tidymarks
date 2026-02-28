// Bookmark types
export interface BookmarkNode {
  id: string;
  title: string;
  url?: string;
  parentId?: string;
  index?: number;
  dateAdded?: number;
  children?: BookmarkNode[];
}

// Diagnosis types
export interface DiagnosisScores {
  structure: number;    // 0-30
  naming: number;       // 0-25
  duplication: number;  // 0-20
  classification: number; // 0-25
}

export interface PersonaTag {
  tag: string;
  icon: string;
  description: string;
}

export interface Finding {
  type: 'scatter' | 'duplicate' | 'longName' | 'emptyFolder' | 'meaningless';
  icon: string;
  message: string;
  count: number;
}

export interface FunInsight {
  type: 'oldest' | 'topDomain' | 'distribution' | 'langRatio';
  icon: string;
  label: string;
  value: string;
}

export interface DiagnosisResult {
  totalBookmarks: number;
  totalFolders: number;
  totalDomains: number;
  scores: DiagnosisScores;
  totalScore: number;
  persona: PersonaTag;
  findings: Finding[];
  funInsights: FunInsight[];
  oldestBookmark?: { title: string; dateAdded: number };
  topDomains: Array<{ domain: string; count: number }>;
  categoryDistribution: Array<{ category: string; count: number }>;
  langRatio: { zh: number; en: number; other: number };
  scatterCount: number;
  duplicateCount: number;
  longNameCount: number;
  emptyFolderCount: number;
  meaninglessCount: number;
  problemNameRate: number;
  duplicateRate: number;
  classifiedRate: number;
  timestamp: number;
}

// AI Plan types
export interface TaxonomyFolder {
  id: string;
  name: string;
  icon: string;
  description: string;
  color: string;
  children?: TaxonomyFolder[];
}

export interface Assignment {
  url: string;
  originalTitle: string;
  folderId: string | null;
  newTitle: string | null;
  action: 'move' | 'rename' | 'move+rename' | 'delete';
  reason?: string;
}

export interface OrganizationPlan {
  persona: PersonaTag;
  taxonomy: TaxonomyFolder[];
  assignments: Assignment[];
  originalAssignments: Assignment[]; // for reset
  timestamp: number;
}

// Execution types
export type ExecutionStep = 'backup' | 'createFolders' | 'move' | 'rename' | 'softDelete' | 'cleanup';

export interface ExecutionProgress {
  step: ExecutionStep;
  stepIndex: number;
  totalSteps: number;
  current: number;
  total: number;
  message: string;
  errors: string[];
}

export interface ExecutionStats {
  moved: number;
  renamed: number;
  deleted: number;
  foldersCreated: number;
  errors: string[];
  beforeScore: number;
  afterScore: number;
  timestamp: number;
}

export interface BackupManifest {
  id: string;
  folderId: string;
  timestamp: number;
  bookmarkCount: number;
  snapshot: BookmarkNode[];
}

// Settings types
export interface AIModel {
  id: string;
  name: string;
  provider: string;
  description: string;
}

export interface Settings {
  apiKey: string;
  model: string;
  excludedFolderIds: string[];
  excludedBookmarkIds: string[];
  locale: 'zh' | 'en';
}
