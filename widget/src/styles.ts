/** Scoped to .hw-root; everything reads the theme variables. */
export const CSS = `
.hw-root{box-sizing:border-box;font-family:var(--hw-font);color:var(--hw-text);background:var(--hw-bg);border:1px solid var(--hw-border);border-radius:var(--hw-radius);padding:16px;max-width:440px;width:100%;font-size:14px;line-height:1.4}
.hw-root *{box-sizing:border-box}
.hw-logo{display:flex;align-items:center;margin-bottom:12px}.hw-logo img{max-height:32px;max-width:160px;display:block}
.hw-tabs{display:flex;gap:4px;background:var(--hw-surface);border-radius:var(--hw-radius);padding:3px;margin-bottom:12px}
.hw-tab{flex:1;border:0;background:transparent;color:var(--hw-muted);padding:8px;border-radius:calc(var(--hw-radius) - 3px);font:inherit;cursor:pointer}
.hw-tab[aria-selected=true]{background:var(--hw-accent);color:var(--hw-accent-text)}
.hw-field{display:block;margin-bottom:12px}
.hw-label{display:block;font-size:12px;color:var(--hw-muted);margin-bottom:4px}
.hw-input,.hw-select,.hw-textarea{width:100%;background:var(--hw-surface);color:var(--hw-text);border:1px solid var(--hw-border);border-radius:calc(var(--hw-radius) - 2px);padding:10px;font:inherit}
.hw-textarea{min-height:64px;resize:vertical}
.hw-input:focus,.hw-select:focus,.hw-textarea:focus,.hw-btn:focus-visible,.hw-tab:focus-visible{outline:2px solid var(--hw-accent);outline-offset:1px}
.hw-row{display:flex;gap:8px;align-items:center}.hw-row>*{flex:1}
.hw-btn{width:100%;border:0;background:var(--hw-accent);color:var(--hw-accent-text);padding:12px;border-radius:calc(var(--hw-radius) - 2px);font:inherit;font-weight:600;cursor:pointer}
.hw-btn[disabled]{opacity:.5;cursor:not-allowed}
.hw-btn-sm{width:auto;padding:6px 10px;font-weight:500}
.hw-chip{border:1px solid var(--hw-border);background:var(--hw-surface);color:var(--hw-text);border-radius:999px;padding:4px 10px;font:inherit;font-size:12px;cursor:pointer;flex:0 0 auto}
.hw-chip[aria-pressed=true]{border-color:var(--hw-accent);color:var(--hw-accent)}
.hw-lines{border:1px solid var(--hw-border);border-radius:calc(var(--hw-radius) - 2px);padding:8px 10px;margin:4px 0 12px}
.hw-line{display:flex;justify-content:space-between;gap:12px;padding:3px 0;font-variant-numeric:tabular-nums}
.hw-line span:first-child{color:var(--hw-muted)}
.hw-muted{color:var(--hw-muted);font-size:12px}
.hw-error{color:var(--hw-danger);font-size:13px;margin:8px 0}
.hw-status{font-size:13px;margin-top:10px;word-break:break-all}
.hw-status a{color:var(--hw-accent)}
.hw-card{background:var(--hw-surface);border:1px solid var(--hw-border);border-radius:calc(var(--hw-radius) - 2px);padding:12px;margin-top:12px}
.hw-card h4{margin:0 0 6px;font-size:14px}
.hw-preview{display:flex;gap:10px;align-items:center;background:var(--hw-surface);border-radius:calc(var(--hw-radius) - 2px);padding:10px;margin-bottom:12px}
.hw-preview img,.hw-preview .hw-ph{width:44px;height:44px;border-radius:50%;object-fit:cover;background:var(--hw-border);flex:0 0 auto}
.hw-badge{display:inline-block;font-size:12px;padding:2px 8px;border-radius:999px;border:1px solid var(--hw-border)}
.hw-badge[data-state=accepted]{border-color:var(--hw-accent);color:var(--hw-accent)}
`;
