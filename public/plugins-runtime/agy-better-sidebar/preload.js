(function () {
  var PLUGIN_SLUG = "agy-better-sidebar";
  var DEFAULT_CONV_ID = "demo-optics-conv";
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

})();
