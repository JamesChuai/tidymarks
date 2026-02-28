/**
 * Title cleaning and category detection utilities.
 *
 * Ported from the Chrome Bookmark Organizer prototype (popup.js).
 * Strips noise, normalizes bookmark titles, and detects broad content
 * categories based on hostname patterns.
 */

// ---------------------------------------------------------------------------
// TITLE_MAP: hostname -> clean display name (~90 entries)
// ---------------------------------------------------------------------------

export const TITLE_MAP: Record<string, string> = {
  // --- AI 对话 ---
  'aistudio.google.com': 'Google AI Studio',
  'business.gemini.google': 'Gemini Enterprise',
  'manus.im': 'Manus',
  'trickle.so': 'Trickle AI',
  'generatech.ai': 'Generetech AI',
  'youmind.com': 'YouMind',
  'xinghuo.xfyun.cn': '讯飞星火',
  'meta.guiji.ai': '硅语AI',
  'chatgptplus.cn': 'GPT.com.ai（GPT4镜像）',
  'ask.ailvsuo.com.cn': 'AI律所',
  'search.tiangong.cn': '天工AI搜索',
  'www.coze.cn': 'Coze（国内版）',
  'www.xiaoice.com': '小冰',
  'www.heyfriday.cn': 'HeyFriday AI写作',
  'c.binjie.fun': 'AIchatOS',
  'kimi.moonshot.cn': 'Kimi',
  'www.qiyuai.net': '奇域AI',
  'write.mobvoi.com': '奇妙文',
  'metaso.cn': '秘塔AI搜索',
  'kaisouai.com': '开搜AI',
  'www.coze.com': 'Coze（国际版）',
  'app.smodin.io': 'Smodin',
  'felo.ai': 'Felo AI搜索',
  'goblin.tools': 'Magic ToDo',
  'tongyi.aliyun.com': '通义千问',
  'poe.com': 'Poe',
  'readdy.ai': 'Readdy AI',
  'gemini.google.com': 'Gemini',
  'pinspec.ai': 'PinSpec',
  'yiyan.baidu.com': '文心一言',
  'you.com': 'You.com',
  'www.demoget.com': 'DemoGet',
  'play.ai': 'PlayAI',
  'notebooklm.google.com': 'NotebookLM',
  'notebooklm.google': 'NotebookLM',
  // --- AI API ---
  'code.wenwen-ai.com': '问问Code',
  'anyrouter.top': 'Any Router',
  'gaccode.com': 'AI Code',
  'zenmux.ai': 'ZenMux',
  'openrouter.ai': 'OpenRouter',
  'www.aigocode.com': 'Ai Go Code',
  'build.nvidia.com': 'NVIDIA NIM APIs',
  'chatshare.biz': 'ChatShare 测速',
  'cloud.siliconflow.cn': 'SiliconCloud',
  'api.uniapi.ai': 'UniAPI',
  // --- AI 图像 ---
  'upscayl.org': 'Upscayl 图片放大',
  'www.krea.ai': 'Krea AI',
  'www.lovart.ai': 'Lovart 设计智能体',
  'higgsfield.ai': 'Higgsfield AI',
  'midjourney.talkgame.ai': 'MidJourney (TalkGame)',
  'clipdrop.co': 'ClipDrop',
  'stockimg.ai': 'Stockimg AI',
  'www.liblib.art': 'LiblibAI',
  'www.beautifulcarrot.com': '萝卜工坊',
  'imgai.ai': 'Image AI',
  'chatgpt-image-generator.com': 'ChatGPT图片生成器合集',
  // --- AI 音视频 ---
  'ttsmaker.com': 'TTSMaker 语音合成',
  'fish.audio': 'Fish Audio TTS',
  'app.napkin.ai': 'Napkin 自动图表',
  'www.aippt.cn': 'AiPPT',
  'toolb.cn': 'ToolB 文本转语音',
  // --- 提示词 ---
  'tihubb.com': 'TiHUBB AI Prompt',
  'www.aipromptnav.com': 'AI Prompt Nav',
  'promptpilot.volcengine.com': 'PromptPilot（火山）',
  'www.aishort.top': 'AiShort 快捷指令',
  'show.langgpt.ai': 'PromptShow',
  'promptperfect.jina.ai': 'PromptPerfect',
  'prompthero.com': 'PromptHero',
  'playground.com': 'Playground AI',
  // --- 图片提示词 ---
  'nanobananaprompt.org': 'Nano Banana Prompt Gallery',
  'nanobananaart.net': 'Nano Banana（生成）',
  'nanobanana-showcase.com': 'Nano Banana 提示库',
  'newbananaprompts.com': 'New Banana Prompts',
  'aiart.pics': 'AIART.PICS',
  // --- 编程开发 ---
  'smithery.ai': 'Smithery (MCP Registry)',
  'cursorhub.org': 'Cursor Hub 教程',
  'forum.cursor.com': 'Cursor Forum',
  'morphllm.com': 'Morph LLM',
  'www.svgviewer.dev': 'SVG Viewer',
  'skills.sh': 'Agent Skills Directory',
  'www.runoob.com': '菜鸟教程',
  'wowubuntu.com': 'Markdown 语法说明',
  'en.wikibooks.org': 'LaTeX (Wikibooks)',
  'csdiy.wiki': 'CS自学指南',
  'fa6.dashgame.com': 'Font Awesome 6',
  'picsum.photos': 'Lorem Picsum',
  'developer.apple.com': 'Apple Developer Docs',
  'www.oschina.net': '开源中国',
  'www.raywenderlich.com': 'Ray Wenderlich',
  'www.anthropic.com': 'Anthropic Engineering',
  // --- 短视频 ---
  'creator.douyin.com': '抖音创作服务平台',
  'dy.huitun.com': '灰豚数据',
  'pv.vlogdownloader.com': '在线视频解析下载',
  'tutjiexi.com': '短视频去水印',
  'www.chanmama.com': '蝉妈妈',
  'www.guiderank-app.com': '盖得排行',
  'www.douchacha.com': '抖查查',
  'index.baidu.com': '百度指数',
  'trendinsight.oceanengine.com': '巨量算数',
  'www.kt1.com': '快推易 词云',
  'xs.newrank.cn': '新视（视频号数据）',
  'www.lingkechaci.com': '零克查词',
  'account.5118.com': '5118 行业词库',
  'tiqu.cc': '全网视频/图片提取下载',
  'school.oceanengine.com': '巨量学堂',
  // --- 自媒体 ---
  'bm.md': 'bm.md Markdown排版',
  'rabbit.zoepi.online': '微信排版工具 (WeChat Format)',
  'www.feisoo.com': '飞书资料搜索',
  'xiumi.us': '秀米（公众号排版）',
  'yiban.io': '壹伴（公众号助手）',
  'mp.weixin.qq.com': '微信公众平台',
  'www.135editor.com': '135编辑器',
  'www.soogif.com': 'SOOGIF GIF工具',
  'www.mgpaiban.com': '蘑菇排版工具',
  'markdown.com.cn': 'Markdown编辑器',
  'editor.mdnice.com': 'Mdnice 排版',
  'editor.huasheng.ai': '花生 公众号排版',
  'www.woshipm.com': '人人都是产品经理',
  // --- 设计 ---
  'www.canva.cn': 'Canva 可画',
  'fanyi.youdao.com': '有道翻译',
  'www.aconvert.com': 'Aconvert 格式转换',
  'www.logosc.cn': 'NameGPT 公司起名',
  'www.liuchengtu.com': '迅捷画图',
  'font.chinaz.com': '站长字体',
  'vtool.pro': 'Vtool 工具箱',
  'logogalleria.com': 'Logo Galleria',
  'svgl.app': 'Svgl Logo库',
  'www.pexels.com': 'Pexels 免费素材图片',
  'polaroidy.iwhy.dev': 'Polaroidy 图片风格化',
  'docsmall.com': 'Docsmall（图片/PDF工具）',
  'logosystem.co': 'Logo System',
  'www.gaoding.com': '稿定设计',
  'huaban.com': '花瓣网',
  'favicon.io': 'Favicon 图标生成',
  'mixkit.co': 'Mixkit 免费素材',
  'stockcake.com': 'StockCake 免费图片',
  // --- 资源下载 ---
  'zlib.re': 'Z-Library',
  'z-lib.is': 'Z-Library',
  'z-lib.by': 'Z-Library',
  'zlib.shop': 'Z-Library 导航',
  'singlelogin.re': 'Z-Library 登录',
  'cn1lib.is': 'Z-Library',
  'www.ypojie.com': '亿破姐',
  'www.rjsos.com': '软件SOS',
  'www.gaoziliao.com': '搞资料网',
  'w2.apachecn.org': 'ApacheCN 云盘合集',
  'www.kuafuzys.com': '夸父资源社',
  'yabook.blog': '雅书（医学养生）',
  'qianxingba.com': '前行网 免费资源',
  'www.chaonengsou.com': '超能搜（百度网盘）',
  'link3.cc': '清风的资源库',
  // --- 商业变现 ---
  'wx.zsxq.com': '知识星球',
  'articles.zsxq.com': '知识星球文章',
  'search01.shengcaiyoushu.com': '生财有术',
  'scys.com': '生财有术',
  'www.admin5.com': 'A5站长网',
  'www.zsxq100.com': '知识星球精选站',
  'marketingexamples.com': 'Marketing Examples',
  'www.fxbaogao.com': '发现报告',
  'xiaoxinhao.top': '小信号（心理模型手册）',
  // --- VPN ---
  'qingyun.world': '轻云',
  'www.purevpn.com.tw': 'PureVPN',
  'ping0.cc': 'IP纯净度检测',
  'shadowsocks.com': 'Shadowsocks',
  'ceya.me': '线路测压',
  'proxyium.com': 'Proxyium 代理',
  // --- 项目管理 MemeMuse ---
  'supabase.com': 'Supabase',
  'app.netlify.com': 'Netlify',
  'linear.app': 'Linear (MemeMuse)',
  'cloud.memfiredb.com': 'MemfireDB',
  'app.revenuecat.com': 'RevenueCat',
  'miaona.app': 'Miaona!',
  'resend.com': 'Resend',
  // --- 常用网站 ---
  'www.gamsgo.com': 'GamsGo 共享订阅',
  'www.justlaws.cn': 'Just Laws 法律',
  'www.wikihow.com': 'wikiHow',
  'mall.51job.com': '51Job',
  'timeline.knightlab.com': 'TimelineJS',
  'www.12315.cn': '全国12315',
  'usercenter2.aliyun.com': '阿里云用户中心',
  'dc.console.aliyun.com': '阿里云域名控制台',
  'wssq.sbj.cnipa.gov.cn': '中国商标网',
  'yandex.com': 'Yandex 搜索',
  'zufang.ababtools.com': '城市租房生存指南',
  'accounts.google.com': 'Gmail',
  'www.google.com': 'Google',
  'drive.google.com': 'Google Drive',
  'youtube.com': 'YouTube',
  'maps.google.com': 'Google Maps',
  'www.bilibili.com': 'Bilibili',
  'www.reddit.com': 'Reddit',
  'hao.199it.com': '199IT 大数据导航',
  // --- 学习 ---
  'ai-bot.cn': 'AI工具集导航',
  'www.aigc.cn': 'AIGC导航',
  'navsmap.com': 'NavsMap 全球导航',
  'www.waytoagi.com': 'WaytoAGI',
  'docs.qq.com': '腾讯文档',
  'www.quora.com': 'Quora',
  'www.hkpe.net': '香港DSE体育科秘笈',
  'www.gzxlxh.com': '广州市心理学会',
  'www.zhihu.com': '知乎',
  'www.cnblogs.com': '博客园',
  'vitalik.eth.limo': 'Vitalik: My techno-optimism',
  '51bl.life': '51爆料网',
};

