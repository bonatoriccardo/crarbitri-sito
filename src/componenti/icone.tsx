// Icone a tratto (stile Lucide), decorative: il testo accanto dice già cosa sono.
const base = { width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export const IconaFreccia = ({ className = "size-5" }) => <svg {...base} className={className}><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
export const IconaEsterna = ({ className = "size-4" }) => <svg {...base} className={className}><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>;
export const IconaFischietto = ({ className = "size-7" }) => <svg {...base} className={className}><circle cx="9" cy="14" r="5" /><path d="M13 11l8-4v4l-6 2M9 9V5" /></svg>;
export const IconaScuola = ({ className = "size-7" }) => <svg {...base} className={className}><path d="M2 9l10-5 10 5-10 5z" /><path d="M6 11v5c3 2 9 2 12 0v-5" /></svg>;
export const IconaPersone = ({ className = "size-7" }) => <svg {...base} className={className}><circle cx="9" cy="8" r="3" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 4.5a3 3 0 0 1 0 6M21 20c0-2.6-1.6-4.8-4-5.6" /></svg>;
export const IconaPosta = ({ className = "size-6" }) => <svg {...base} className={className}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>;
export const IconaPunto = ({ className = "size-6" }) => <svg {...base} className={className}><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>;
