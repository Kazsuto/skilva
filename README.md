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

Le détail de chaque skill est dans [`plugins/skilva/docs/`](plugins/skilva/docs/).

## Installation dans Claude Code

Désactiver d'abord les plugins Arsenal d'origine : les deux kits écrivent dans le même `.claude/trace.md`.

```text
/plugin marketplace add <chemin de ce dépôt>
/plugin install skilva@skilva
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
