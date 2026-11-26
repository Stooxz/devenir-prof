import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blank, daysUntil, isUrgent, sortByDeadline, summary, toCSV, toBackupJSON, parseBackup, merge, normalize } from '../src/lib/store.ts';

const today = new Date(2027, 3, 1); // 1er avril 2027

test('daysUntil compte les jours calendaires', () => {
  assert.equal(daysUntil('2027-04-01', today), 0);
  assert.equal(daysUntil('2027-04-15', today), 14);
  assert.equal(daysUntil('2027-03-31', today), -1);
  assert.equal(daysUntil('', today), null);
  assert.equal(daysUntil('pas une date', today), null);
});

test('urgent = pas envoyée et moins de 14 jours', () => {
  assert.equal(isUrgent(blank({ formation: 'a', dateLimite: '2027-04-14', statut: 'À préparer' }), today), true);
  assert.equal(isUrgent(blank({ formation: 'a', dateLimite: '2027-04-15', statut: 'À préparer' }), today), false);
  assert.equal(isUrgent(blank({ formation: 'a', dateLimite: '2027-04-05', statut: 'Envoyée' }), today), false);
  assert.equal(isUrgent(blank({ formation: 'a', dateLimite: '2027-03-30', statut: 'À étudier' }), today), false);
});

test('tri : urgentes, à venir, sans date, passées', () => {
  const l = [
    blank({ formation: 'passée', dateLimite: '2027-03-01' }),
    blank({ formation: 'sans date' }),
    blank({ formation: 'loin', dateLimite: '2027-06-01' }),
    blank({ formation: 'urgente', dateLimite: '2027-04-10' }),
    blank({ formation: 'envoyée proche', dateLimite: '2027-04-03', statut: 'Envoyée' }),
  ];
  assert.deepEqual(sortByDeadline(l, today).map(c => c.formation), ['urgente', 'envoyée proche', 'loin', 'sans date', 'passée']);
});

test('résumé en français avec pluriels', () => {
  const l = ['Envoyée', 'Envoyée', 'Envoyée', 'Entretien', 'À préparer'].map(s => blank({ formation: 'x', statut: s as any }));
  assert.equal(summary(l), '3 envoyées, 1 entretien, 1 à préparer');
  assert.equal(summary([]), 'Aucune candidature pour le moment');
});

test('CSV : BOM, points-virgules, guillemets échappés', () => {
  const csv = toCSV([blank({ formation: 'Licence "SDE"; L3', notes: 'ligne1\nligne2' })]);
  assert.ok(csv.startsWith('﻿Formation;'));
  assert.ok(csv.includes('"Licence ""SDE""; L3"'));
  assert.ok(csv.includes('"ligne1\nligne2"'));
});

test('sauvegarde JSON : aller-retour sans perte', () => {
  const l = [blank({ formation: 'A', dateLimite: '2027-05-01', statut: 'Entretien', lien: 'https://exemple.fr' })];
  assert.deepEqual(parseBackup(toBackupJSON(l)), l);
});

test('import : refuse les fichiers invalides, nettoie les champs', () => {
  assert.throws(() => parseBackup('pas du json'), /JSON/);
  assert.throws(() => parseBackup('{"x":1}'), /liste/);
  assert.throws(() => parseBackup('[{"pas":"de formation"}]'), /valable/);
  const c = normalize({ formation: ' L3 ', statut: 'inconnu', dateLimite: '01/05/2027', lien: 'javascript:alert(1)' })!;
  assert.equal(c.formation, 'L3');
  assert.equal(c.statut, 'À étudier');
  assert.equal(c.dateLimite, '');
  assert.equal(c.lien, '');
});

test('fusion : même id remplacé, nouveaux ajoutés, rien supprimé', () => {
  const a = blank({ formation: 'A' }), b = blank({ formation: 'B' });
  const a2 = { ...a, statut: 'Acceptée' as const };
  const m = merge([a, b], [a2, blank({ formation: 'C' })]);
  assert.equal(m.length, 3);
  assert.equal(m.find(x => x.id === a.id)!.statut, 'Acceptée');
});
