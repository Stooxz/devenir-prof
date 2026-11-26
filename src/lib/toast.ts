// Petit message temporaire en bas de l'écran, annoncé aux lecteurs d'écran.
let timer: number | undefined;
export function toast(html: string, ms = 4500) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.className = 'toast';
    el.setAttribute('role', 'status');
    document.body.append(el);
  }
  el.innerHTML = html; // seulement du texte écrit par nous, jamais des données saisies
  el.hidden = false;
  clearTimeout(timer);
  timer = window.setTimeout(() => (el!.hidden = true), ms);
}