// ---------------------------------------------------------------------------
// TITLE_URL_MAP: URL path pattern -> clean display name (~20 entries)
// ---------------------------------------------------------------------------

export const TITLE_URL_MAP: Record<string, string> = {
  'openrouter.ai/models': 'OpenRouter Models',
  'cloud.siliconflow.cn/playground': 'SiliconCloud Playground',
  'cloud.siliconflow.cn/account': 'SiliconCloud API Key',
  'gaccode.com/api-keys': 'AI Code API密钥',
  'gaccode.com/dashboard': 'AI Code 控制台',
  'poe.com/create_bot': 'Poe 创建机器人',
  'poe.com/settings': 'Poe 设置',
  'stockimg.ai/home': 'Stockimg AI LOGO生成',
  'stockimg.ai/p/': 'Stockimg AI 项目',
  'mp.weixin.qq.com/cgi-bin/home': '微信公众号后台',
  'www.135editor.com/users': '135编辑器 个人中心',
  'www.gamsgo.com/zh/subscription': 'GamsGo 我的订阅',
  'miaona.app/login': 'Miaona! 登录',
  'miaona.app/dashboard': 'Miaona! 仪表盘',
  'linear.app/mememuse': 'MemeMuse Issues (Linear)',
  'docsmall.com/image-remove-bg': 'Docsmall AI抠图',
  'vtool.pro/handwriting': 'Vtool 手写体生成器',
  'vtool.pro/subtitle': 'Vtool 拼字幕截图',
};

