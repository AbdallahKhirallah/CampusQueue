export type Lang = 'en' | 'fr'

const en = {
  campusSGW: 'SGW (Downtown)',
  campusLOY: 'Loyola (NDG)',
  campusNameSGW: 'SGW Campus',
  campusNameLOY: 'Loyola Campus',
  refresh: 'Refresh estimates',
  settings: 'Settings',
  back: 'Back',

  timeQuestion: 'How much time do you have until next class?',
  mins: '{n} mins',
  min: '{n} min',
  customTime: 'Set a custom time',
  clearCustom: 'Clear custom time',
  classAt: 'Class at {t}',

  fromPlaceholder: 'Current location',
  toPlaceholder: 'Next class building',
  whereNow: 'Where are you now?',
  whereNext: 'Where is your next class?',
  useLocation: 'Use my current location',
  locating: 'Locating…',
  locatedAt: 'Located near {b}',

  search: 'Search',
  noResults: 'No services match “{q}”',

  open: 'Open',
  closed: 'Closed',
  worstCase: 'Worst case {n} min',
  opensAt: 'Open at {t}',
  opensOn: 'Opens {d} {t}',
  tomorrow: 'tomorrow',
  closesAt: 'Closes at {t}',
  fits: 'Fits',
  maybe: 'Maybe',
  nofit: 'No fit',
  saved: 'Saved',

  refreshed: 'Estimates updated',

  changeLanguage: 'Change language',
  defaultCampus: 'Default campus',
  aboutEstimates: 'About estimates',
  cancel: 'Cancel',
  save: 'Save',
  settingsSaved: 'Settings saved',

  enterTime: 'Enter time',
  modeClock: 'When does your class start? (24 h)',
  modeDuration: 'How long until your class? (hh:mm)',
  hour: 'Hour',
  hours: 'Hours',
  minute: 'Minute',
  minutes: 'Minutes',
  ok: 'OK',
  switchMode: 'Switch input mode',
  errHour: 'Hour must be between 0 and 23',
  errHours: 'Hours must be between 0 and 9',
  errMinute: 'Minutes must be between 0 and 59',
  errPast: 'That time has already passed today',
  errZero: 'Enter at least 1 minute',

  fitsSchedule: 'Fits schedule',
  worstCaseTakes: 'Worst case takes {n} minutes',
  uncertain: 'Uncertain Decision',
  recommending: 'Recommending alternatives',
  uncertainNoAlt: 'Only fits if the wait is short',
  doesntFit: 'Doesn’t fit',
  reasonTooLong: 'Estimated wait time goes past your availability time',
  reasonClosed: 'Closed right now · {when}',
  reasonClosing: 'Closes at {t}, before you would be served',

  timeBreakdown: 'Time Breakdown',
  walkFromTo: 'Walk from {a} to {b}',
  walkTo: 'Walk to {b}',
  estimatedWait: 'Estimated wait',
  serviceTime: 'Service time',
  bestCase: 'Best case',
  worstCaseLabel: 'Worst case',
  minsValue: '{n} mins',
  rangeValue: '{a}-{b} mins',

  aiPrediction: 'AI prediction',
  waitRange: 'Wait {a}-{b} min',
  updatedAgo: 'Updated {n} min ago',
  updatedNow: 'Updated just now',
  byLocation: 'according to location',
  byReports: 'based on student reports',
  howEstimates: 'How estimates work',

  alternatives: 'Alternatives',
  reportWait: 'Report the actual wait',
  saveVisit: 'Save the visit',
  visitSavedBtn: 'Visit saved',
  visitSaved: 'Visit saved',
  visitRemoved: 'Visit removed from saved',

  reportTitle: 'How long did you wait?',
  reportHint: 'Your report helps other students get better estimates at {s}.',
  submit: 'Submit report',
  reportThanks: 'Thanks! The estimate now includes your report',

  estimatesTitle: 'How estimates work',
  estimatesP1:
    'Each estimate adds up the walk from where you are to the service, the predicted wait in line, the time at the counter, and the walk to your next class.',
  estimatesP2:
    'Wait times are predicted from past data for the time of day (lunch hours and class changes are busier) and updated with reports from students on location.',
  estimatesP3:
    '“Fits” means even the worst case gets you to class on time. “Maybe” means only the best case does, so we suggest alternatives. “No fit” means it’s closed or won’t fit.',
  gotIt: 'Got it',

  serviceNotFound: 'Service not found',

  shuttleTitle: 'Shuttle Bus Information',
  rules: 'Rules and Regulations',
  busStops: 'Bus Stops',
  stopSGW: 'Henry F. Hall Building front doors, 1455 De Maisonneuve Blvd. W.',
  stopLOY: 'Loyola Chapel, 7137 Sherbrooke St. W.',
  fallDepartures: 'Fall departure times',
  monThu: 'Monday - Thursday',
  loyDepartures: 'LOY departures',
  sgwDepartures: 'S.G.W Departures',
  lastBus: '* Last departure of the day',
  nextBadge: 'Next',
  shuttleTracker: 'Shuttle tracker',
  trackerNote: 'Live positions (simulated)',
  toLoyola: 'To Loyola',
  toSGW: 'To SGW',
  arrivesIn: 'arrives in {n} min',
  noBuses: 'No shuttles on the road right now.',
  nextDeparture: 'Next departure: {t} from {c}',
  noService: 'No shuttle service right now. Buses run Monday to Thursday, 9:15 to 18:30.',
  rulesItems: [
    'A valid Concordia ID card must be presented when boarding.',
    'The shuttle is reserved for Concordia students, faculty and staff.',
    'Departure times may vary due to traffic and weather.',
    'Food and open drinks are not allowed on board.',
    'Priority seating is reserved for passengers with reduced mobility.',
  ],
  close: 'Close',

  home: 'Home',
  shuttle: 'Shuttle',
  maps: 'Maps',
  viewDetails: 'View details',
  youAreHere: 'You are here',
  nextClass: 'Next class',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  recenter: 'Recenter map',
}

