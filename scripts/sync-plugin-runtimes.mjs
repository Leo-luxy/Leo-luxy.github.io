/**
 * 将 6 款 Antigravity 插件的真实同源前端 UI 同步至 public/plugins-runtime/
 *
 * - 4 款 MCP App：直接拷贝各插件仓库 dist/app.html
 * - 2 款 Sidecar：拷贝 index.html / styles.css / app.js（重写相对路径并生成浏览器内 preload.js 桥接器）
 *   同时为 Better Sidebar 拷贝本地 KaTeX / Marked / DOMPurify 依赖
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const siteRoot = resolve(__dirname, "..");
const workspaceRoot = resolve(siteRoot, "..");
const runtimeRoot = join(siteRoot, "public", "plugins-runtime");

const MCP_APPS = [
  { slug: "agy-mission-control", srcHtml: join(workspaceRoot, "agy-mission-control", "dist", "app.html") },
  { slug: "agy-paper-arena", srcHtml: join(workspaceRoot, "agy-paper-arena", "dist", "app.html") },
  { slug: "agy-colab-studio", srcHtml: join(workspaceRoot, "agy-colab-studio", "dist", "app.html") },
  { slug: "agy-flow-studio", srcHtml: join(workspaceRoot, "agy-flow-studio", "dist", "app.html") },
];

const SIDECARS = [
  {
    slug: "agy-quota-monitor",
    srcDir: join(workspaceRoot, "agy-quota-monitor", "sidecars", "quota_card"),
    conversationId: "demo-optics-conv",
    rewriteImage: false,
  },
  {
    slug: "agy-better-sidebar",
    srcDir: join(workspaceRoot, "agy-better-sidebar", "sidecars", "workspace_sidebar"),
    conversationId: "demo-optics-conv",
    rewriteImage: true,
  },
];

function buildSidecarPreload(slug, conversationId, rewriteImage) {
  const imageInterceptor = rewriteImage
    ? `
  // 将演示工作区的干涉条纹图片路径重写为本地静态演示图，保证零 404
  var DEMO_IMG_MAP = {
    interferogram: '/images/projects/agy-better-sidebar/03-multiformat-science-light.webp',
    defaultImg: '/images/projects/agy-better-sidebar/01-agy-host-workbench.webp',
  };
  function rewriteDemoMediaUrl(raw) {
    if (typeof raw !== 'string') return raw;
    if (raw.indexOf('/api/raw') === 0 || raw.indexOf('/api/image/render') === 0) {
      if (raw.toLowerCase().indexOf('interferogram') !== -1) return DEMO_IMG_MAP.interferogram;
      return DEMO_IMG_MAP.defaultImg;
    }
    return raw;
  }
  var origSetAttr = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function (name, value) {
    if (this.tagName === 'IMG' && name === 'src' && typeof value === 'string') {
      value = rewriteDemoMediaUrl(value);
    }
    return origSetAttr.call(this, name, value);
  };
  var imgDesc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
  if (imgDesc && imgDesc.set) {
    Object.defineProperty(HTMLImageElement.prototype, 'src', {
      configurable: true,
      enumerable: imgDesc.enumerable,
      get: imgDesc.get,
      set: function (val) {
        return imgDesc.set.call(this, rewriteDemoMediaUrl(String(val || '')));
      },
    });
  }
`
    : "";

  return `(function () {
  var PLUGIN_SLUG = ${JSON.stringify(slug)};
  var DEFAULT_CONV_ID = ${JSON.stringify(conversationId)};
  var pending = new Map();
  var nextReqId = 1;

  var THEME_VARS = {
    light: {
      '--background': '#f6f8fb',
      '--foreground': '#0f172a',
      '--card': '#ffffff',
      '--muted': '#eef2f6',
      '--muted-foreground': '#64748b',
      '--border': '#e2e8f0',
      '--primary': '#2563eb',
      '--primary-foreground': '#ffffff',
      '--font-family': '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
    },
    dark: {
      '--background': '#0f1117',
      '--foreground': '#f1f5f9',
      '--card': '#171b24',
      '--muted': '#202634',
      '--muted-foreground': '#94a3b8',
      '--border': '#30363d',
      '--primary': '#60a5fa',
      '--primary-foreground': '#0b1220',
      '--font-family': '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
    },
  };

  function applyTheme(theme, customVars) {
    var mode = theme === 'light' ? 'light' : 'dark';
    var root = document.documentElement;
    root.setAttribute('data-theme', mode);
    root.style.colorScheme = mode;
    var vars = customVars || THEME_VARS[mode];
    if (vars && typeof vars === 'object') {
      Object.keys(vars).forEach(function (k) {
        root.style.setProperty(k, vars[k]);
      });
    }
  }

  // 首帧立刻同步 URL 参数中的主题，避免闪白/闪黑
  var params = new URLSearchParams(window.location.search);
  applyTheme(params.get('theme') === 'light' ? 'light' : 'dark');

  function createCompatResponse(payload) {
    var status = (payload && typeof payload.status === 'number') ? payload.status : 200;
    var contentType = (payload && payload.contentType) || 'application/json; charset=utf-8';
    var bodyText = (payload && typeof payload.body === 'string') ? payload.body : '';
    var headers = new Headers({ 'content-type': contentType });
    return {
      ok: status >= 200 && status < 300,
      status: status,
      statusText: status >= 200 && status < 300 ? 'OK' : 'Error',
      headers: headers,
      text: function () { return Promise.resolve(bodyText); },
      json: function () { return Promise.resolve(bodyText ? JSON.parse(bodyText) : {}); },
      blob: function () { return Promise.resolve(new Blob([bodyText], { type: contentType })); },
      clone: function () { return createCompatResponse(payload); },
    };
  }

  window.addEventListener('message', function (ev) {
    var msg = ev && ev.data;
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'agy-sidecar-theme') {
      applyTheme(msg.theme, msg.vars);
      return;
    }
    if (msg.type === 'agy-sidecar-response' && msg.reqId && pending.has(msg.reqId)) {
      var entry = pending.get(msg.reqId);
      pending.delete(msg.reqId);
      entry.resolve(createCompatResponse(msg));
    }
  });

  function sidecarFetch(url, init) {
    var opts = init || {};
    var method = String(opts.method || 'GET').toUpperCase();
    var body = typeof opts.body === 'string' ? opts.body : undefined;
    var reqId = 'sc-' + PLUGIN_SLUG + '-' + (nextReqId++);
    return new Promise(function (resolve, reject) {
      var timer = window.setTimeout(function () {
        if (pending.has(reqId)) {
          pending.delete(reqId);
          reject(new Error('Sidecar bridge timeout: ' + url));
        }
      }, 15000);
      pending.set(reqId, {
        resolve: function (res) {
          window.clearTimeout(timer);
          resolve(res);
        },
      });
      window.parent.postMessage(
        {
          type: 'agy-sidecar-fetch',
          plugin: PLUGIN_SLUG,
          reqId: reqId,
          url: String(url || ''),
          method: method,
          body: body,
        },
        '*'
      );
    });
  }

  window.sidecar = {
    conversationId: DEFAULT_CONV_ID,
    fetch: sidecarFetch,
    getWorkspaceUris: function () {
      return Promise.resolve(['file:///workspace/quantum-optics-lab']);
    },
    onWorkspaceChange: function () {
      return function () {};
    },
    ui: {
      toggleAuxPane: function (payload) {
        window.parent.postMessage(
          {
            type: 'agy-sidecar-action',
            plugin: PLUGIN_SLUG,
            action: 'toggleAuxPane',
            params: payload || {},
          },
          '*'
        );
      },
    },
  };
${imageInterceptor}
})();
`;
}

function copyDirContents(srcDir, destDir) {
  mkdirSync(destDir, { recursive: true });
  for (const entry of readdirSync(srcDir, { withFileTypes: true })) {
    const from = join(srcDir, entry.name);
    const to = join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDirContents(from, to);
    } else if (entry.isFile()) {
      copyFileSync(from, to);
    }
  }
}

function syncBetterSidebarVendors(destDir) {
  const candidates = [
    join(workspaceRoot, "agy-better-sidebar", "sidecars", "workspace_sidebar", "node_modules"),
    join(process.env.HOME || "", ".gemini", "config", "plugins", "better-sidebar", "sidecars", "workspace_sidebar", "node_modules"),
  ];
  const nmDir = candidates.find((p) => p && existsSync(join(p, "katex", "dist", "katex.min.js")));
  if (!nmDir) {
    console.warn("[sync-plugins] 未找到 Better Sidebar 本地 vendor 目录（katex/marked/dompurify）");
    return false;
  }

  const filePairs = [
    ["katex/dist/katex.min.js", "vendor/katex/katex.min.js"],
    ["katex/dist/katex.min.css", "vendor/katex/katex.min.css"],
    ["katex/dist/contrib/mhchem.min.js", "vendor/katex/mhchem.min.js"],
    ["marked/marked.min.js", "vendor/marked/marked.min.js"],
    ["dompurify/dist/purify.min.js", "vendor/dompurify/purify.min.js"],
  ];

  for (const [relFrom, relTo] of filePairs) {
    const from = join(nmDir, relFrom);
    const to = join(destDir, relTo);
    if (!existsSync(from)) {
      console.warn(`[sync-plugins] 缺少 vendor 文件: ${from}`);
      continue;
    }
    mkdirSync(dirname(to), { recursive: true });
    copyFileSync(from, to);
  }

  const fontsDir = join(nmDir, "katex", "dist", "fonts");
  if (existsSync(fontsDir)) {
    copyDirContents(fontsDir, join(destDir, "vendor", "katex", "fonts"));
  }
  console.log(`[sync-plugins] Better Sidebar vendor 已同步自 ${nmDir}`);
  return true;
}

rmSync(runtimeRoot, { recursive: true, force: true });
mkdirSync(runtimeRoot, { recursive: true });

for (const item of MCP_APPS) {
  if (!existsSync(item.srcHtml)) {
    throw new Error(`找不到 MCP App 构建产物：${item.srcHtml}`);
  }
  const destDir = join(runtimeRoot, item.slug);
  mkdirSync(destDir, { recursive: true });
  copyFileSync(item.srcHtml, join(destDir, "app.html"));
  console.log(`[sync-plugins] ${item.slug}/app.html`);
}

for (const sc of SIDECARS) {
  const destDir = join(runtimeRoot, sc.slug);
  mkdirSync(destDir, { recursive: true });
  for (const name of ["styles.css", "app.js"]) {
    const from = join(sc.srcDir, name);
    if (!existsSync(from)) throw new Error(`找不到 Sidecar 文件：${from}`);
    copyFileSync(from, join(destDir, name));
  }
  const rawHtml = readFileSync(join(sc.srcDir, "index.html"), "utf-8");
  const patchedHtml = rawHtml
    .replace(/src="\/preload\.js"/g, 'src="./preload.js"')
    .replace(/href="\/styles\.css/g, 'href="./styles.css')
    .replace(/src="\/app\.js/g, 'src="./app.js')
    .replace(/href="\/vendor\//g, 'href="./vendor/')
    .replace(/src="\/vendor\//g, 'src="./vendor/');
  writeFileSync(join(destDir, "index.html"), patchedHtml, "utf-8");
  writeFileSync(join(destDir, "preload.js"), buildSidecarPreload(sc.slug, sc.conversationId, sc.rewriteImage), "utf-8");

  if (sc.slug === "agy-better-sidebar") {
    syncBetterSidebarVendors(destDir);
  }
  console.log(`[sync-plugins] ${sc.slug}/index.html + preload.js + styles.css + app.js`);
}