// ---------------------------------------------------------------------------
// cleanTitle: strip noise, normalize, and shorten bookmark titles
// ---------------------------------------------------------------------------

/**
 * Clean a bookmark title by stripping invisible characters, removing SEO
 * suffixes, applying hostname/URL overrides, and truncating long titles.
 *
 * @param title - The raw bookmark title (may be empty).
 * @param url   - The bookmark URL used for override lookups.
 * @returns A cleaned, human-readable title.
 */
export function cleanTitle(title: string, url: string): string {
  let t = title || '';

  // 1. Strip invisible Unicode characters (zero-width spaces, joiners, etc.)
  t = t
    .replace(
      /[\u200B-\u200F\u2028-\u202F\u2060-\u206F\uFEFF\u00AD\u034F\u180E\u2000-\u200A\u2061-\u2064\u2066-\u2069\u00A0]/g,
      '',
    )
    .trim();

  // 2. Remove "(N条消息)" prefix (e.g. unread-count badges baked into titles)
  t = t.replace(/^\(\d+条消息\)\s*/, '');

  // 3. Try URL-specific override first, then host-based override
  try {
    const u = new URL(url);
    const hostPath = u.hostname.replace(/^www\./, '') + u.pathname;

    // Check URL path overrides (longest-prefix match via startsWith)
    for (const [pattern, name] of Object.entries(TITLE_URL_MAP)) {
      if (hostPath.startsWith(pattern.replace(/^www\./, ''))) {
        return name;
      }
    }

    // Check host overrides
    const host = u.hostname.toLowerCase();
    if (TITLE_MAP[host]) {
      return TITLE_MAP[host];
    }
  } catch {
    // Invalid URL -- fall through to heuristic cleaning
  }

  // 4. GitHub repos: "GitHub - user/repo: description..." -> "user/repo"
  const ghMatch = t.match(/^GitHub\s*-\s*([^:：]+?)(?:\s*[:：].*)?$/);
  if (ghMatch) {
    return ghMatch[1].trim();
  }

  // 5. "A姐分享" articles: strip " - A姐分享" / " | ahhhhfs - A姐分享" suffix
  t = t.replace(/\s*[||\-–]\s*(?:ahhhhfs\s*-\s*)?A姐分享\s*$/, '');
  t = t.replace(/\s*[||\-–]\s*ahhhhfs\s*$/, '');

  // 6. Strip common SEO suffixes
  const suffixes = [
    /\s*[||\-–|_]\s*知乎$/,
    /\s*[||\-–]\s*飞书云文档$/,
    /\s*[||\-–]\s*博客园$/,
    /\s*[||\-–]\s*菜鸟教程$/,
    /\s*[||\-–]\s*Chrome 应用商店$/,
  ];
  for (const re of suffixes) {
    t = t.replace(re, '');
  }

  // 7. Strip 书名号 (guillemet-style) wrapping for article titles
  t = t.replace(/^《(.+)》$/, '$1');

  // 8. Truncate excessively long titles to ~45 chars
  if (t.length > 50) {
    const cut = t.substring(0, 45);
    const lastSep = Math.max(
      cut.lastIndexOf('，'),
      cut.lastIndexOf(' '),
      cut.lastIndexOf('、'),
      cut.lastIndexOf('-'),
      cut.lastIndexOf('|'),
    );
    t = lastSep > 20 ? cut.substring(0, lastSep) : cut;
    t = t.replace(/[\s,，、\-|]+$/, '') + '…';
  }

  return t.trim() || title.trim();
}

