# FloraDesk

FloraDesk est un projet de gestion de pépinière en HTML, CSS et JavaScript natif. Le fichier `plants.json` fourni avec le brief contient l'inventaire de départ.

## Lancer le projet

1. Ouvrir le dossier FloraDesk dans VS Code.
2. Ouvrir un terminal dans ce dossier et lancer ce serveur avec Python 3 :

   ```bash
   python3 -m http.server 8000 --bind 127.0.0.1
   ```

3. Ouvrir [FloraDesk dans le navigateur](http://127.0.0.1:8000).
4. Pour arrêter le serveur, appuyer sur `Ctrl+C` dans le terminal.

Le serveur permet à JavaScript de charger les modules et le fichier `plants.json`. La météo nécessite une connexion Internet.

## Étapes du projet

- [ ] Créer la page responsive et accessible.
- [ ] Charger l'inventaire, afficher les indicateurs et gérer l'ajout, la modification et la suppression.
- [ ] Ajouter la recherche, le filtre, le tri et la météo par ville avec Open-Meteo.
- [ ] Tester les scénarios du brief et compléter le README avec les instructions de lancement et les captures d'écran.

Rendu le vendredi 4 décembre 2026 avant 23 h 59. Soutenance le lundi 7 décembre 2026.
