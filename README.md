# Resizer-

Outils de traitement d’images et de fichiers : redimensionnement, conversion PNG/JPEG/WebP/ICO, découpe en grille, détourage, retouche manuelle, pixel art, archives ZIP, fusion de dossiers et tri de photos. Les jeux existants sont conservés.

[Ouvrir Resizer](https://vms9zfj4c7-alt.github.io/Resizer-/)

L’interface utilise deux thèmes monochromes et une navigation adaptée aux petits écrans. Les couleurs des images, les palettes d’édition et les couleurs nécessaires aux jeux ne sont pas altérées. Les outils de traitement local utilisent les bibliothèques incluses dans `assets/vendor` (licences dans `assets/vendor/licenses`). Les fonctions d’intelligence artificielle nécessitent toujours une connexion et les services externes configurés.

## Développement

Servir ce dossier en HTTP (par exemple `python3 -m http.server 8000`), puis ouvrir `http://localhost:8000`.

Tests des fonctions de validation, de redimensionnement et de traitement des noms de fichiers :
```sh
node --test tests/*.test.js
```
