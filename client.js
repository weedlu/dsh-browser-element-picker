/**
 * Client half of the built-in browser element picker.
 *
 * The crosshair lives in the shipped Browser toolbar, immediately after the
 * "Open in system browser" action, and is injected into every Browser body.
 * Clicking it injects a hover-highlight picker into that tab's webview, waits
 * for the user to click an element, then writes a descriptor (selector, text,
 * HTML, React source location) into the owning Session's composer draft.
 */
window.__ModuleLoader__.load({
  id: '@weedlu/dsh-browser-element-picker',
  factory() {
    const NS = 'browserElementPicker';
    const WEBVIEW_SELECTOR = 'webview[data-sidebar-browser-frame="webview"]';
    const BUTTON_FLAG = 'data-dsh-element-picker';
    const STYLE_ID = 'dsh-browser-element-picker-style';
    const PICK_TIMEOUT_MS = 60000;
    const POLL_MS = 180;

    const zh = {
      'button.label': '选取页面元素',
      'button.title': '选取页面元素，把元素信息填入输入框',
      'button.cancel': '取消选取',
      'picker.hint': '点击选择页面元素 · Esc 取消',
      'status.noPage': '请先在当前浏览器标签打开一个网页',
      'status.noInput': '无法定位当前会话的输入框',
      'status.filled': '已把元素信息填入输入框',
      'status.canceled': '已取消选取',
      'status.timeout': '选取超时',
      'status.failed': '选取失败',
    };
    const en = {
      'button.label': 'Pick page element',
      'button.title': 'Pick an element and insert its details into the composer',
      'button.cancel': 'Cancel pick',
      'picker.hint': 'Click an element · Esc to cancel',
      'status.noPage': 'Open a page in this browser tab first',
      'status.noInput': 'Could not find the composer for this session',
      'status.filled': 'Element details inserted into the composer',
      'status.canceled': 'Selection canceled',
      'status.timeout': 'Picker timed out',
      'status.failed': 'Could not pick element',
    };

    const CROSSHAIR_ICON = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">'
      + '<circle cx="8" cy="8" r="5.1" stroke="currentColor" stroke-width="1.3"/>'
      + '<path d="M8 1.4v2.2M8 12.4v2.2M1.4 8h2.2M12.4 8h2.2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>'
      + '<circle cx="8" cy="8" r="1.3" fill="currentColor"/></svg>';
    const CANCEL_ICON = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">'
      + '<path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';

    const PICKER_TEMPLATE = String.raw`
(() => {
  const RESULT = '__DSH_PICK_RESULT_V1__';
  const HOST_ID = '__dsh_pick_host_v1__';
  try { if (window.__DSH_PICK_CLEANUP_V1__) window.__DSH_PICK_CLEANUP_V1__(); } catch (error) {}
  const stale = document.getElementById(HOST_ID);
  if (stale) stale.remove();
  window[RESULT] = null;
  const host = document.createElement('div');
  host.id = HOST_ID;
  host.style.cssText = 'all:initial;position:fixed;inset:0;z-index:2147483646;pointer-events:none;font:13px/1.4 system-ui,-apple-system,Segoe UI,sans-serif;';
  const box = document.createElement('div');
  box.style.cssText = 'all:initial;position:fixed;z-index:2147483647;pointer-events:none;border:1.5px solid #5b9dff;background:rgba(91,157,255,0.14);box-sizing:border-box;border-radius:2px;display:none;';
  const hud = document.createElement('div');
  hud.textContent = __DSH_HINT__;
  hud.style.cssText = 'all:initial;position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:2147483647;pointer-events:none;background:#111827;color:#f9fafb;padding:8px 14px;border-radius:999px;font:13px/1.4 system-ui,-apple-system,Segoe UI,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.35);white-space:nowrap;';
  host.appendChild(box);
  host.appendChild(hud);
  document.documentElement.appendChild(host);
  let target = null;
  const pickable = (node) => node && node.nodeType === 1 && node !== host && !host.contains(node);
  const blockPage = (event) => {
    event.stopPropagation();
    event.stopImmediatePropagation();
  };
  const blockers = ['mousedown', 'mouseup', 'pointerdown', 'pointerup', 'dblclick', 'contextmenu'];
  for (const name of blockers) window.addEventListener(name, blockPage, true);
  const onMove = (event) => {
    const path = event.composedPath ? event.composedPath() : [event.target];
    const candidate = path.find(pickable);
    if (!candidate) return;
    target = candidate;
    const rect = candidate.getBoundingClientRect();
    box.style.display = 'block';
    box.style.left = rect.left + 'px';
    box.style.top = rect.top + 'px';
    box.style.width = Math.max(0, rect.width) + 'px';
    box.style.height = Math.max(0, rect.height) + 'px';
  };
  const ident = (value) => {
    try { return CSS.escape(String(value)); } catch (error) { return String(value).replace(/[^a-zA-Z0-9_-]/g, '_'); }
  };
  const selectorOf = (el) => {
    if (!el || el.nodeType !== 1) return '';
    if (el.id && document.querySelectorAll('#' + ident(el.id)).length === 1) return '#' + ident(el.id);
    const parts = [];
    let node = el;
    for (let depth = 0; node && node.nodeType === 1 && node !== document.documentElement && depth < 8; depth += 1) {
      let part = node.tagName.toLowerCase();
      const stable = Array.prototype.slice.call(node.classList).filter((name) => name && !/^[0-9]/.test(name)).slice(0, 2);
      if (stable.length) {
        part += stable.map((name) => '.' + ident(name)).join('');
      } else {
        let index = 1;
        let sibling = node;
        while (sibling.previousElementSibling) {
          sibling = sibling.previousElementSibling;
          if (sibling.tagName === node.tagName) index += 1;
        }
        part += ':nth-of-type(' + index + ')';
      }
      parts.unshift(part);
      const parent = node.parentElement;
      if (parent && parent.id && document.querySelectorAll('#' + ident(parent.id)).length === 1) {
        parts.unshift('#' + ident(parent.id));
        break;
      }
      node = parent;
    }
    return parts.join(' > ');
  };
  const reactOf = (el) => {
    let fiberKey;
    try {
      fiberKey = Object.keys(el).find((key) => key.indexOf('__reactFiber$') === 0 || key.indexOf('__reactInternalInstance$') === 0);
    } catch (error) {}
    if (!fiberKey) return null;
    let fiber = el[fiberKey];
    for (let depth = 0; fiber && depth < 8; depth += 1, fiber = fiber.return) {
      const source = fiber._debugSource || fiber.__debugSource;
      if (source) {
        let component;
        try {
          component = fiber.type && (fiber.type.displayName || fiber.type.name);
        } catch (error) {}
        return { file: source.fileName, line: source.lineNumber || undefined, column: source.columnNumber || undefined, component: component || undefined };
      }
    }
    return null;
  };
  const attrsOf = (el) => {
    const out = {};
    const names = ['role', 'aria-label', 'name', 'type', 'placeholder', 'alt', 'href', 'src', 'title', 'data-testid', 'data-test', 'data-cy', 'data-id'];
    for (const name of names) {
      const value = el.getAttribute(name);
      if (value) out[name] = value.length > 120 ? value.slice(0, 120) + '…' : value;
    }
    return out;
  };
  const describe = (el) => {
    const rect = el.getBoundingClientRect();
    const text = (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
    const html = el.outerHTML;
    return {
      page: { title: document.title || '', url: location.href },
      tag: el.tagName.toLowerCase(),
      id: el.id || undefined,
      classes: Array.prototype.slice.call(el.classList).slice(0, 8),
      selector: selectorOf(el),
      text: text ? text.slice(0, 400) : undefined,
      attrs: attrsOf(el),
      html: html.length > 1600 ? html.slice(0, 1600) + '\n<!-- truncated -->' : html,
      rect: { x: Math.round(rect.left), y: Math.round(rect.top), width: Math.round(rect.width), height: Math.round(rect.height) },
      react: reactOf(el),
      viewport: { width: window.innerWidth, height: window.innerHeight }
    };
  };
  const cleanup = () => {
    window.removeEventListener('mousemove', onMove, true);
    window.removeEventListener('click', onClick, true);
    window.removeEventListener('keydown', onKey, true);
    for (const name of blockers) window.removeEventListener(name, blockPage, true);
    if (host.parentNode) host.parentNode.removeChild(host);
    delete window.__DSH_PICK_CLEANUP_V1__;
  };
  const finish = (value) => {
    try {
      window[RESULT] = JSON.stringify(value);
    } catch (error) {
      window[RESULT] = JSON.stringify({ canceled: true });
    }
    cleanup();
  };
  const onClick = (event) => {
    const path = event.composedPath ? event.composedPath() : [event.target];
    const candidate = path.find(pickable) || target;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    finish(candidate ? describe(candidate) : { canceled: true });
  };
  const onKey = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      finish({ canceled: true });
    }
  };
  window.__DSH_PICK_CLEANUP_V1__ = cleanup;
  window.addEventListener('mousemove', onMove, true);
  window.addEventListener('click', onClick, true);
  window.addEventListener('keydown', onKey, true);
  return true;
})()
`;

    function pickerScript(hint) {
      return PICKER_TEMPLATE.replace('__DSH_HINT__', () => JSON.stringify(String(hint || '')));
    }

    function formatElement(result) {
      const page = result.page || {};
      const attrs = result.attrs || {};
      const classes = Array.isArray(result.classes) && result.classes.length ? '.' + result.classes.join('.') : '';
      const identity = String(result.tag || 'element') + (result.id ? '#' + result.id : '') + classes;
      const lines = [];
      lines.push('【内置浏览器元素】');
      lines.push('- 页面：' + (page.title || '(无标题)') + ' — ' + (page.url || ''));
      lines.push('- 元素：`' + identity + '`' + (result.text ? '，文本：' + JSON.stringify(result.text) : ''));
      lines.push('- 选择器：`' + (result.selector || identity) + '`');
      if (result.react && result.react.file) {
        const location = result.react.file + (result.react.line ? ':' + result.react.line : '');
        const component = result.react.component ? '（' + result.react.component + '）' : '';
        lines.push('- 源码：`' + location + '`' + component);
      }
      if (Object.keys(attrs).length > 0) lines.push('- 属性：' + JSON.stringify(attrs));
      if (result.rect) {
        lines.push('- 区域：' + result.rect.x + ',' + result.rect.y + ' ' + result.rect.width + '×' + result.rect.height);
      }
      lines.push('- 说明：元素信息由内置浏览器选取，用于定位并修改对应页面/源码。');
      lines.push('');
      lines.push('```html');
      lines.push(result.html || '');
      lines.push('```');
      return lines.join('\n');
    }

    function pickElement(webview, hint, signal) {
      return new Promise((resolve, reject) => {
        let settled = false;
        let interval = 0;
        let polling = false;
        const started = Date.now();
        const cleanupPage = () => {
          try {
            void webview.executeJavaScript('if (window.__DSH_PICK_CLEANUP_V1__) window.__DSH_PICK_CLEANUP_V1__(); true');
          } catch (error) {}
        };
        const onAbort = () => {
          cleanupPage();
          finish(null, { canceled: true });
        };
        const finish = (error, value) => {
          if (settled) return;
          settled = true;
          if (interval) window.clearInterval(interval);
          if (signal) signal.removeEventListener('abort', onAbort);
          if (error) reject(error);
          else resolve(value);
        };
        if (signal && signal.aborted) {
          finish(null, { canceled: true });
          return;
        }
        if (signal) signal.addEventListener('abort', onAbort, { once: true });
        const poll = () => {
          if (settled || polling) return;
          if (Date.now() - started > PICK_TIMEOUT_MS) {
            cleanupPage();
            finish(new Error('timeout'));
            return;
          }
          polling = true;
          webview.executeJavaScript('window.__DSH_PICK_RESULT_V1__').then((raw) => {
            polling = false;
            if (settled) return;
            if (typeof raw === 'string' && raw.length > 0) {
              try {
                finish(null, JSON.parse(raw));
              } catch (error) {
                finish(error);
              }
            }
          }, (error) => {
            polling = false;
            finish(error);
          });
        };
        webview.executeJavaScript('window.__DSH_PICK_RESULT_V1__ = null; ' + pickerScript(hint) + '; true').then(() => {
          if (settled) {
            cleanupPage();
            return;
          }
          interval = window.setInterval(poll, POLL_MS);
        }, (error) => finish(error));
      });
    }

    function ensureStyle() {
      const existing = document.getElementById(STYLE_ID);
      if (existing) return existing;
      const style = document.createElement('style');
      style.id = STYLE_ID;
      style.textContent = [
        '.dsh-browser-element-picker{display:inline-flex;flex:0 0 auto;align-items:center;justify-content:center;',
        'width:28px;height:28px;padding:0;margin:0;border:0;border-radius:var(--dsw-radius-sm);',
        'color:var(--dsw-alias-label-secondary);background:transparent;cursor:pointer;}',
        '@media (hover:hover){.dsh-browser-element-picker:hover{color:var(--dsw-alias-label-primary);',
        'background:var(--dsw-alias-interactive-bg-hover);}}',
        '.dsh-browser-element-picker[data-picking="true"]{color:var(--dsw-alias-accent);}',
        '.dsh-browser-element-picker svg{display:block;}',
      ].join('');
      document.head.appendChild(style);
      return style;
    }

    function browserForms() {
      const forms = [];
      for (const input of document.querySelectorAll('form input')) {
        const placeholder = input.getAttribute('placeholder') || '';
        if (!/http\(s\)/i.test(placeholder)) continue;
        const form = input.closest('form');
        if (form && !forms.includes(form)) forms.push(form);
      }
      return forms;
    }

    function webviewForForm(form) {
      const root = form.parentElement;
      if (!root) return null;
      const frames = Array.prototype.slice.call(root.querySelectorAll(WEBVIEW_SELECTOR));
      return frames.find((frame) => typeof frame.executeJavaScript === 'function') || frames[0] || null;
    }

    return {
      inject: ['locale', 'sidebarRight', 'sessions', 'conversation'],
      apply(ctx) {
        const priorDispose = window.__DSH_ELEMENT_PICKER_DISPOSE__;
        if (typeof priorDispose === 'function') {
          try {
            priorDispose();
          } catch (error) {}
        }
        const t = (key, params) => {
          try {
            return ctx.locale.bind(NS)(key, params);
          } catch (error) {
            return key;
          }
        };
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'browser-element-picker: locale');
        const sessionIdOf = (button) => {
          try {
            const target = ctx.sidebarRight.commandTarget(button);
            if (target && target.sessionId) return target.sessionId;
          } catch (error) {}
          const owner = button.closest('[data-sidebar-right-session]');
          return owner ? owner.getAttribute('data-sidebar-right-session') : null;
        };
        const inputFor = (button) => {
          const sessionId = sessionIdOf(button);
          if (!sessionId) return undefined;
          const scope = ctx.sessions.scope(sessionId);
          return scope === undefined ? undefined : ctx.conversation.input.for(scope);
        };

        let current = null;
        const buttons = new Set();

        const setPicking = (button, picking) => {
          button.dataset.picking = picking ? 'true' : 'false';
          button.innerHTML = picking ? CANCEL_ICON : CROSSHAIR_ICON;
          button.title = picking ? t('button.cancel') : t('button.title');
          button.setAttribute('aria-label', picking ? t('button.cancel') : t('button.label'));
        };

        const flash = (button, text) => {
          button.title = text;
          window.setTimeout(() => {
            if (button.isConnected && !(current && current.button === button)) button.title = t('button.title');
          }, 3000);
        };

        const pick = async (button) => {
          if (current) {
            if (current.button === button) {
              current.controller.abort();
              return;
            }
            current.controller.abort();
          }
          const form = button.closest('form');
          if (!form) return;
          let input;
          try {
            input = inputFor(button);
          } catch (error) {
            input = undefined;
          }
          const notify = (level, text) => {
            if (input) input.notify(level, text);
            else flash(button, text);
          };
          const webview = webviewForForm(form);
          if (!webview) {
            notify('error', t('status.noPage'));
            return;
          }
          if (!input) {
            flash(button, t('status.noInput'));
            return;
          }
          const controller = new AbortController();
          current = { button, controller };
          setPicking(button, true);
          try {
            const result = await pickElement(webview, t('picker.hint'), controller.signal);
            if (!result || result.canceled) {
              notify('info', t('status.canceled'));
              return;
            }
            const block = formatElement(result);
            const draft = String(input.state.getSnapshot().draft || '').trim();
            input.setDraft(draft ? draft + '\n\n' + block : block);
            try {
              input.focus();
            } catch (error) {}
            notify('info', t('status.filled'));
          } catch (error) {
            if (error && error.message === 'timeout') notify('error', t('status.timeout'));
            else notify('error', t('status.failed', { reason: String((error && error.message) || error) }));
          } finally {
            if (current && current.controller === controller) current = null;
            if (button.isConnected) setPicking(button, false);
          }
        };

        const createButton = () => {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'dsh-browser-element-picker';
          button.setAttribute(BUTTON_FLAG, '');
          button.innerHTML = CROSSHAIR_ICON;
          button.title = t('button.title');
          button.setAttribute('aria-label', t('button.label'));
          button.addEventListener('click', () => { void pick(button); });
          buttons.add(button);
          return button;
        };

        const externalButton = (form) => {
          const direct = Array.prototype.slice.call(form.querySelectorAll(':scope > button'));
          let label;
          try {
            label = ctx.locale.bind('sidebarBrowser')('external');
          } catch (error) {}
          const matched = label === undefined ? undefined : direct.find((button) => button.getAttribute('aria-label') === label);
          return matched || direct[direct.length - 1];
        };

        const sync = () => {
          const seen = new Set();
          for (const form of browserForms()) {
            const external = externalButton(form);
            if (!external) continue;
            let button = form.querySelector('button[' + BUTTON_FLAG + ']');
            if (!button) button = createButton();
            if (external.nextElementSibling !== button) external.insertAdjacentElement('afterend', button);
            if (button.dataset.picking !== 'true') {
              button.title = t('button.title');
              button.setAttribute('aria-label', t('button.label'));
            }
            seen.add(button);
          }
          for (const button of buttons) {
            if (seen.has(button)) continue;
            if (current && current.button === button) current.controller.abort();
            button.remove();
            buttons.delete(button);
          }
        };

        ctx.effect(() => {
          const styleNode = ensureStyle();
          let frame = 0;
          let disposed = false;
          const schedule = () => {
            if (disposed || frame) return;
            frame = window.requestAnimationFrame(() => {
              frame = 0;
              if (!disposed) sync();
            });
          };
          const observer = new MutationObserver(schedule);
          observer.observe(document.body, { childList: true, subtree: true });
          window.addEventListener('resize', schedule);
          const offLocale = ctx.locale.subscribe(schedule);
          const cleanup = () => {
            if (disposed) return;
            disposed = true;
            observer.disconnect();
            window.removeEventListener('resize', schedule);
            offLocale();
            if (frame) window.cancelAnimationFrame(frame);
            if (current) current.controller.abort();
            current = null;
            for (const button of buttons) button.remove();
            buttons.clear();
            if (styleNode.parentNode) styleNode.remove();
            if (window.__DSH_ELEMENT_PICKER_DISPOSE__ === cleanup) delete window.__DSH_ELEMENT_PICKER_DISPOSE__;
          };
          window.__DSH_ELEMENT_PICKER_DISPOSE__ = cleanup;
          sync();
          return cleanup;
        }, 'browser-element-picker: browser toolbar');
      },
    };
  },
});
