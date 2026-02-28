import type { AIModel, PersonaTag } from './types';

export const SCORE_WEIGHTS = {
  structure: 30,
  naming: 25,
  duplication: 20,
  classification: 25,
} as const;

export const SCORE_LABELS = [
  { min: 90, max: 100, label: '井然有序', labelEn: 'Pristine', icon: 'sparkles' },
  { min: 70, max: 89, label: '还不错', labelEn: 'Looking good', icon: 'check-circle' },
  { min: 50, max: 69, label: '需要整理', labelEn: 'Needs tidying', icon: 'alert-triangle' },
  { min: 30, max: 49, label: '有点乱', labelEn: 'Getting messy', icon: 'alert-triangle' },
  { min: 0, max: 29, label: '急需治疗', labelEn: 'Needs help ASAP', icon: 'alert-triangle' },
] as const;

export const PERSONA_TAGS: PersonaTag[] = [
  { tag: 'AI 探索者', icon: 'bot', description: 'AI 世界的每条路，你都走过' },
  { tag: '内容创作者', icon: 'pen-tool', description: '抖音、小红书、微信公众号，都是你的舞台' },
  { tag: '代码住民', icon: 'code', description: 'GitHub 是你的第二个家' },
  { tag: '知识囤积者', icon: 'library', description: '下载的资源可以开一座图书馆' },
  { tag: '设计收藏家', icon: 'palette', description: '每一次点击都在存灵感' },
  { tag: '数字游民', icon: 'globe', description: '互联网的每个角落都有你的足迹' },
  { tag: '百变收藏家', icon: 'diamond', description: '兴趣广泛，什么都收藏' },
];

export const CATEGORY_KEYWORDS: Record<string, string[]> = {
  ai: ['openai', 'anthropic', 'gemini', 'kimi', 'chatgpt', 'claude', 'ai', 'llm', 'gpt', 'moonshot', 'coze', 'midjourney', 'stable-diffusion', 'openrouter', 'siliconflow'],
  dev: ['github', 'stackoverflow', 'npm', 'dev.to', 'gitlab', 'bitbucket', 'codepen', 'leetcode', 'developer', 'api', 'docs', 'cursor', 'vscode'],
  design: ['figma', 'dribbble', 'behance', 'canva', 'unsplash', 'pexels', 'adobe', 'sketch', 'favicon', 'logo', 'font', 'icon', 'color'],
  content: ['douyin', 'bilibili', 'youtube', 'weixin', 'xiaohongshu', 'zhihu', 'mp.weixin', 'editor', 'markdown', 'wechat'],
  resource: ['z-lib', 'zlib', 'torrent', 'download', 'ebook', 'pirate', 'crack', 'ypojie', 'ahhhhfs'],
  tool: ['vpn', 'proxy', 'shadowsocks', 'translate', 'converter', 'compress', 'pdf', 'ocr'],
};

export const PERSONA_THRESHOLDS: Record<string, { category: string; threshold: number }> = {
  'AI 探索者': { category: 'ai', threshold: 0.30 },
  '内容创作者': { category: 'content', threshold: 0.25 },
  '代码住民': { category: 'dev', threshold: 0.25 },
  '知识囤积者': { category: 'resource', threshold: 0.20 },
  '设计收藏家': { category: 'design', threshold: 0.20 },
  '数字游民': { category: 'tool', threshold: 0.15 },
};

export const AI_MODELS: AIModel[] = [
  { id: 'openai/gpt-4o-mini', name: 'GPT-4o-mini', provider: 'OpenAI', description: '快速且实惠（推荐）' },
  { id: 'anthropic/claude-3-haiku', name: 'Claude 3 Haiku', provider: 'Anthropic', description: '高质量，速度快' },
  { id: 'google/gemini-flash-1.5', name: 'Gemini Flash', provider: 'Google', description: '免费额度多' },
];

export const EXECUTION_MESSAGES: Record<string, string> = {
  backup: '正在备份书签……',
  createFolders: '正在创建文件夹……',
  move: '正在移动书签……',
  rename: '正在重命名……',
  softDelete: '正在清理……',
  cleanup: '最后收尾……',
};

export const BACKUP_FOLDER_PREFIX = '__TidyMarks_Backup_';
export const TRASH_FOLDER_NAME = '__TidyMarks_Trash';
export const OTHER_BOOKMARKS_ID = '2';
export const BOOKMARK_BAR_ID = '1';

export const BATCH_SIZE = 50;
export const MAX_RETRIES = 2;
