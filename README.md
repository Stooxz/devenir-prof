# Devenir prof des écoles

Site statique (Astro) : le chemin vers le métier de professeure des écoles après un BTS, les formations où postuler, le calendrier, et un suivi des candidatures stocké uniquement sur le téléphone (localStorage). Aucune donnée personnelle dans ce dépôt.

## Modifier le texte d'accueil

Ouvre [`content/accueil.md`](content/accueil.md) sur GitHub, clique sur le crayon, écris ton message (Markdown simple : une ligne vide entre deux paragraphes), puis « Commit changes ». Le site se met à jour tout seul en 1 à 2 minutes.

## Mettre à jour la liste des formations

Tout est dans [`data/formations.json`](data/formations.json). Une formation ressemble à ceci :

```json
{
  "id": "lille-sde",
  "nom": "Licence Sciences de l'éducation et de la formation",
  "etablissement": "Université de Lille",
  "ville": "Villeneuve-d'Ascq",
  "region": "Hauts-de-France",
  "academie": "Lille",
  "niveau": "L3",
  "accesBTS": "au cas par cas",
  "accesDetail": "Ce que dit la page officielle sur l'admission.",
  "plateforme": "eCandidat",
  "periode2027": "À confirmer. En 2026, c'était du 22 avril au 27 mai 2026.",
  "dateLimite": null,
  "lien": "https://…",
  "verifieLe": "2026-11-26"
}
```

- Quand une université publie sa date limite 2027, remplace `null` par la date entre guillemets au format `"2027-05-27"` : la liste est triée par date limite, et la date passe dans le suivi quand on ajoute la formation.
- `accesBTS` vaut `"oui"`, `"au cas par cas"` ou `"non"`. `id` doit rester unique.
- Les dates clés sont dans [`data/calendrier.json`](data/calendrier.json) (`"date"` pour une date confirmée, `"mois"` pour un repère à confirmer), et les sources dans [`data/sources.json`](data/sources.json).
- Après chaque vérification, change la date affichée en bas des pages dans [`src/site.ts`](src/site.ts).

Pour vérifier que tous les liens marchent : `npm install` une fois, puis `npm run check-links`.

## Sur ton ordinateur

```
npm install
npm run dev      # aperçu sur http://localhost:4321/devenir-prof/
npm test         # tests du suivi de candidatures
```

## Mise en ligne

Chaque commit sur `main` publie le site avec GitHub Actions. Une seule fois au départ : sur GitHub, **Settings → Pages → Build and deployment → Source : GitHub Actions**. Le site est ensuite à l'adresse `https://<ton-pseudo>.github.io/devenir-prof/`.

Les notes de recherche (sources, dates de consultation) sont dans [`research/notes.md`](research/notes.md).
