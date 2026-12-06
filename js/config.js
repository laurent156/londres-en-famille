/* Réglages de l'app — à remplir une seule fois. */
window.TRIP_CONFIG = Object.freeze({
  /* Lien de partage de votre carte Google My Maps (voir README, « Carte Google »).
     Collez le lien complet, ex. https://www.google.com/maps/d/edit?mid=XXXXXXXX&usp=sharing
     Vide = l'onglet Carte utilise uniquement la carte hors-ligne. */
  googleMyMapsUrl: '',

  /* Clé gratuite CARTO Basemaps pour le fond « Voyager » de la carte hors-ligne
     (usage non commercial, sans compte) : https://carto.com/basemaps/apikey
     Vide = fond OpenStreetMap. Clé publique par nature : restreignez-la à votre domaine chez CARTO. */
  cartoApiKey: ''
});
