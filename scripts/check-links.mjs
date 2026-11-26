// Vérifie que chaque lien de data/formations.json et data/sources.json répond.
// Usage : npm run check-links
// « ? » = le site bloque les robots (403) ou coupe la connexion : ouvre le lien à la main dans un navigateur.
import fs from 'node:fs';

const read = f => JSON.parse(fs.readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'));
const links = [
  ...read('formations.json').map(f => [f.id, f.lien]),
  ...read('sources.json').flatMap(g => g.liens.map(s => [s.titre, s.url])),
];

const probe = async url => {
  try {
    const r = await fetch(url, { redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0 (link-check)' }, signal: AbortSignal.timeout(25000) });
    return r.status;
  } catch (e) { return e.cause?.code || e.name; }
};

let bad = 0, manual = 0;
for (const [name, url] of links) {
  let status = await probe(url);
  if (typeof status !== 'number' || status === 403 || status === 429) {
    await new Promise(r => setTimeout(r, 3000));
    status = await probe(url);
  }
  const mark = typeof status === 'number' && status < 400 ? 'OK' : (status === 403 || status === 429 || typeof status !== 'number') ? '? ' : 'KO';
  if (mark === 'KO') bad++;
  if (mark === '? ') manual++;
  console.log(`${mark} ${status}  ${name}  ${url}`);
}
console.log(`\n${links.length - bad - manual} OK, ${manual} à vérifier à la main, ${bad} cassé(s) sur ${links.length}`);
process.exit(bad ? 1 : 0);
