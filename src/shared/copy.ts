export const COPY = {
  // Diagnosis story flow
  diagnosis: {
    welcome: {
      title: '让我看看你的书签世界',
      subtitle: '只需几秒钟，AI 就能帮你诊断书签健康状况',
      button: '开始探索',
    },
    totalCount: {
      prefix: '你已经默默收藏了……',
      suffix: '条珍藏书签',
      domains: (n: number) => `分布在 ${n} 个不同的网站`,
    },
    timeDepth: {
      prefix: '你最早的书签来自',
      suffix: (years: number) => `已经陪伴你 ${years} 年了`,
    },
    persona: {
      prefix: '根据你的收藏，你是一个……',
    },
    transition: {
      text: '不过……',
    },
    score: {
      title: '你的书签健康评分',
      needsSpa: '需要做一次深度整理',
      lookingGood: '保持得不错，继续加油',
    },
    findings: {
      scatter: (n: number) => `${n} 条书签散落在根目录`,
      duplicate: (n: number) => `${n} 条重复书签`,
      longName: (n: number) => `${n} 条书签名字过长`,
      emptyFolder: (n: number) => `${n} 个空文件夹`,
      meaningless: (n: number) => `${n} 条书签缺少有效名称`,
    },
    hope: {
      title: '别担心',
      subtitle: 'TidyMarks 已经为你准备好了方案',
      estimate: (before: number, after: number) => `预计整理后：${before} → ${after}`,
      ctaKey: '配置 API Key 查看方案',
      ctaDownload: '下载诊断卡片',
      ctaView: '查看 AI 方案',
    },
  },

  // Plan page
  plan: {
    needKey: {
      title: '想让 AI 帮你整理？',
      subtitle: '配置你的 OpenRouter API Key，解锁智能整理方案',
      step1: '1. 访问 openrouter.ai 注册账号',
      step2: '2. 生成 API Key',
      step3: '3. 粘贴到下方输入框',
      button: '去设置 API Key',
      privacy: '你的 Key 仅存储在本设备，直接发送到 OpenRouter。TidyMarks 不会在任何服务器上查看或存储你的 Key。',
    },
    generating: {
      taxonomy: '正在设计分类体系……',
      assigning: (batch: number, total: number) => `正在分配书签（${batch}/${total}）……`,
      done: '方案生成完成！',
      error: '方案生成失败，请重试',
    },
    overview: {
      title: 'AI 整理方案',
      subtitle: (n: number) => `为你的 ${n} 条书签设计了以下分类`,
      editHint: '你可以拖拽、编辑、合并文件夹，调整到满意为止',
      executeButton: '满意了，开始整理！',
      resetButton: '重置为 AI 建议',
    },
    deleteSection: {
      title: '建议删除',
      subtitle: '这些书签可能已经不再需要了',
      keepButton: '保留',
    },
  },

  // Execution
  execution: {
    confirm: {
      title: '准备好整理了吗？',
      subtitle: '执行前会自动备份所有书签，随时可以撤销',
      stats: (move: number, rename: number, del: number) =>
        `即将移动 ${move} 条、重命名 ${rename} 条、清理 ${del} 条`,
      button: '开始整理',
      cancel: '再看看方案',
    },
    progress: {
      backup: '正在备份书签……',
      createFolders: '正在创建文件夹……',
      move: '正在移动书签……',
      rename: '正在重命名……',
      softDelete: '正在清理……',
      cleanup: '最后收尾……',
    },
    complete: {
      title: '整理完成',
      subtitle: '你的书签焕然一新',
      seeReport: '查看治愈报告',
      undo: '撤销整理',
    },
  },

  // Healing report
  healing: {
    intro: '来看看发生了什么',
    score: {
      before: '整理前',
      after: '整理后',
    },
    achievements: {
      title: '成就清单',
      moved: (n: number) => `为 ${n} 条书签找到了新家`,
      renamed: (n: number) => `为 ${n} 条书签起了好名字`,
      deleted: (n: number) => `清理了 ${n} 个不再需要的`,
      folders: (n: number) => `创建了 ${n} 个分类文件夹`,
    },
    backup: {
      title: '安全备份',
      message: '所有书签已安全备份，7 天内随时可以撤销',
      undoButton: '撤销整理',
    },
    finale: {
      title: '享受整洁的感觉吧',
      shareButton: '下载分享卡片',
      homeButton: '返回首页',
    },
  },

  // Settings
  settings: {
    apiKey: {
      title: 'API Key',
      description: '配置 OpenRouter API Key 以使用 AI 功能',
      placeholder: 'sk-or-...',
      saveButton: '保存',
      clearButton: '清除',
      testButton: '验证',
      testing: '验证中……',
      valid: 'Key 有效',
      invalid: 'Key 无效，请检查',
      privacy: '你的 API Key 仅存储在本设备，直接发送到 OpenRouter。TidyMarks 不会在任何服务器上查看或存储你的 Key。',
    },
    model: {
      title: 'AI 模型',
      description: '选择用于生成整理方案的 AI 模型',
    },
    exclusions: {
      title: '排除项',
      description: '选择诊断和整理时跳过的文件夹或书签',
      searchPlaceholder: '搜索文件夹或书签…',
      emptySearch: '没有找到匹配项',
    },
    backup: {
      title: '备份管理',
      description: '查看、恢复或删除备份',
      restoreButton: '恢复',
      deleteButton: '删除',
      noBackups: '暂无备份',
      undoTitle: '撤销上次整理',
      undoButton: '撤销',
      undoDescription: '将书签恢复到整理前的状态',
    },
  },

  // Share cards
  share: {
    diagnosisCard: {
      title: '我的书签诊断报告',
      subtitle: '你的书签有多健康？',
      brand: 'TidyMarks',
    },
    healingCard: {
      title: '书签治愈报告',
      subtitle: '整理前后对比',
      brand: 'TidyMarks',
    },
  },
} as const;
