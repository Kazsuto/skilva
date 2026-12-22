# Skilva

Mon kit de skills pour Claude Code et Codex : neuf skills qui mènent un projet de l'idée au code relu.

## Le nom

**Skilva** = *skill* + *silva*, « forêt » en latin.

Une forêt de skills : chacun est un arbre, qui pousse et se taille séparément, et l'ensemble forme un seul milieu.

## Les skills

| Commande | Rôle |
| --- | --- |
| `/skilva:skilva` | Point d'entrée : choisit le bon skill pour la demande |
| `/skilva:brief` | Définit le produit : besoin, périmètre, tâches |
| `/skilva:propose` | Compare les solutions techniques et en propose une |
| `/skilva:build` | Réalise une demande claire, un brief prêt ou une proposition acceptée |
| `/skilva:review` | Relit le code en profondeur, sans le modifier |
| `/skilva:save` | Sauvegarde où en est la session |
| `/skilva:next` | Montre ce qui reste à faire et comment reprendre |
| `/skilva:nap` | Sauvegarde, vide la session et reprend tout seul (Claude Code) |
| `/skilva:websearch` | Cherche sur le web avec Exa, sources à l'appui |

Dans Codex, les mêmes skills s'appellent avec `$` : `$skilva`, `$build`.

## Le parcours

```text
brief (quoi et pourquoi) -> propose (comment, si le choix est difficile) -> build -> review
```

Chaque étape s'arrête et attend un accord avant la suivante. Une petite demande claire va directement à `build`.

### skilva

Le point d'entrée quand on ne sait pas quel skill prendre. Il choisit le plus court chemin, transmet le contexte d'un skill à l'autre et ne donne jamais un accord à ta place. Il écrit aussi, sur demande, une feuille de route par phases dans `docs/roadmap/<nom>/roadmap.md`.

### brief

Pose les questions que la demande laisse ouvertes, puis écrit `docs/brief/<nom>/brief.md` (besoin, périmètre, critères de réussite) et `tasks.md` (les tâches). Le brief reste un brouillon (`draft`) jusqu'à ton accord, puis devient `ready`. Avec `-a`, aucune question : les réponses recommandées sont prises et notées comme hypothèses.

### propose

Pour une décision coûteuse à défaire : architecture, données, bibliothèque, migration. Compare les solutions, vérifie la documentation à jour, puis écrit `docs/proposals/<numéro>-<nom>/PROPOSAL.md`. `build` ne la réalise qu'une fois acceptée. `--short` et `--full` règlent la longueur.

### build

Réalise la demande, vérifie le résultat en le lançant vraiment, puis fait un commit par tâche.

| Option | Effet |
| --- | --- |
| `-r` | Reprend un travail commencé |
| `--tasks T01,T02` | Se limite à ces tâches |
| `-w` | Travaille dans une copie séparée du projet, pour mener deux chantiers à la fois |
| `--no-push` | Garde les commits sur la machine |
| `--no-commit` | Ni commit ni envoi |

### review

Demande quoi relire et sous quels angles (bugs, sécurité, simplicité, performance). Avec ton accord, lance un lecteur par angle, vérifie chaque problème trouvé, puis écrit un rapport dans `docs/review/`. Chaque point indique le skill qui le corrige. `--again` relance un tour sur un rapport existant. Un fichier `REVIEW.md` à la racine du projet fixe ce qui est grave et ce qu'il faut ignorer.

Dans Claude Code, le lecteur est l'agent `review-reader` : il peut lire les fichiers, mais ni les modifier ni lancer de commande. Dans Codex, c'est un agent ordinaire qui reçoit les mêmes consignes.

### save et next

`save` note où en est la session avant `/clear` : ce qui est fait et vérifié, ce qui reste, la prochaine action, les décisions et les limites. À la session suivante, `next` propose de reprendre, puis liste les briefs, propositions et revues encore ouverts.

Tout est écrit dans `.claude/trace.md`, un fichier privé que Git ignore. Deux automatismes s'en servent : l'un y note les fichiers modifiés après chaque réponse, l'autre rappelle au démarrage ce qui est en attente. Ce dossier se recrée donc tout seul dans chaque projet Git où l'on travaille.

### nap

Enchaîne `save`, `/clear` et la reprise, sans rien demander. Fonctionne dans Claude Code avec Paseo, Herdr ou tmux. Ailleurs, il sauvegarde et indique les deux commandes à taper.

### websearch

Cherche sur le web et cite ses sources. Options : `--deep`, `--code`, `--docs`, `--debug`, `--news`, `--compare`, `--research`, `--similar`. Il faut le serveur Exa, à ajouter une fois dans Claude Code s'il n'est pas déjà connecté :

```bash
claude mcp add --transport http exa https://mcp.exa.ai/mcp
```

## Installation dans Claude Code

Désactiver d'abord les plugins Arsenal d'origine : les deux kits écrivent dans le même `.claude/trace.md`.

```text
/plugin marketplace add <chemin de ce dépôt>
/plugin install skilva@skilva
```

## Installation dans Codex

```bash
codex plugin marketplace add <chemin de ce dépôt>
codex plugin add skilva@skilva
```

## Tests

```bash
python plugins/skilva/tests/test_skilva.py
node --test plugins/skilva/tests/*.test.cjs
```

Sous Windows, 7 tests du réveil automatique de `nap` échouent encore.

## Origine

Skilva part de neuf skills d'[Arsenal](https://github.com/mirkobozzetto/arsenal) v3.1.0, de Mirko Bozzetto, renommés et retravaillés. Le premier commit contient ces skills d'origine, pour pouvoir comparer.

Licence MIT, voir [LICENSE](LICENSE).
