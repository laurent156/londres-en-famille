/* Contenu du carnet — modifiable sans toucher à la logique (js/app.js, js/map.js).
   Les coordonnées GPS [lat, lng] sont stockées ici : aucun appel de géocodage en ligne. */
(function () {
  'use strict';

  /* ---------- Lieux (un marqueur par lieu sur la carte) ----------
     cat : hotel | visite | transport | resto                                   */
  function place(name, lat, lng, cat, query) {
    return Object.freeze({ name: name, coords: [lat, lng], cat: cat, query: query || name + ', London' });
  }

  var PLACES = {
    hotel: place('Mentone Hotel', 51.5264, -0.1256, 'hotel', 'Mentone Hotel, 54-56 Cartwright Gardens, London WC1H 9EL'),

    stPancras: place('St Pancras International', 51.5320, -0.1263, 'transport'),
    tavistock: place('Arrêt Tavistock Square (bus 91)', 51.5246, -0.1286, 'transport', 'Tavistock Square, London WC1H'),
    warrenSt: place('Warren Street (bus 24)', 51.5246, -0.1384, 'transport', 'Warren Street Station, London'),
    embankmentPier: place('Embankment Pier', 51.5072, -0.1225, 'transport'),
    banksidePier: place('Bankside Pier', 51.5079, -0.0991, 'transport'),
    towerHill: place('Tower Hill (bus 15)', 51.5098, -0.0766, 'transport', 'Tower Hill, London'),

    trafalgar: place('Trafalgar Square', 51.5080, -0.1281, 'visite'),
    buckingham: place('Buckingham Palace', 51.5014, -0.1419, 'visite'),
    stJames: place('St James’s Park', 51.5025, -0.1348, 'visite', 'St James\'s Park, London'),
    bigBen: place('Big Ben / Westminster', 51.5007, -0.1246, 'visite', 'Big Ben, London'),
    waterlooBridge: place('Waterloo Bridge', 51.5085, -0.1171, 'visite'),
    coventGarden: place('Covent Garden', 51.5120, -0.1227, 'visite', 'Covent Garden Market, London'),
    nealsYard: place('Neal’s Yard', 51.5145, -0.1262, 'visite', 'Neal\'s Yard, London'),
    outernet: place('Outernet', 51.5162, -0.1302, 'visite'),
    chinatown: place('Chinatown', 51.5114, -0.1314, 'visite', 'Gerrard Street, Chinatown, London'),
    piccadilly: place('Piccadilly Circus', 51.5100, -0.1347, 'visite'),
    regentSt: place('Regent Street (anges)', 51.5115, -0.1404, 'visite', 'Regent Street, London'),
    carnaby: place('Carnaby Street', 51.5133, -0.1389, 'visite'),
    globe: place('Shakespeare’s Globe', 51.5081, -0.0972, 'visite', 'Shakespeare\'s Globe, London'),
    londonBridge: place('London Bridge', 51.5079, -0.0877, 'visite'),
    leadenhall: place('Leadenhall Market', 51.5128, -0.0835, 'visite'),
    garden120: place('The Garden at 120', 51.5118, -0.0814, 'visite', 'The Garden at 120, 120 Fenchurch Street, London'),
    horizon22: place('Horizon 22', 51.5146, -0.0829, 'visite', 'Horizon 22, 22 Bishopsgate, London EC2N 4BQ'),
    tower: place('Tour de Londres', 51.5081, -0.0759, 'visite', 'Tower of London'),
    towerBridge: place('Tower Bridge', 51.5055, -0.0754, 'visite'),
    winterRiver: place('Winter by the River', 51.5050, -0.0810, 'visite', 'Winter by the River, London Bridge City'),
    camdenHigh: place('Camden High Street & Cyberdog', 51.5390, -0.1426, 'visite', 'Camden High Street, London'),
    camdenMarket: place('Camden Lock & Stables Market', 51.5416, -0.1466, 'visite', 'Camden Market, London'),
    regentsCanal: place('Regent’s Canal', 51.5370, -0.1350, 'visite', 'Regent\'s Canal, Camden, London'),
    coalDrops: place('Granary Square / Coal Drops Yard', 51.5364, -0.1258, 'visite', 'Coal Drops Yard, London'),
    platform934: place('Voie 9¾ (King’s Cross)', 51.5320, -0.1240, 'visite', 'Platform 9 3/4, King\'s Cross, London'),
    britishMuseum: place('British Museum', 51.5194, -0.1270, 'visite'),

    southbankMarket: place('Southbank Winter Market', 51.5061, -0.1177, 'resto', 'Southbank Centre Winter Market, London'),
    honestSouthbank: place('Honest Burgers Southbank', 51.5063, -0.1162, 'resto'),
    rfh: place('Royal Festival Hall', 51.5056, -0.1165, 'resto'),
    sevenDialsMarket: place('Seven Dials Market (KERB)', 51.5137, -0.1263, 'resto', 'Seven Dials Market, London'),
    dishoom: place('Dishoom Covent Garden', 51.5124, -0.1269, 'resto'),
    flatIron: place('Flat Iron Covent Garden', 51.5110, -0.1233, 'resto'),
    boroughMarket: place('Borough Market', 51.5055, -0.0910, 'resto'),
    nandos: place('Nando’s Clink Street', 51.5070, -0.0929, 'resto', 'Nando\'s Clink Street, London'),
    pizzaPilgrims: place('Pizza Pilgrims London Bridge', 51.5047, -0.0866, 'resto', 'Pizza Pilgrims London Bridge'),
    cote: place('Côte Brasserie Hay’s Galleria', 51.5056, -0.0836, 'resto', 'Côte Brasserie Hay\'s Galleria, London'),
    marquis: place('The Marquis Cornwallis', 51.5245, -0.1246, 'resto', 'The Marquis Cornwallis, Bloomsbury, London'),
    lamb: place('The Lamb', 51.5229, -0.1189, 'resto', 'The Lamb, Lamb\'s Conduit Street, London'),
    camdenFood: place('Camden Market Street Food', 51.5413, -0.1460, 'resto', 'Camden Market food, London'),
    cheeseBar: place('The Cheese Bar (Camden Stables)', 51.5420, -0.1474, 'resto', 'The Cheese Bar Camden Stables, London'),
    lighterman: place('The Lighterman', 51.5358, -0.1249, 'resto', 'The Lighterman, Granary Square, London'),
    bensCookies: place('Ben’s Cookies Covent Garden', 51.5119, -0.1225, 'resto', 'Ben\'s Cookies Covent Garden, London'),
    crumbs: place('Crumbs & Doilies (Carnaby)', 51.5126, -0.1394, 'resto', 'Crumbs & Doilies, Carnaby, London')
  };

  var CATEGORIES = [
    { id: 'hotel', label: 'Hôtel', color: '#B45309' },
    { id: 'visite', label: 'Visites', color: '#1B4332' },
    { id: 'transport', label: 'Gares & embarcadères', color: '#1E3A5F' },
    { id: 'resto', label: 'Restos', color: '#7F1D1D' }
  ];

  /* ---------- Programme ----------
     place  : lieu principal (bouton Maps)
     places : tous les lieux de l'étape affichés sur la carte (ordre = parcours)
     photo  : fichier dans /photos (sans extension)                            */
  var DAYS = [
    {
      id: 'j1',
      short: 'J1',
      label: 'Lun 14',
      date: '2026-12-14',
      title: 'Westminster & West End',
      cap: 'Buckingham, Big Ben, puis les lumières du West End.',
      steps: [
        { time: '09h00', title: 'Arrivée St Pancras → dépôt valises au Mentone Hotel', transport: ['Eurostar', 'Marche'], note: 'Train à 08h57. Hôtel à 10–15 min à pied. Valises en consigne, on repart léger.', place: 'hotel', places: ['stPancras', 'hotel'], photo: 'eurostar' },
        { time: '09h45', title: 'Bus 91 vers Trafalgar, direction Buckingham', transport: ['Bus 91'], note: 'Arrêt Tavistock Square → Whitehall / Trafalgar Square. Poussette dans l’espace dédié, au milieu du bus.', place: 'tavistock', places: ['tavistock', 'trafalgar'], photo: 'tavistock-square' },
        { time: '10h45', title: 'Buckingham Palace & St James’s Park → Big Ben', transport: ['Marche'], note: 'Si trop de foule à Buckingham, on n’attend pas. Écureuils et pélicans au bord du lac : bon moment pour la sieste poussette.', place: 'stJames', places: ['buckingham', 'stJames', 'bigBen'], photo: 'buckingham' },
        { time: '12h30', title: 'Déjeuner au Southbank Winter Market', transport: ['Marche'], note: 'Chalets en plein air. S’il fait froid, repli au Royal Festival Hall : chauffé, toilettes, ascenseurs.', place: 'southbankMarket', places: ['southbankMarket'], photo: 'southbank' },
        { time: '14h15', title: 'Waterloo Bridge → Covent Garden', transport: ['Marche'], note: 'Belle vue sur la Tamise depuis le pont. À Covent Garden : grand sapin et artistes de rue.', place: 'coventGarden', places: ['waterlooBridge', 'coventGarden'], photo: 'covent-garden' },
        { time: '15h30', title: 'Neal’s Yard, Seven Dials Market, Outernet', transport: ['Marche'], note: 'Photos ados à Neal’s Yard (ruelle étroite : ancre à l’entrée). Seven Dials Market pour le goûter et les toilettes, au chaud.', place: 'nealsYard', places: ['nealsYard', 'sevenDialsMarket', 'outernet'], photo: 'neals-yard' },
        { time: '16h45', title: 'Illuminations : Chinatown, Piccadilly, Regent Street, Carnaby', transport: ['Marche'], note: 'Les anges de Regent Street s’allument à la tombée de la nuit. Trottoirs bondés : poussette devant, un adulte derrière.', place: 'regentSt', places: ['chinatown', 'piccadilly', 'regentSt', 'carnaby'], photo: 'regent-street' },
        { time: '18h15', title: 'Dîner tôt, puis retour à l’hôtel', transport: ['Bus 91', 'Bus 24'], note: 'Bus 91 depuis Covent Garden ou bus 24 jusqu’à Warren Street.', place: 'sevenDialsMarket', places: ['sevenDialsMarket', 'hotel'], photo: 'seven-dials' }
      ]
    },
    {
      id: 'j2',
      short: 'J2',
      label: 'Mar 15',
      date: '2026-12-15',
      title: 'La Tamise & la City',
      cap: 'La Tamise en bateau, puis Tower Bridge illuminé.',
      steps: [
        { time: '09h30', title: 'Bus 91 jusqu’à Trafalgar → Embankment Pier', transport: ['Bus 91', 'Marche'], note: 'Tavistock Square → Trafalgar Square, puis 5 min à pied jusqu’au ponton.', place: 'embankmentPier', places: ['hotel', 'tavistock', 'trafalgar', 'embankmentPier'], photo: 'embankment' },
        { time: '10h30', title: 'Uber Boat : Embankment → Bankside', transport: ['Uber Boat'], note: 'Éviter les pontons de Westminster et de London Bridge City (accès difficile en poussette). Moins de 5 ans gratuit.', place: 'banksidePier', places: ['banksidePier'], photo: 'thames-clippers' },
        { time: '11h15', title: 'Bankside (devant le Globe) → Borough Market', transport: ['Marche'], note: 'Arriver avant le pic de 12h15.', place: 'boroughMarket', places: ['globe', 'boroughMarket'], photo: 'globe' },
        { time: '11h45', title: 'Déjeuner tôt & temps calme', transport: ['Marche'], note: 'On mange avant la foule, puis balade lente pour lancer la sieste poussette.', place: 'boroughMarket', places: ['boroughMarket'], photo: 'borough-market' },
        { time: '13h00', title: 'London Bridge → Leadenhall Market', transport: ['Marche'], note: 'Traversée du pont à pied, puis les halles victoriennes. Compter 20 min jusqu’à Horizon 22.', place: 'leadenhall', places: ['londonBridge', 'leadenhall'], photo: 'leadenhall' },
        { time: '13h30', title: 'Horizon 22 — billets réservés', transport: ['Marche'], note: 'Arrivée entre 13h30 et 13h45 (créneau strict). Billets dans le mail du 7 déc. : montrer le QR à l’entrée. Contrôle de sécurité, ascenseur au 58e étage.', place: 'horizon22', places: ['horizon22'], photo: 'horizon-22' },
        { time: '14h45', title: 'Tour de Londres (extérieur) → Tower Bridge', transport: ['Marche'], note: 'Traversée du pont à pied. Passerelles vitrées en option (payantes).', place: 'towerBridge', places: ['tower', 'towerBridge'], photo: 'tower-of-london' },
        { time: '16h00', title: 'Winter by the River & Hay’s Galleria', transport: ['Marche'], note: 'Tower Bridge s’illumine : le meilleur moment photo de la journée.', place: 'cote', places: ['winterRiver', 'cote'], photo: 'hays-galleria' },
        { time: '17h30', title: 'Retour panoramique ou dîner sur place', transport: ['Bus 15', 'Bus 91'], note: 'Bus 15 de Tower Hill / Monument → Trafalgar (étage du haut !), puis bus 91 vers l’hôtel.', place: 'towerHill', places: ['towerHill', 'trafalgar', 'hotel'], photo: 'bus-15' }
      ]
    },
    {
      id: 'j3',
      short: 'J3',
      label: 'Mer 16',
      date: '2026-12-16',
      title: 'Camden & King’s Cross',
      cap: 'Camden avant la foule, puis départ serein.',
      steps: [
        { time: '09h00', title: 'Check-out & consigne des valises', transport: ['Marche'], note: 'Bien vérifier les chambres (doudou, chargeurs, passeports).', place: 'hotel', places: ['hotel'], photo: 'cartwright-gardens' },
        { time: '09h30', title: 'Bus 24 vers Camden Town', transport: ['Bus 24'], note: 'De Warren Street jusqu’à Camden Town / Camden Market.', place: 'warrenSt', places: ['warrenSt'], photo: 'bus-24' },
        { time: '10h00', title: 'Camden High Street, Cyberdog, Camden Lock & Stables', transport: ['Marche'], note: 'Avant la foule. Cyberdog : musique forte et lumières, à voir selon l’humeur du petit.', place: 'camdenMarket', places: ['camdenHigh', 'camdenMarket'], photo: 'camden-market' },
        { time: '11h45', title: 'Déjeuner à Camden ou bascule vers King’s Cross', transport: ['Marche'], note: 'Si la foule monte, on mange à King’s Cross.', place: 'camdenFood', places: ['camdenFood'], photo: 'camden-lock' },
        { time: '13h00', title: 'Regent’s Canal → Granary Square / Coal Drops Yard', transport: ['Marche', 'Bus 24'], note: 'Photo rapide à la Voie 9¾ seulement si peu d’attente.', place: 'coalDrops', places: ['regentsCanal', 'coalDrops', 'platform934'], photo: 'coal-drops-yard', alt: { label: 'Plan pluie : British Museum (résa gratuite)', place: 'britishMuseum' } },
        { time: '14h30', title: 'Récupération des valises au Mentone Hotel', transport: ['Marche'], note: 'Fin des visites. Dernier passage aux toilettes avant la gare.', place: 'hotel', places: ['hotel'], photo: 'cartwright-gardens' },
        { time: '15h30', title: 'Arrivée St Pancras International', transport: ['Marche', 'Eurostar'], note: 'Présence pour les contrôles Eurostar à 15h49. Départ 17h04, arrivée à Bruxelles-Midi à 20h05.', place: 'stPancras', places: ['stPancras'], photo: 'st-pancras' }
      ]
    }
  ];

  var MOMENTS = [
    { id: 'midi', label: 'Midi' },
    { id: 'soir', label: 'Soir' },
    { id: 'gouter', label: 'Goûter' }
  ];

  /* booking: none | advised | possible | easy */
  var RESTOS = [
    { day: 'j1', moment: 'midi', area: 'Southbank', place: 'southbankMarket', booking: 'none', note: 'Chalets de street-food au bord de la Tamise.' },
    { day: 'j1', moment: 'midi', area: 'Southbank', place: 'honestSouthbank', booking: 'none', note: 'Burgers simples, ça plaît à tout le monde.' },
    { day: 'j1', moment: 'midi', area: 'Southbank', place: 'rfh', booking: 'none', note: 'Grand espace intérieur au chaud pour pique-niquer, avec toilettes.' },

    { day: 'j1', moment: 'soir', area: 'Covent Garden', place: 'sevenDialsMarket', booking: 'none', note: 'Halle couverte, ascenseur : chacun choisit son stand.' },
    { day: 'j1', moment: 'soir', area: 'Covent Garden', place: 'dishoom', booking: 'advised', note: 'Cuisine indienne façon café de Bombay. File d’attente longue sans réservation.' },
    { day: 'j1', moment: 'soir', area: 'Soho', place: 'flatIron', booking: 'none', note: 'Steaks à prix doux, service rapide.' },

    { day: 'j2', moment: 'midi', area: 'Borough', place: 'boroughMarket', booking: 'none', note: 'Y aller avant 12h00.' },
    { day: 'j2', moment: 'midi', area: 'London Bridge', place: 'nandos', booking: 'none', note: 'Valeur sûre avec des ados.' },
    { day: 'j2', moment: 'midi', area: 'London Bridge', place: 'pizzaPilgrims', booking: 'possible', note: 'Pizzas napolitaines, ambiance détendue.' },

    { day: 'j2', moment: 'soir', area: 'Tower Bridge', place: 'cote', booking: 'easy', note: 'Vue sur la Tamise, brasserie française.' },
    { day: 'j2', moment: 'soir', area: 'Bloomsbury', place: 'marquis', booking: 'advised', note: 'Pub à 5 min de l’hôtel.' },
    { day: 'j2', moment: 'soir', area: 'Bloomsbury', place: 'lamb', booking: 'advised', note: 'Pub historique de Lamb’s Conduit Street, près de l’hôtel.' },

    { day: 'j3', moment: 'midi', area: 'Camden', place: 'camdenFood', booking: 'none', note: 'Énorme choix, idéal pour les goûts de chacun.' },
    { day: 'j3', moment: 'midi', area: 'Camden', place: 'cheeseBar', booking: 'advised', note: 'Tout au fromage, petite salle.' },
    { day: 'j3', moment: 'midi', area: 'King’s Cross', place: 'lighterman', booking: 'possible', note: 'Spacieux, facile en poussette.' },

    { day: 'j1', moment: 'gouter', area: 'Covent Garden', place: 'bensCookies', booking: 'none', note: 'Goûter ados : cookies tièdes.' },
    { day: 'j1', moment: 'gouter', area: 'Carnaby', place: 'crumbs', booking: 'none', note: 'Goûter ados : cupcakes.' }
  ];

  var BOOKING_LABELS = {
    none: 'Sans réservation',
    advised: 'Réservation conseillée',
    possible: 'Réservation possible',
    easy: 'Réservation facile'
  };

  var INFOS = {
    hotel: {
      place: 'hotel',
      address: '54-56 Cartwright Gardens, Bloomsbury, London WC1H 9EL'
    },
    trains: [
      { label: 'Aller', date: 'Lun. 14 déc.', from: 'Bruxelles-Midi', dep: '07h56', to: 'St Pancras', arr: '08h57', checkin: '07h06' },
      { label: 'Retour', date: 'Mer. 16 déc.', from: 'St Pancras', dep: '17h04', to: 'Bruxelles-Midi', arr: '20h05', checkin: '15h49' }
    ],
    bus: [
      'Une carte sans contact ou Oyster par personne qui paie (jamais la même carte pour deux personnes).',
      'Valider uniquement à la montée.',
      'Le petit de 2 ans voyage gratuitement.',
      '11–15 ans : réduction « Young Visitor » à charger sur une Oyster.'
    ],
    lines: [
      { line: '91', text: 'Hôtel / Tavistock Sq ↔ Covent Garden / Trafalgar' },
      { line: '24', text: 'Warren St ↔ Camden ou Westminster' },
      { line: '15', text: 'Tower Hill ↔ Trafalgar' },
      { line: '73', text: 'Euston ↔ Oxford Circus' }
    ],
    boat: [
      'Valider à l’entrée ET à la sortie.',
      'Moins de 5 ans gratuit.',
      'Poussette OK à Embankment et Bankside.'
    ],
    planB: [
      { place: 'britishMuseum', note: 'Proche de l’hôtel, gratuit sur réservation.' },
      { place: 'rfh', note: 'Grand espace intérieur chauffé, toilettes.' },
      { place: 'sevenDialsMarket', note: 'Halle couverte, ascenseur, de quoi manger.' }
    ]
  };


  window.TRIP = Object.freeze({
    places: Object.freeze(PLACES),
    categories: CATEGORIES,
    days: DAYS,
    moments: MOMENTS,
    restos: RESTOS,
    bookingLabels: BOOKING_LABELS,
    infos: INFOS
  });
})();
