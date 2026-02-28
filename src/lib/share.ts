import type { DiagnosisResult, ExecutionStats } from '@/shared/types';

/**
 * Generate a share card PNG and trigger download
 */
export async function downloadShareCard(
  type: 'diagnosis' | 'healing',
  data: DiagnosisResult | ExecutionStats,
): Promise<void> {
  const container = document.createElement('div');
  container.style.cssText = 'position:fixed;left:-9999px;top:0;';
  document.body.appendChild(container);

  try {
    if (type === 'diagnosis') {
      renderDiagnosisCard(container, data as DiagnosisResult);
    } else {
      renderHealingCard(container, data as ExecutionStats);
    }

    const html2canvas = (await import('html2canvas')).default;
    const canvas = await html2canvas(container, {
      scale: 2,
      backgroundColor: null,
      width: 400,
      height: 560,
    });

    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tidymarks-${type}-${Date.now()}.png`;
      a.click();
      URL.revokeObjectURL(url);
    }, 'image/png');
  } finally {
    document.body.removeChild(container);
  }
}

function renderDiagnosisCard(container: HTMLElement, result: DiagnosisResult) {
  container.innerHTML = `
    <div style="width:400px;height:560px;background:linear-gradient(135deg,#7C3AED,#3B82F6);border-radius:24px;padding:40px;color:white;font-family:Inter,system-ui,sans-serif;display:flex;flex-direction:column;justify-content:space-between;">
      <div>
        <div style="font-size:14px;opacity:0.8;">My Bookmark Report</div>
        <div style="font-size:24px;font-weight:bold;margin:16px 0 8px;">${result.persona.tag}</div>
        <div style="font-size:14px;opacity:0.8;">${result.persona.description}</div>
      </div>
      <div>
        <div style="display:flex;align-items:baseline;gap:8px;margin-bottom:16px;">
          <span style="font-size:48px;font-weight:bold;">${result.totalScore}</span>
          <span style="font-size:14px;opacity:0.8;">/100</span>
        </div>
        <div style="display:flex;gap:16px;font-size:13px;opacity:0.9;">
          <span>${result.totalBookmarks} bookmarks</span>
          <span>${result.duplicateCount} duplicates</span>
          <span>${result.scatterCount} scattered</span>
        </div>
      </div>
      <div style="text-align:center;">
        <div style="font-size:16px;font-weight:bold;">TidyMarks</div>
      </div>
    </div>
  `;
}

function renderHealingCard(container: HTMLElement, stats: ExecutionStats) {
  container.innerHTML = `
    <div style="width:400px;height:560px;background:linear-gradient(135deg,#10B981,#34D399);border-radius:24px;padding:40px;color:white;font-family:Inter,system-ui,sans-serif;display:flex;flex-direction:column;justify-content:space-between;">
      <div>
        <div style="font-size:14px;opacity:0.8;">Bookmark Healing Report</div>
        <div style="display:flex;align-items:center;gap:12px;margin:24px 0 16px;">
          <div style="text-align:center;">
            <div style="font-size:32px;font-weight:bold;opacity:0.5;">${stats.beforeScore}</div>
            <div style="font-size:12px;opacity:0.6;">Before</div>
          </div>
          <div style="font-size:20px;opacity:0.6;">&rarr;</div>
          <div style="text-align:center;">
            <div style="font-size:48px;font-weight:bold;">${stats.afterScore}</div>
            <div style="font-size:12px;opacity:0.8;">After</div>
          </div>
        </div>
      </div>
      <div>
        <div style="font-size:14px;line-height:2;">
          Moved ${stats.moved} bookmarks<br>
          Renamed ${stats.renamed} bookmarks<br>
          Cleaned ${stats.deleted} items<br>
          Created ${stats.foldersCreated} folders
        </div>
      </div>
      <div style="text-align:center;">
        <div style="font-size:16px;font-weight:bold;">TidyMarks</div>
      </div>
    </div>
  `;
}
