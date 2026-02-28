import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useDiagnosisStore } from '@/stores/diagnosisStore';
import { useExecutionStore } from '@/stores/executionStore';
import { getTree, collectAllBookmarks } from '@/lib/bookmarks';
import { COPY } from '@/shared/copy';
import { BookOpen, Lock, LayoutList, ExternalLink, Package, Pencil, Trash2, FolderPlus, Search, ArrowRight, Icon } from '@/shared/icons';

function getScoreColor(score: number) {
  if (score >= 75) return 'from-emerald-400 to-green-600';
  if (score >= 50) return 'from-amber-400 to-orange-500';
  return 'from-orange-400 to-red-500';
}

function getScoreLabel(score: number) {
  if (score >= 75) return COPY.diagnosis.score.lookingGood;
  return COPY.diagnosis.score.needsSpa;
}

// ─── State A: New User ───────────────────────────
function NewUserState({ bookmarkCount }: { bookmarkCount: number | null }) {
  const navigate = useNavigate();

  return (
    <div className="text-center">
      {bookmarkCount !== null && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-1.5 bg-primary-50 px-4 py-1.5 rounded-full mb-5"
        >
          <span className="text-sm text-primary font-medium">
            <BookOpen size={16} className="inline -mt-0.5" /> 你有 <strong>{bookmarkCount.toLocaleString()}</strong> 条书签
          </span>
        </motion.div>
      )}

      <h1 className="text-2xl font-extrabold text-gray-900 mb-1.5">它们还好吗？</h1>
      <p className="text-sm text-gray-400 mb-6">3 秒免费体检，看看你的书签健康状况</p>

      {/* Blurred dashboard teaser */}
      <div className="relative bg-white rounded-2xl p-5 mb-5 shadow-soft">
        <div className="filter blur-[6px] opacity-50 pointer-events-none">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-400 to-red-500 mx-auto mb-3 flex items-center justify-center">
            <span className="text-3xl font-black text-white">??</span>
          </div>
          <div className="flex gap-2 justify-center">
            {[1, 2, 3].map((i) => (
              <div key={i} className="w-[90px] h-12 bg-surface-100 rounded-xl" />
            ))}
          </div>
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-11 h-11 bg-white rounded-full shadow-card flex items-center justify-center">
            <Lock size={24} />
          </div>
        </div>
      </div>

      <button
        onClick={() => navigate('/diagnosis')}
        className="w-full btn-primary text-[15px] shadow-glow"
      >
        {COPY.diagnosis.welcome.button}
      </button>
      <p className="text-[11px] text-gray-300 mt-2">无需登录 · 无需 API Key · 完全免费</p>
    </div>
  );
}