// ---------------------------------------------------------------------------
// CATEGORY_KEYWORDS_DETAILED: hostname substrings grouped by broad category
//
// Derived from the categorize() function sections:
//   'ai'       - sections 1, 1b, 1c, 1d (AI tools & platforms)
//   'dev'      - section 3 (programming & development)
//   'content'  - sections 4, 5 (short video, self-media & content creation)
//   'design'   - section 6 (design & creative tools)
//   'resource' - section 7 (downloads & cloud storage)
//   'tool'     - sections 9, 11 (VPN, utility & efficiency)
// ---------------------------------------------------------------------------

export const CATEGORY_KEYWORDS_DETAILED: Record<string, string[]> = {
  ai: [
    // Section 1: AI 对话
    'kimi.moonshot.cn',
    'gemini.google.com',
    'business.gemini.google',
    'aistudio.google.com',
    'yiyan.baidu.com',
    'tongyi.aliyun.com',
    'xinghuo.xfyun.cn',
    'you.com',
    'metaso.cn',
    'felo.ai',
    'kaisouai.com',
    'search.tiangong.cn',
    'binjie.fun',
    'chatgptplus.cn',
    'smodin.io',
    'manus.im',
    'trickle.so',
    'generatech.ai',
    'youmind.com',
    'xiaoice.com',
    'guiji.ai',
    'qiyuai.net',
    'write.mobvoi.com',
    'heyfriday.cn',
    'ailvsuo.com',
    'readdy.ai',
    'coze.cn',
    'coze.com',
    'poe.com',
    'goblin.tools',
    'play.ai',
    'demoget.com',
    'pinspec.ai',
    // Section 1b: AI API & 中转
    'wenwen-ai.com',
    'anyrouter.top',
    'gaccode.com',
    'zenmux.ai',
    'openrouter.ai',
    'aigocode.com',
    'build.nvidia.com',
    'chatshare.biz',
    'siliconflow.cn',
    'uniapi.ai',
    'notebooklm.google',
    // Section 1c: AI 图像生成
    'liblib.art',
    'imgai.ai',
    'krea.ai',
    'upscayl.org',
    'clipdrop.co',
    'stockimg.ai',
    'chatgpt-image-generator.com',
    'midjourney.talkgame.ai',
    'higgsfield.ai',
    'beautifulcarrot.com',
    'lovart.ai',
    // Section 1d: AI 音视频
    'fish.audio',
    'ttsmaker.com',
    'toolb.cn',
    'aippt.cn',
    'app.napkin.ai',
  ],

  dev: [
    // Section 3: 编程开发
    'cursorhub.org',
    'forum.cursor.com',
    'morphllm.com',
    'svgviewer.dev',
    'bitbucket.org',
    'fa6.dashgame.com',
    'wikibooks.org',
    'picsum.photos',
    'csdiy.wiki',
    'runoob.com',
    'wowubuntu.com',
    'developer.apple.com',
    'oschina.net',
    'raywenderlich.com',
    'skills.sh',
    'smithery.ai',
  ],

  content: [
    // Section 4: 短视频 & 直播运营
    'creator.douyin.com',
    'chanmama.com',
    'douchacha.com',
    'huitun.com',
    'trendinsight.oceanengine.com',
    'index.baidu.com',
    'lingkechaci.com',
    'school.oceanengine.com',
    'kt1.com',
    '5118.com',
    'xs.newrank.cn',
    'guiderank-app.com',
    'tutjiexi.com',
    'pv.vlogdownloader.com',
    'tiqu.cc',
    // Section 5: 自媒体 & 内容创作
    'yiban.io',
    '135editor.com',
    'xiumi.us',
    'markdown.com.cn',
    'mdnice.com',
    'huasheng.ai',
    'bm.md',
    'zoepi.online',
    'mgpaiban.com',
    'soogif.com',
    'feisoo.com',
    'woshipm.com',
  ],

  design: [
    // Section 6: 设计 & 创作工具
    'canva.cn',
    'logogalleria.com',
    'logosystem.co',
    'svgl.app',
    'gaoding.com',
    'favicon.io',
    'pexels.com',
    'stockcake.com',
    'mixkit.co',
    'huaban.com',
    'polaroidy.iwhy.dev',
    'docsmall.com',
    'chinaz.com',
    'vtool.pro',
    'aconvert.com',
    'liuchengtu.com',
    'fanyi.youdao.com',
    'logosc.cn',
  ],

  resource: [
    // Section 7: 资源下载 & 网盘
    'zlib.',
    'z-lib.',
    'singlelogin.re',
    'yabook.blog',
    'kuafuzys.com',
    'w2.apachecn.org',
    'gaoziliao.com',
    'qianxingba.com',
    'link3.cc',
    'chaonengsou.com',
    'ypojie.com',
    'rjsos.com',
    '51bl.life',
    'ahhhhfs.com',
  ],

  tool: [
    // Section 9: 网络工具 & VPN
    'qingyun.world',
    'purevpn.com',
    'ping0.cc',
    'dmit.io',
    'shadowsocks.com',
    'proxyium.com',
    'ceya.me',
    // Section 11: 实用工具 & 效率
    'gamsgo.com',
    'resend.com',
    '12315.cn',
    'sbj.cnipa.gov.cn',
    'usercenter2.aliyun.com',
    'dc.console.aliyun.com',
    '51job.com',
    'justlaws.cn',
    'zufang.ababtools.com',
    'chromewebstore.google.com',
    'yandex.com',
    'wikihow.com',
    'timeline.knightlab.com',
  ],
};

// ---------------------------------------------------------------------------
// detectCategory: match a URL's hostname against CATEGORY_KEYWORDS_DETAILED
// ---------------------------------------------------------------------------

/**
 * Detect the broad content category of a bookmark URL by matching its
 * hostname against known hostname substrings.
 *
 * @param url - The bookmark URL to classify.
 * @returns The category key ('ai', 'dev', 'content', 'design', 'resource',
 *          'tool') or `null` if no match is found.
 */
export function detectCategory(url: string): string | null {
  try {
    const host = new URL(url).hostname.toLowerCase();

    for (const [category, patterns] of Object.entries(CATEGORY_KEYWORDS_DETAILED)) {
      for (const pattern of patterns) {
        if (host.includes(pattern)) {
          return category;
        }
      }
    }

    return null;
  } catch {
    return null;
  }
}