type Dict = typeof en

const fr: Dict = {
  campusSGW: 'SGW (Centre-ville)',
  campusLOY: 'Loyola (NDG)',
  campusNameSGW: 'Campus SGW',
  campusNameLOY: 'Campus Loyola',
  refresh: 'Actualiser les estimations',
  settings: 'Paramètres',
  back: 'Retour',

  timeQuestion: 'Combien de temps avant votre prochain cours ?',
  mins: '{n} min',
  min: '{n} min',
  customTime: 'Choisir une durée',
  clearCustom: 'Effacer la durée',
  classAt: 'Cours à {t}',

  fromPlaceholder: 'Position actuelle',
  toPlaceholder: 'Pavillon du prochain cours',
  whereNow: 'Où êtes-vous ?',
  whereNext: 'Où est votre prochain cours ?',
  useLocation: 'Utiliser ma position actuelle',
  locating: 'Localisation…',
  locatedAt: 'Position : près de {b}',

  search: 'Rechercher',
  noResults: 'Aucun service ne correspond à « {q} »',

  open: 'Ouvert',
  closed: 'Fermé',
  worstCase: 'Pire cas {n} min',
  opensAt: 'Ouvre à {t}',
  opensOn: 'Ouvre {d} {t}',
  tomorrow: 'demain',
  closesAt: 'Ferme à {t}',
  fits: 'Convient',
  maybe: 'Incertain',
  nofit: 'Incompatible',
  saved: 'Enregistré',

  refreshed: 'Estimations mises à jour',

  changeLanguage: 'Changer de langue',
  defaultCampus: 'Campus par défaut',
  aboutEstimates: 'À propos des estimations',
  cancel: 'Annuler',
  save: 'Enregistrer',
  settingsSaved: 'Paramètres enregistrés',

  enterTime: 'Entrer l’heure',
  modeClock: 'À quelle heure commence votre cours ? (24 h)',
  modeDuration: 'Combien de temps avant votre cours ? (hh:mm)',
  hour: 'Heure',
  hours: 'Heures',
  minute: 'Minute',
  minutes: 'Minutes',
  ok: 'OK',
  switchMode: 'Changer le mode de saisie',
  errHour: 'L’heure doit être entre 0 et 23',
  errHours: 'Les heures doivent être entre 0 et 9',
  errMinute: 'Les minutes doivent être entre 0 et 59',
  errPast: 'Cette heure est déjà passée',
  errZero: 'Entrez au moins 1 minute',

  fitsSchedule: 'Convient à votre horaire',
  worstCaseTakes: 'Le pire cas prend {n} minutes',
  uncertain: 'Décision incertaine',
  recommending: 'Alternatives recommandées',
  uncertainNoAlt: 'Convient seulement si l’attente est courte',
  doesntFit: 'Ne convient pas',
  reasonTooLong: 'Le temps d’attente estimé dépasse votre disponibilité',
  reasonClosed: 'Fermé en ce moment · {when}',
  reasonClosing: 'Ferme à {t}, avant que vous soyez servi',

  timeBreakdown: 'Répartition du temps',
  walkFromTo: 'Marche de {a} à {b}',
  walkTo: 'Marche vers {b}',
  estimatedWait: 'Attente estimée',
  serviceTime: 'Temps de service',
  bestCase: 'Meilleur cas',
  worstCaseLabel: 'Pire cas',
  minsValue: '{n} min',
  rangeValue: '{a}-{b} min',

  aiPrediction: 'Prédiction IA',
  waitRange: 'Attente {a}-{b} min',
  updatedAgo: 'Mis à jour il y a {n} min',
  updatedNow: 'Mis à jour à l’instant',
  byLocation: 'selon la position',
  byReports: 'selon les signalements étudiants',
  howEstimates: 'Comment fonctionnent les estimations',

  alternatives: 'Alternatives',
  reportWait: 'Signaler l’attente réelle',
  saveVisit: 'Enregistrer la visite',
  visitSavedBtn: 'Visite enregistrée',
  visitSaved: 'Visite enregistrée',
  visitRemoved: 'Visite retirée',

  reportTitle: 'Combien de temps avez-vous attendu ?',
  reportHint: 'Votre signalement aide les autres étudiants à obtenir de meilleures estimations pour {s}.',
  submit: 'Envoyer',
  reportThanks: 'Merci ! L’estimation inclut maintenant votre signalement',

  estimatesTitle: 'Comment fonctionnent les estimations',
  estimatesP1:
    'Chaque estimation additionne la marche jusqu’au service, l’attente prévue, le temps au comptoir et la marche jusqu’à votre prochain cours.',
  estimatesP2:
    'Les temps d’attente sont prédits à partir des données passées selon l’heure (le midi et les changements de cours sont plus achalandés) et mis à jour avec les signalements des étudiants sur place.',
  estimatesP3:
    '« Convient » signifie que même le pire cas vous laisse arriver à l’heure. « Incertain » signifie que seul le meilleur cas convient : nous suggérons des alternatives. « Incompatible » signifie que c’est fermé ou trop long.',
  gotIt: 'Compris',

  serviceNotFound: 'Service introuvable',

  shuttleTitle: 'Informations sur la navette',
  rules: 'Règles et règlements',
  busStops: 'Arrêts',
  stopSGW: 'Entrée du pavillon Henry-F.-Hall, 1455, boul. De Maisonneuve O.',
  stopLOY: 'Chapelle Loyola, 7137, rue Sherbrooke O.',
  fallDepartures: 'Horaire d’automne',
  monThu: 'Lundi - jeudi',
  loyDepartures: 'Départs LOY',
  sgwDepartures: 'Départs SGW',
  lastBus: '* Dernier départ de la journée',
  nextBadge: 'Prochain',
  shuttleTracker: 'Suivi de la navette',
  trackerNote: 'Positions en direct (simulées)',
  toLoyola: 'Vers Loyola',
  toSGW: 'Vers SGW',
  arrivesIn: 'arrivée dans {n} min',
  noBuses: 'Aucune navette en route pour le moment.',
  nextDeparture: 'Prochain départ : {t} de {c}',
  noService: 'Pas de service en ce moment. La navette circule du lundi au jeudi, de 9 h 15 à 18 h 30.',
  rulesItems: [
    'Une carte d’identité Concordia valide doit être présentée à l’embarquement.',
    'La navette est réservée aux étudiants, professeurs et employés de Concordia.',
    'Les heures de départ peuvent varier selon la circulation et la météo.',
    'La nourriture et les boissons ouvertes sont interdites à bord.',
    'Les places prioritaires sont réservées aux personnes à mobilité réduite.',
  ],
  close: 'Fermer',

  home: 'Accueil',
  shuttle: 'Navette',
  maps: 'Cartes',
  viewDetails: 'Voir les détails',
  youAreHere: 'Vous êtes ici',
  nextClass: 'Prochain cours',
  zoomIn: 'Zoom avant',
  zoomOut: 'Zoom arrière',
  recenter: 'Recentrer la carte',
}

const DICTS: Record<Lang, Dict> = { en, fr }

type StringKey = { [K in keyof Dict]: Dict[K] extends string ? K : never }[keyof Dict]
type ListKey = { [K in keyof Dict]: Dict[K] extends string[] ? K : never }[keyof Dict]

export const makeT = (lang: Lang) => {
  const dict = DICTS[lang]
  const t = (key: StringKey, vars?: Record<string, string | number>) =>
    dict[key].replace(/\{(\w+)\}/g, (_, k: string) => String(vars?.[k] ?? `{${k}}`))
  const list = (key: ListKey) => dict[key]
  return { t, list }
}

export type T = ReturnType<typeof makeT>['t']
