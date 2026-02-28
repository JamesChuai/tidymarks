import type { DiagnosisResult, OrganizationPlan, TaxonomyFolder, Assignment, PersonaTag } from '@/shared/types';
import { buildTaxonomyPrompt, buildAssignmentPrompt } from './prompts';
import { collectAllBookmarks, getTree, extractDomain } from './bookmarks';
import { BATCH_SIZE, MAX_RETRIES } from '@/shared/constants';

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

interface GeneratePlanOptions {
  apiKey: string;
  model: string;
  diagnosis: DiagnosisResult;
  onProgress: (pipeline: string, batch: number, total: number) => void;
}

export async function callOpenRouter(
  apiKey: string,
  model: string,
  messages: Array<{ role: string; content: string }>,
): Promise<string> {
  const response = await fetch(OPENROUTER_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'chrome-extension://tidymarks',
      'X-Title': 'TidyMarks',
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.3,
      max_tokens: 4096,
    }),
  });

  if (!response.ok) {
    if (response.status === 401) throw new Error('API Key 无效，请检查你的 OpenRouter Key');
    if (response.status === 429) throw new Error('请求太频繁，请稍后再试');
    throw new Error(`API 请求失败 (${response.status})`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || '';
}

function parseJSON<T>(text: string): T {
  // Strip markdown code fences if present
  let cleaned = text.trim();
  cleaned = cleaned.replace(/^```(?:json)?\s*\n?/i, '');
  cleaned = cleaned.replace(/\n?```\s*$/i, '');
  cleaned = cleaned.trim();
  return JSON.parse(cleaned);
}

async function callWithRetry<T>(
  fn: () => Promise<string>,
  parser: (text: string) => T,
  retries: number = MAX_RETRIES,
): Promise<T> {
  let lastError: Error | null = null;
  for (let i = 0; i <= retries; i++) {
    try {
      const text = await fn();
      return parser(text);
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      if (err instanceof Error && (err.message.includes('401') || err.message.includes('Key'))) {
        throw err; // Don't retry auth errors
      }
    }
  }
  throw lastError || new Error('Unknown error');
}

export async function generateTaxonomy(
  apiKey: string,
  model: string,
  diagnosis: DiagnosisResult,
): Promise<{ persona: PersonaTag; taxonomy: TaxonomyFolder[] }> {
  const tree = await getTree();
  const allBookmarks = collectAllBookmarks(tree[0]);

  // Build bookmark summary
  const domainCounts = new Map<string, number>();
  const sampleTitles: string[] = [];

  for (const bm of allBookmarks) {
    if (!bm.url) continue;
    const domain = extractDomain(bm.url);
    domainCounts.set(domain, (domainCounts.get(domain) || 0) + 1);
    if (sampleTitles.length < 30) {
      sampleTitles.push(bm.title?.substring(0, 60) || bm.url.substring(0, 60));
    }
  }

  const topDomains = [...domainCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([d, c]) => `${d}(${c})`)
    .join(', ');

  const summary = `${diagnosis.totalBookmarks} 条书签。主要域名：${topDomains}`;

  const prompt = buildTaxonomyPrompt(summary, sampleTitles, 'zh-CN');
  const messages = [{ role: 'user', content: prompt }];

  return callWithRetry(
    () => callOpenRouter(apiKey, model, messages),
    (text) => parseJSON<{ persona: PersonaTag; taxonomy: TaxonomyFolder[] }>(text),
  );
}

export async function assignBookmarkBatch(
  apiKey: string,
  model: string,
  taxonomy: TaxonomyFolder[],
  bookmarks: Array<{ title: string; url: string }>,
): Promise<Assignment[]> {
  const prompt = buildAssignmentPrompt(taxonomy, bookmarks);
  const messages = [{ role: 'user', content: prompt }];

  const raw = await callWithRetry(
    () => callOpenRouter(apiKey, model, messages),
    (text) => parseJSON<Array<{ url: string; folder_id: string | null; newTitle: string | null; action: string; reason?: string }>>(text),
  );

  return raw.map((item) => ({
    url: item.url,
    originalTitle: bookmarks.find(b => b.url === item.url)?.title || '',
    folderId: item.folder_id,
    newTitle: item.newTitle,
    action: (item.action as Assignment['action']) || 'move',
    reason: item.reason,
  }));
}

export async function generateFullPlan(options: GeneratePlanOptions): Promise<OrganizationPlan> {
  const { apiKey, model, diagnosis, onProgress } = options;

  // Phase 1: Generate taxonomy
  onProgress('taxonomy', 0, 0);
  const { persona, taxonomy } = await generateTaxonomy(apiKey, model, diagnosis);

  // Phase 2: Assign bookmarks in batches
  const tree = await getTree();
  const allBookmarks = collectAllBookmarks(tree[0])
    .filter(bm => bm.url)
    .map(bm => ({ title: bm.title || '', url: bm.url! }));

  const totalBatches = Math.ceil(allBookmarks.length / BATCH_SIZE);
  const allAssignments: Assignment[] = [];

  for (let i = 0; i < totalBatches; i++) {
    onProgress('assigning', i + 1, totalBatches);
    const batch = allBookmarks.slice(i * BATCH_SIZE, (i + 1) * BATCH_SIZE);
    const assignments = await assignBookmarkBatch(apiKey, model, taxonomy, batch);
    allAssignments.push(...assignments);
  }

  const plan: OrganizationPlan = {
    persona,
    taxonomy,
    assignments: allAssignments,
    originalAssignments: JSON.parse(JSON.stringify(allAssignments)),
    timestamp: Date.now(),
  };

  return plan;
}

export async function validateApiKey(apiKey: string): Promise<boolean> {
  try {
    await callOpenRouter(apiKey, 'openai/gpt-4o-mini', [
      { role: 'user', content: 'Say "ok"' },
    ]);
    return true;
  } catch {
    return false;
  }
}
