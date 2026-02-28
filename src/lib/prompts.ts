import type { TaxonomyFolder } from '@/shared/types';

export function buildTaxonomyPrompt(
  bookmarkSummary: string,
  sampleTitles: string[],
  locale: string,
): string {
  return `你是一位书签整理专家。根据以下书签集合摘要，设计一套个性化的文件夹结构。

要求：
1. 分析域名和标题，识别 5-12 个自然的主题聚类
2. 含 15+ 条书签的聚类需创建子文件夹
3. 每个文件夹需要：名称、一句话理由、图标建议
4. 根据整体分布分配一个收藏家人格标签
5. 使用 ${locale} 语言回复
6. 返回符合以下 schema 的合法 JSON（不要包含 markdown 代码围栏）

摘要：
${bookmarkSummary}

示例标题（提供上下文）：
${sampleTitles.map(t => `- ${t}`).join('\n')}

JSON Schema：
{
  "persona": {"tag": string, "emoji": string, "description": string},
  "taxonomy": [{"id": string, "name": string, "icon": string, "description": string, "color": string, "children": [{"id": string, "name": string, "description": string}]}]
}`;
}

export function buildAssignmentPrompt(
  taxonomy: TaxonomyFolder[],
  bookmarks: Array<{ title: string; url: string }>,
): string {
  const taxonomyJson = JSON.stringify(taxonomy, null, 2);
  const bookmarkList = JSON.stringify(
    bookmarks.map(b => ({ title: b.title.substring(0, 60), url: b.url })),
    null,
    2,
  );

  return `根据此文件夹分类体系，将每条书签分配到最合适的文件夹，并建议简洁的新标题。

分类体系：
${taxonomyJson}

规则：
1. 每条书签分配到且仅分配到一个文件夹（使用文件夹 "id"）
2. 建议新标题：简洁（最好 <20 字符），去除 SEO 垃圾，保留核心标识
3. 如果书签疑似失效/垃圾/无意义，标记 action 为 "delete" 并附原因
4. 返回合法 JSON 数组（不要包含 markdown 代码围栏）

书签：
${bookmarkList}

JSON Schema：
[{"url": string, "folder_id": string|null, "newTitle": string|null, "action": "move"|"rename"|"move+rename"|"delete", "reason"?: string}]`;
}
