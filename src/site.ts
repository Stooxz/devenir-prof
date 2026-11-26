// Date affichée en bas de chaque page. À changer après chaque nouvelle vérification des sources.
export const VERIFIE_LE = '26 novembre 2026';

export const base = import.meta.env.BASE_URL; // « /devenir-prof/ »
export const url = (path = '') => `${base}${path}`;

export const PAGES = [
  { href: '', label: 'Accueil', court: 'Accueil', icon: 'home' },
  { href: 'metier/', label: 'Comprendre le métier', court: 'Métier', icon: 'book' },
  { href: 'parcours/', label: 'Mon parcours après le BTS', court: 'Parcours', icon: 'route' },
  { href: 'postuler/', label: 'Où postuler', court: 'Postuler', icon: 'search' },
  { href: 'calendrier/', label: 'Calendrier 2026-2027', court: 'Calendrier', icon: 'calendar' },
  { href: 'dossier/', label: 'Mon dossier', court: 'Dossier', icon: 'folder' },
  { href: 'candidatures/', label: 'Mes candidatures', court: 'Suivi', icon: 'list' },
  { href: 'sources/', label: 'Sources', court: 'Sources', icon: 'link' },
] as const;

// Onglets du bas sur téléphone ; les autres pages sont dans « Plus ».
export const ONGLETS = ['', 'parcours/', 'postuler/', 'candidatures/'];
