# Londres en Famille — carnet de voyage (14–16 déc. 2026)

Mini web app mobile (PWA), installable sur l'écran d'accueil de l'iPhone et utilisable hors-ligne.
HTML/CSS/JS sans dépendance ni étape de build.

## Lancer & déployer (3 lignes)

1. **En local :** `python3 -m http.server 5173` dans ce dossier, puis ouvrir http://localhost:5173
2. **Déployer en 1 minute :** glisser-déposer ce dossier sur https://app.netlify.com/drop (ou `npx vercel` dans ce dossier).
3. **Sur l'iPhone :** ouvrir l'URL dans Safari → Partager → « Sur l'écran d'accueil ». Ouvrir l'app une fois avec du réseau : elle est ensuite disponible hors-ligne.

## Carte Google (gratuit, sans clé API)

L'onglet Carte affiche Google Maps quand il y a du réseau, et bascule tout seul sur la carte
hors-ligne (Leaflet) sans réseau. Un bouton permet aussi de passer de l'une à l'autre.

Sans réglage, Google Maps montre **un lieu à la fois** : toucher une fiche du carrousel change le lieu affiché.
Pour voir **tous les points du séjour** sur la carte Google, créer une carte Google My Maps (optionnel) :

1. Ouvrir https://www.google.com/maps/d/ → **Créer une carte**.
2. Dans le calque « Calque sans titre » → **Importer** → choisir `google-my-maps/londres-en-famille.kml`.
   - Si tous les points arrivent dans un seul calque : supprimer ce calque, puis **Ajouter un calque → Importer**
     pour chacun des 5 fichiers `google-my-maps/calque-*.kml` (Hôtel, J1, J2, J3, Restos).
3. Nommer la carte (ex. « Londres en Famille »), puis **Partager** → « Tous les utilisateurs disposant du lien peuvent afficher ».
4. Copier le lien de partage et le coller dans `googleMyMapsUrl` dans `js/config.js`, puis redéployer.

Bonus : la carte apparaît aussi dans l'app Google Maps (Enregistrés → Cartes) pour toute la famille.
Pour le guidage sans réseau, télécharger Londres dans Google Maps (« Cartes hors connexion »).

Après une modification des lieux dans `js/data.js`, régénérer les fichiers KML puis les réimporter :

```bash
node scripts/build-kml.js
```

## Carte hors-ligne (Leaflet)

Fond par défaut : OpenStreetMap (gratuit, sans clé). Pour le fond **Carto Voyager**, demander une clé gratuite
(usage non commercial, sans compte) sur https://carto.com/basemaps/apikey puis la coller dans `cartoApiKey`
dans `js/config.js`. Les tuiles déjà affichées restent disponibles hors-ligne : passer la carte en mode
« Hors-ligne » et la parcourir une fois en wifi avant le départ (zones des 3 jours, zooms utiles).

## Structure

| Fichier | Rôle |
|---|---|
| `js/config.js` | **Réglages** : lien de la carte Google My Maps et clé Carto (tous deux optionnels). |
| `js/data.js` | **Tout le contenu** (lieux + coordonnées GPS, programme, restos, infos). |
| `js/app.js` | État, onglets, filtres, étapes cochées (sauvegarde `localStorage`), service worker. |
| `js/ui.js` | Petits composants partagés (icônes, boutons, puces). |
| `js/views/*.js` | Écrans : `programme.js`, `carte.js` (Google Maps + carrousel de fiches), `lists.js` (Restos, Infos). |
| `js/map.js` | Carte hors-ligne (Leaflet, chargé à la demande) : filtres jour/catégorie, tracé du jour, marqueurs reliés au carrousel. |
| `js/places-index.js` | Calcul « lieu → jours, horaires, photo », partagé par la carte et le générateur KML. |
| `js/utils.js` | Liens Google Maps (recherche / itinéraire) et échappement HTML. |
| `scripts/build-kml.js`, `google-my-maps/` | Générateur et fichiers KML à importer dans Google My Maps. |
| `photos/`, `js/photo-credits.js` | Une photo par étape (Wikimedia Commons, licences CC — crédits dans l'onglet Infos). |
| `css/styles.css` | Design « carnet d'hiver » (couleurs en variables en haut du fichier). |
| `sw.js` | Service worker : met le site, les photos, Leaflet et les tuiles vues en cache pour le hors-ligne. |
| `manifest.webmanifest`, `icons/` | Installation sur l'écran d'accueil. |

## Après une modification du contenu

Incrémenter `CACHE_VERSION` dans `sw.js` (ex. `londres-v7` → `londres-v8`) puis redéployer : les téléphones récupèrent
la nouvelle version à la prochaine ouverture avec du réseau (et l'affichent à l'ouverture suivante).

Les étapes cochées restent sur chaque téléphone (elles ne sont pas partagées entre appareils).
