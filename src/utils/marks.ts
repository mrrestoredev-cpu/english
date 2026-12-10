/** Escape HTML, then turn **word** into a highlighted <strong>. */
export function marks(text: string, cls = 'font-black text-brand-700'): string {
  const esc = text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
  return esc.replace(/\*\*(.+?)\*\*/g, `<strong class="${cls}">$1</strong>`);
}
