/** Small accessible toast (aria-live region lives in MainLayout). */
let timer: number | undefined;

export function toast(html: string, kind: 'info' | 'success' | 'warning' = 'info', ms = 3200): void {
  const region = document.getElementById('toast-region');
  if (!region) return;
  const colors = {
    info: 'bg-ink-900 text-white',
    success: 'bg-leaf-600 text-white',
    warning: 'bg-tangerine-500 text-white',
  } as const;
  region.innerHTML = `<div class="pointer-events-auto rounded-2xl px-5 py-3 font-bold shadow-card ${colors[kind]}">${html}</div>`;
  window.clearTimeout(timer);
  timer = window.setTimeout(() => (region.innerHTML = ''), ms);
}
