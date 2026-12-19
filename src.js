import { connectHost } from '@openchamber/sdk';

const host = connectHost();
let preview, currentHtml, theme, lastHeight;

// Runs inside the opaque child. No SDK or host context is passed to it.
function bootstrap() {
  addEventListener('message', event => {
    if (event.source !== parent || event.data?.type !== 'theme') return;
    const root = document.documentElement;
    root.style.colorScheme = root.dataset.theme = event.data.mode;
    for (const [name, value] of Object.entries(event.data.colors)) {
      root.style.setProperty(`--${name}`, value);
    }
  });
  addEventListener('DOMContentLoaded', () => {
    const observer = new ResizeObserver(() => {
      parent.postMessage({ type: 'height', value: document.body.getBoundingClientRect().height }, '*');
    });
    observer.observe(document.body);
    parent.postMessage({ type: 'ready' }, '*');
  });
}

function sendTheme() {
  if (theme) preview?.contentWindow?.postMessage(theme, '*');
}

host.onReady(({ theme: { mode, tokens: t } }) => {
  theme = { type: 'theme', mode, colors: {
    background: t.background, foreground: t.foreground, card: t.elevated,
    border: t.border, primary: t.primary, 'primary-foreground': t.primaryForeground,
    muted: t.mutedSurface, 'muted-foreground': t.muted,
    success: t.successText, warning: t.warningText, destructive: t.errorText
  }};
  sendTheme();
});

addEventListener('message', ({ source, data }) => {
  if (!source || source !== preview?.contentWindow) return;
  if (data?.type === 'ready') sendTheme();
  if (data?.type !== 'height' || !Number.isFinite(data.value)) return;
  const height = Math.min(960, Math.max(24, Math.ceil(data.value)));
  if (height === lastHeight) return;
  lastHeight = height;
  host.setHeight(height).catch(() => { lastHeight = undefined; });
});

host.onBlock(({ args: { html = '' } }) => {
  if (html === currentHtml) return;
  currentHtml = html;
  preview = document.createElement('iframe');
  preview.title = 'HTML preview';
  preview.sandbox = 'allow-scripts';
  preview.referrerPolicy = 'no-referrer';
  preview.srcdoc = `<!doctype html>
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; base-uri 'none'; form-action 'none'">
    <meta http-equiv="x-dns-prefetch-control" content="off">
    <style>body{display:flow-root;margin:0;color:var(--foreground);font:14px/1.5 system-ui}*,*::before,*::after{box-sizing:border-box}button,input,select,textarea{font:inherit}</style>
    <script>(${bootstrap.toString()})()</script>${html}`;
  document.body.replaceChildren(preview);
});