// ─── State B: Diagnosed ──────────────────────────
function DiagnosedState() {
  const navigate = useNavigate();
  const result = useDiagnosisStore((s) => s.result)!;

  const topFindings = result.findings.slice(0, 3);
  const estimatedAfter = Math.min(100, result.totalScore + 40 + Math.round(Math.random() * 5));

  return (
    <div>
      {/* Hero score card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-gradient-to-br from-primary to-indigo-600 rounded-[20px] p-6 text-white text-center mb-4 shadow-[0_8px_32px_rgba(124,58,237,0.3)]"
      >
        <div className="inline-flex items-center gap-1 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-xl text-[11px] font-semibold mb-3">
          <Icon name={result.persona.icon} size={14} /> {result.persona.tag}
        </div>
        <div className="text-[64px] font-black leading-none mb-1 drop-shadow-md">
          {result.totalScore}
        </div>
        <div className="text-[13px] opacity-80 mb-4">
          书签健康评分 · {getScoreLabel(result.totalScore)}
        </div>
        <div className="bg-white/15 backdrop-blur-sm rounded-xl px-4 py-2.5 mb-4">
          <span className="text-xs opacity-90">预计整理后：</span>
          <span className="text-sm font-bold inline-flex items-center gap-1"> {result.totalScore} <ArrowRight size={14} /> {estimatedAfter}</span>
          <span className="text-xs opacity-70"> 分</span>
        </div>
        <button
          onClick={() => navigate('/plan')}
          className="w-full bg-white text-primary font-bold py-3 rounded-xl text-sm shadow-[0_4px_12px_rgba(0,0,0,0.15)] hover:bg-gray-50 transition-colors"
        >
          <span className="inline-flex items-center gap-1">让 AI 帮你搞定 <ArrowRight size={16} /></span>
        </button>
      </motion.div>

      {/* 3 Key findings */}
      {topFindings.length > 0 && (
        <div className="flex gap-2.5 mb-4">
          {topFindings.map((f) => (
            <motion.div
              key={f.type}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex-1 bg-white rounded-[14px] p-3.5 text-center shadow-soft"
            >
              <div className="mb-1"><Icon name={f.icon} size={24} className="text-primary" /></div>
              <div className="text-xl font-extrabold text-gray-900">{f.count}</div>
              <div className="text-[10px] text-gray-400 leading-tight mt-0.5">
                {f.type === 'scatter' && <>条书签<br />迷失在根目录</>}
                {f.type === 'duplicate' && <>条重复<br />书签</>}
                {f.type === 'emptyFolder' && <>个空<br />文件夹</>}
                {f.type === 'longName' && <>条名字<br />太长</>}
                {f.type === 'meaningless' && <>条没有<br />名字</>}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Secondary actions */}
      <div className="flex gap-2">
        <button onClick={() => navigate('/diagnosis')} className="flex-1 bg-surface-100 text-gray-500 py-2.5 rounded-xl text-xs font-medium hover:bg-surface-200 transition-colors inline-flex items-center justify-center gap-1">
          <LayoutList size={14} /> 重新诊断
        </button>
        <button className="flex-1 bg-surface-100 text-gray-500 py-2.5 rounded-xl text-xs font-medium hover:bg-surface-200 transition-colors inline-flex items-center justify-center gap-1">
          <ExternalLink size={14} /> 分享报告
        </button>
      </div>
    </div>
  );
}

// ─── State C: Organized ──────────────────────────
function OrganizedState() {
  const navigate = useNavigate();
  const stats = useExecutionStore((s) => s.stats)!;

  const scoreDiff = stats.afterScore - stats.beforeScore;

  const badges = [
    stats.moved > 0 && { icon: Package, text: `搬家 ${stats.moved} 条` },
    stats.renamed > 0 && { icon: Pencil, text: `重命名 ${stats.renamed} 条` },
    stats.deleted > 0 && { icon: Trash2, text: `清理 ${stats.deleted} 条` },
    stats.foldersCreated > 0 && { icon: FolderPlus, text: `新建 ${stats.foldersCreated} 个文件夹` },
  ].filter(Boolean) as { icon: typeof Package; text: string }[];

  return (
    <div>
      {/* Before / After comparison */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-[20px] p-5 mb-4 shadow-soft"
      >
        <div className="flex items-center justify-center gap-5 mb-4">
          <div className="text-center">
            <div className="text-[11px] text-gray-400 mb-1">整理前</div>
            <div className={`w-[72px] h-[72px] rounded-full bg-gradient-to-br ${getScoreColor(stats.beforeScore)} flex items-center justify-center`}>
              <span className="text-[28px] font-black text-white">{stats.beforeScore}</span>
            </div>
          </div>
          <ArrowRight size={24} className="text-success" />
          <div className="text-center">
            <div className="text-[11px] text-gray-400 mb-1">整理后</div>
            <div className={`w-[72px] h-[72px] rounded-full bg-gradient-to-br ${getScoreColor(stats.afterScore)} flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.3)]`}>
              <span className="text-[28px] font-black text-white">{stats.afterScore}</span>
            </div>
          </div>
        </div>
        <div className="text-center text-[13px] text-gray-500">
          健康评分提升了 <strong className="text-success">+{scoreDiff}</strong> 分
        </div>
      </motion.div>

      {/* Achievement badges */}
      <div className="flex gap-2 mb-4 flex-wrap justify-center">
        {badges.map(({ icon: BadgeIcon, text }) => (
          <span key={text} className="bg-primary-50 px-3 py-1.5 rounded-full text-[11px] text-primary font-semibold inline-flex items-center gap-1">
            <BadgeIcon size={12} /> {text}
          </span>
        ))}
      </div>

      {/* Re-diagnosis reminder */}
      <div className="bg-gradient-to-br from-success-50 to-emerald-100 rounded-[14px] p-4 mb-4 text-center">
        <div className="text-[13px] text-emerald-800 font-semibold mb-1">书签世界焕然一新</div>
        <div className="text-[11px] text-emerald-700">建议每月复诊一次，保持整洁</div>
      </div>

      {/* CTAs */}
      <div className="flex gap-2">
        <button className="flex-1 btn-primary text-[13px] inline-flex items-center justify-center gap-1">
          <ExternalLink size={14} /> 分享成就
        </button>
        <button
          onClick={() => navigate('/diagnosis')}
          className="flex-1 bg-surface-100 text-gray-500 py-3 rounded-xl text-[13px] font-medium hover:bg-surface-200 transition-colors inline-flex items-center justify-center gap-1"
        >
          <Search size={14} /> 再次体检
        </button>
      </div>
    </div>
  );
}

// ─── Main HomePage ───────────────────────────────
export function HomePage() {
  const [bookmarkCount, setBookmarkCount] = useState<number | null>(null);
  const diagnosisResult = useDiagnosisStore((s) => s.result);
  const executionStatus = useExecutionStore((s) => s.status);
  const executionStats = useExecutionStore((s) => s.stats);

  useEffect(() => {
    getTree().then((tree) => {
      const all = collectAllBookmarks(tree[0]);
      setBookmarkCount(all.length);
    }).catch(() => {});
  }, []);

  // Determine which state to show
  const isOrganized = executionStatus === 'done' && executionStats !== null;
  const isDiagnosed = diagnosisResult !== null && !isOrganized;

  return (
    <div className="max-w-sm mx-auto px-5 py-8">
      <motion.div
        key={isOrganized ? 'c' : isDiagnosed ? 'b' : 'a'}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        {isOrganized && <OrganizedState />}
        {isDiagnosed && <DiagnosedState />}
        {!isDiagnosed && !isOrganized && <NewUserState bookmarkCount={bookmarkCount} />}
      </motion.div>
    </div>
  );
}
