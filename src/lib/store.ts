// Suivi des candidatures : logique pure (testée dans tests/store.test.ts) + accès au stockage local.
// Rien ne quitte l'appareil : tout est dans localStorage.

export const STATUTS = ['À étudier', 'À préparer', 'Envoyée', 'Entretien', 'Acceptée', "Liste d'attente", 'Refusée'] as const;
export type Statut = (typeof STATUTS)[number];

export interface Candidature {
  id: string;
  formation: string;
  etablissement: string;
  ville: string;
  plateforme: string;
  dateLimite: string; // AAAA-MM-JJ ou ''
  statut: Statut;
  dateEnvoi: string; // AAAA-MM-JJ ou ''
  notes: string;
  lien: string;
  formationId?: string; // id dans data/formations.json si ajoutée depuis la liste
}

export const KEY = 'devenir-prof:candidatures:v1';
export const BACKUP_KEY = 'devenir-prof:derniere-sauvegarde';
const PAS_ENCORE_ENVOYEE: Statut[] = ['À étudier', 'À préparer'];
export const URGENT_JOURS = 14;

export const newId = () => crypto.randomUUID();

/** Jours entre aujourd'hui (minuit local) et une date AAAA-MM-JJ ; null si pas de date. */
export function daysUntil(iso: string, today = new Date()): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((new Date(y, m - 1, d).getTime() - t.getTime()) / 86400000);
}

/** Échéance proche : pas encore envoyée et date limite dans moins de 14 jours (aujourd'hui compris). */
export function isUrgent(c: Candidature, today = new Date()): boolean {
  const n = daysUntil(c.dateLimite, today);
  return n !== null && n >= 0 && n < URGENT_JOURS && PAS_ENCORE_ENVOYEE.includes(c.statut);
}

/** Ordre d'affichage : échéances proches en haut, puis dates à venir, puis sans date, puis dates passées. */
export function sortByDeadline(list: Candidature[], today = new Date()): Candidature[] {
  const rank = (c: Candidature) => {
    const n = daysUntil(c.dateLimite, today);
    if (isUrgent(c, today)) return [0, n!];
    if (n !== null && n >= 0) return [1, n];
    if (n === null) return [2, 0];
    return [3, -n];
  };
  return [...list].sort((a, b) => {
    const [ra, na] = rank(a), [rb, nb] = rank(b);
    return ra - rb || na - nb || a.formation.localeCompare(b.formation, 'fr');
  });
}

export function counts(list: Candidature[]): Record<Statut, number> {
  const c = Object.fromEntries(STATUTS.map(s => [s, 0])) as Record<Statut, number>;
  for (const x of list) c[x.statut]++;
  return c;
}

const LIBELLES: Record<Statut, [string, string]> = {
  'À étudier': ['à étudier', 'à étudier'],
  'À préparer': ['à préparer', 'à préparer'],
  'Envoyée': ['envoyée', 'envoyées'],
  'Entretien': ['entretien', 'entretiens'],
  'Acceptée': ['acceptée', 'acceptées'],
  "Liste d'attente": ["en liste d'attente", "en liste d'attente"],
  'Refusée': ['refusée', 'refusées'],
};

/** « 3 envoyées, 1 entretien, 5 à préparer » (statuts non nuls seulement). */
export function summary(list: Candidature[]): string {
  const c = counts(list);
  const order: Statut[] = ['Envoyée', 'Entretien', 'À préparer', 'À étudier', 'Acceptée', "Liste d'attente", 'Refusée'];
  const parts = order.filter(s => c[s] > 0).map(s => `${c[s]} ${LIBELLES[s][c[s] > 1 ? 1 : 0]}`);
  return parts.length ? parts.join(', ') : 'Aucune candidature pour le moment';
}

const csvCell = (v: string) => (/[";\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

/** CSV séparé par des points-virgules (format attendu par Excel en français), avec BOM UTF-8. */
export function toCSV(list: Candidature[]): string {
  const head = ['Formation', 'Établissement', 'Ville', 'Plateforme', 'Date limite', 'Statut', "Date d'envoi", 'Notes', 'Lien'];
  const rows = list.map(c => [c.formation, c.etablissement, c.ville, c.plateforme, c.dateLimite, c.statut, c.dateEnvoi, c.notes, c.lien]);
  return '﻿' + [head, ...rows].map(r => r.map(csvCell).join(';')).join('\r\n') + '\r\n';
}

export function toBackupJSON(list: Candidature[], now = new Date()): string {
  return JSON.stringify({ app: 'devenir-prof', version: 1, exporteLe: now.toISOString(), candidatures: list }, null, 2);
}

const str = (v: unknown, max = 2000) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const isoOrEmpty = (v: unknown) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '');
const safeUrl = (v: unknown) => (typeof v === 'string' && /^https?:\/\//i.test(v.trim()) ? v.trim() : '');

/** Nettoie une candidature venue de l'extérieur (fichier importé, ancien stockage). */
export function normalize(raw: any): Candidature | null {
  if (!raw || typeof raw !== 'object') return null;
  const formation = str(raw.formation, 300);
  if (!formation) return null;
  return {
    id: str(raw.id, 100) || newId(),
    formation,
    etablissement: str(raw.etablissement, 300),
    ville: str(raw.ville, 100),
    plateforme: str(raw.plateforme, 100),
    dateLimite: isoOrEmpty(raw.dateLimite),
    statut: (STATUTS as readonly string[]).includes(raw.statut) ? raw.statut : 'À étudier',
    dateEnvoi: isoOrEmpty(raw.dateEnvoi),
    notes: str(raw.notes, 5000),
    lien: safeUrl(raw.lien),
    ...(str(raw.formationId, 100) ? { formationId: str(raw.formationId, 100) } : {}),
  };
}

/** Lit un fichier de sauvegarde JSON. Lance une erreur lisible si le fichier n'est pas valable. */
export function parseBackup(text: string): Candidature[] {
  let data: any;
  try { data = JSON.parse(text); } catch { throw new Error("Ce fichier n'est pas un fichier JSON lisible."); }
  const arr = Array.isArray(data) ? data : data?.candidatures;
  if (!Array.isArray(arr)) throw new Error("Ce fichier ne contient pas de liste de candidatures.");
  const list = arr.map(normalize).filter((c): c is Candidature => c !== null);
  if (arr.length && !list.length) throw new Error("Aucune candidature valable dans ce fichier.");
  return list;
}

/** Fusionne une sauvegarde importée : même id → remplacée, sinon ajoutée. Rien n'est supprimé. */
export function merge(current: Candidature[], imported: Candidature[]): Candidature[] {
  const byId = new Map(current.map(c => [c.id, c]));
  for (const c of imported) byId.set(c.id, c);
  return [...byId.values()];
}

export function blank(partial: Partial<Candidature> = {}): Candidature {
  return { id: newId(), formation: '', etablissement: '', ville: '', plateforme: '', dateLimite: '', statut: 'À étudier', dateEnvoi: '', notes: '', lien: '', ...partial };
}

// --- Stockage (navigateur uniquement) ---

export function load(): Candidature[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(raw) ? raw.map(normalize).filter((c): c is Candidature => c !== null) : [];
  } catch { return []; }
}

export function save(list: Candidature[]): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch { return false; }
}

export function lastBackup(): string | null {
  try { return localStorage.getItem(BACKUP_KEY); } catch { return null; }
}

export function markBackup(now = new Date()) {
  try { localStorage.setItem(BACKUP_KEY, now.toISOString()); } catch { /* stockage indisponible */ }
}
