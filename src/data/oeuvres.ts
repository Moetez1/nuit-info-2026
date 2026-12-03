import type { Oeuvre } from './types'

/**
 * Collection of the museum.
 * - annee <= 2026: archives (real, verified achievements, with sources).
 * - annee > 2026: souvenirs du futur (fiction, written from 2046 looking back).
 * Sorted by year, ascending.
 */
export const OEUVRES: Oeuvre[] = [
  {
    id: 'microcredit-grameen',
    titre: 'Le microcrédit salué par le prix Nobel de la paix',
    annee: 2006,
    salle: 'solidarite',
    accroche:
      "Prêter quelques dollars à celles et ceux que les banques refusaient : une idée simple, saluée en 2006.",
    notice:
      "En 2006, le prix Nobel de la paix est attribué conjointement à l'économiste bangladais Muhammad Yunus et à la Grameen Bank, la « banque des villages », pour leurs efforts en faveur d'un développement économique et social construit à partir de la base.\n\nL'idée naît après la famine de 1974 au Bangladesh. Muhammad Yunus prête alors 27 dollars, de sa poche, à 42 familles que les banques jugeaient trop pauvres pour emprunter. Elles remboursent. La Grameen Bank prête ensuite à de petits groupes solidaires, surtout à des femmes : en 2007, elles représentent 97 % de ses emprunteurs.\n\nLe microcrédit n'a pas effacé la pauvreté, et il a ses critiques. Mais il a posé autrement une vieille question : à qui fait-on confiance ?",
    lectureFacile:
      "Muhammad Yunus prête un peu d'argent à des personnes pauvres. Les banques refusaient de les aider. En 2006, il reçoit le prix Nobel de la paix.",
    qui: 'Muhammad Yunus et la Grameen Bank',
    dureeMin: 5,
    enfants: false,
    audioDescription: true,
    tactile: false,
    motsCles: ['solidarité', 'pauvreté', 'économie', 'femmes', 'prix nobel'],
    icone: 'HandHeart',
    sources: [
      {
        titre: 'The Nobel Peace Prize 2006 (NobelPrize.org)',
        url: 'https://www.nobelprize.org/prizes/peace/2006/summary/',
      },
      { titre: 'Grameen Bank (Wikipédia)', url: 'https://fr.wikipedia.org/wiki/Grameen_Bank' },
    ],
    nettete: null,
  },
  {
    id: 'foldit-joueurs-proteine',
    titre: 'Des joueurs en ligne résolvent une énigme de biologie',
    annee: 2011,
    salle: 'savoirs',
    accroche:
      "Une énigme résistait aux chercheurs depuis plus de dix ans. Des joueurs l'ont résolue en trois semaines.",
    notice:
      "Foldit est un jeu en ligne créé à l'université de Washington et ouvert au public en 2008. On y plie des protéines virtuelles comme on manipule un casse-tête en trois dimensions : le pliage le plus juste rapporte le plus de points.\n\nUn jour, l'équipe soumet aux joueurs une vraie énigme : la forme d'une protéase, une enzyme d'un virus qui provoque un sida chez le singe. Depuis plus de dix ans, les méthodes habituelles échouaient. En trois semaines, les joueurs proposent des modèles assez précis pour que les chercheurs déterminent enfin sa structure.\n\nEn septembre 2011, l'article scientifique paraît avec deux équipes de joueurs parmi ses auteurs. Cette structure pourrait aider à concevoir des médicaments contre les rétrovirus, dont celui du sida humain.",
    lectureFacile:
      "Foldit est un jeu sur ordinateur. Des joueurs ont aidé des savants à comprendre la forme d'une molécule. Ils ont trouvé en trois semaines.",
    qui: "Les joueurs de Foldit et l'université de Washington",
    dureeMin: 6,
    enfants: true,
    audioDescription: true,
    tactile: true,
    motsCles: ['science participative', 'jeu vidéo', 'biologie', 'numérique', 'enfants'],
    icone: 'Puzzle',
    sources: [
      { titre: 'Foldit (Wikipédia)', url: 'https://fr.wikipedia.org/wiki/Foldit' },
      {
        titre: 'Online gamers take three weeks to solve structure of retroviral protease (GEN)',
        url: 'https://www.genengnews.com/news/online-gamers-take-three-weeks-to-solve-structure-of-retroviral-protease-that-has-eluded-scientists-for-10-years/',
      },
    ],
    nettete: null,
  },
  {
    id: 'boson-de-higgs',
    titre: 'Le boson de Higgs, enfin observé',
    annee: 2012,
    salle: 'savoirs',
    accroche:
      "Imaginée en 1964, une particule clé de la physique est observée au CERN le 4 juillet 2012.",
    notice:
      "Le 4 juillet 2012, au CERN, près de Genève, les équipes des expériences ATLAS et CMS annoncent la découverte d'une nouvelle particule. Elle est née dans le Grand collisionneur de hadrons, le LHC, un anneau souterrain de 27 kilomètres où des protons se percutent à très haute énergie.\n\nCette particule, le boson de Higgs, avait été imaginée dès 1964 par plusieurs physiciens, dont Robert Brout, François Englert et Peter Higgs. Elle signale un champ invisible qui donne leur masse à des particules élémentaires comme les électrons. Elle est si rare qu'elle n'apparaît qu'environ une fois sur un milliard de collisions.\n\nIl aura fallu près de cinquante ans d'attente et le travail de milliers de personnes. En 2013, François Englert et Peter Higgs reçoivent le prix Nobel de physique.",
    lectureFacile:
      "Le boson de Higgs est une toute petite particule. Des savants l'avaient imaginée en 1964. On l'a enfin observée en 2012, dans une immense machine.",
    qui: 'Les collaborations ATLAS et CMS au CERN',
    dureeMin: 8,
    enfants: false,
    audioDescription: false,
    tactile: false,
    motsCles: ['physique', 'particules', 'cern', 'science', 'matière'],
    icone: 'Atom',
    sources: [
      { titre: 'Le boson de Higgs (CERN)', url: 'https://home.cern/science/physics/higgs-boson' },
      { titre: 'Boson de Higgs (Wikipédia)', url: 'https://fr.wikipedia.org/wiki/Boson_de_Higgs' },
    ],
    nettete: null,
  },
  {
    id: 'crispr-cas9',
    titre: 'CRISPR-Cas9, des ciseaux pour corriger les gènes',
    annee: 2012,
    salle: 'corps',
    accroche:
      "En étudiant comment une bactérie se défend contre les virus, deux chercheuses ont mis au point un outil pour modifier l'ADN.",
    notice:
      "Certaines bactéries gardent en mémoire des morceaux d'ADN des virus qui les ont attaquées. Grâce à cette mémoire, une protéine, Cas9, reconnaît l'intrus et coupe son ADN. C'est ce système de défense qu'étudie la microbiologiste française Emmanuelle Charpentier.\n\nAvec la biochimiste américaine Jennifer Doudna, elle montre en 2012, dans la revue Science, que l'on peut programmer ces « ciseaux moléculaires » pour couper l'ADN à l'endroit choisi. La technique se répand très vite dans les laboratoires du monde entier.\n\nEn 2020, les deux chercheuses reçoivent le prix Nobel de chimie. En 2023, un premier traitement fondé sur cette technique est autorisé contre la drépanocytose, une maladie du sang. Ses usages soulèvent aussi des questions éthiques, débattues publiquement.",
    lectureFacile:
      "Les gènes sont comme le mode d'emploi de notre corps. Deux chercheuses ont inventé un outil pour corriger ce mode d'emploi. Il aide déjà à soigner une maladie du sang.",
    qui: 'Emmanuelle Charpentier et Jennifer Doudna',
    dureeMin: 8,
    enfants: false,
    audioDescription: true,
    tactile: true,
    motsCles: ['génétique', 'santé', 'adn', 'médecine', 'prix nobel'],
    icone: 'Dna',
    sources: [
      {
        titre: 'The Nobel Prize in Chemistry 2020 (NobelPrize.org)',
        url: 'https://www.nobelprize.org/prizes/chemistry/2020/summary/',
      },
      { titre: 'CRISPR-Cas9 (Wikipédia)', url: 'https://fr.wikipedia.org/wiki/CRISPR-Cas9' },
    ],
    nettete: null,
  },
  {
    id: 'cartographie-haiyan',
    titre: 'Cartographier à distance après le typhon Haiyan',
    annee: 2013,
    salle: 'solidarite',
    accroche:
      "Depuis 82 pays, des bénévoles dessinent en ligne les rues et les maisons des Philippines pour guider les secours.",
    notice:
      "Le 8 novembre 2013, le typhon Haiyan frappe les Philippines. Dès la veille, des bénévoles d'OpenStreetMap, la carte libre du monde que chacun peut modifier, commencent à dessiner la ville de Tacloban à partir d'images satellites.\n\nL'équipe humanitaire d'OpenStreetMap coordonne l'effort. En un mois, plus de 1 600 bénévoles ajoutent ou corrigent plus de 4,5 millions d'éléments, routes et bâtiments. Début 2014, on compte 1 670 contributeurs venus de 82 pays. Presque chaque bâtiment de Tacloban figure sur la carte.\n\nLa Croix-Rouge et d'autres organisations impriment ces cartes en grand format pour leurs équipes sur le terrain. Pas besoin d'être sur place pour aider : un ordinateur, une connexion et un peu de temps suffisent.",
    lectureFacile:
      "En 2013, une tempête très forte frappe les Philippines. Des bénévoles du monde entier dessinent des cartes sur Internet. Les secours utilisent ces cartes pour aider les habitants.",
    qui: "Les bénévoles d'OpenStreetMap et l'équipe humanitaire HOT",
    dureeMin: 4,
    enfants: true,
    audioDescription: true,
    tactile: true,
    motsCles: ['cartographie', 'bénévoles', 'humanitaire', 'numérique', 'solidarité'],
    icone: 'Map',
    sources: [
      {
        titre: "Typhoon Haiyan, la réponse d'OpenStreetMap (wiki OpenStreetMap)",
        url: 'https://wiki.openstreetmap.org/wiki/Typhoon_Haiyan',
      },
    ],
    nettete: null,
  },
  {
    id: 'philae-comete',
    titre: 'Philae se pose sur une comète',
    annee: 2014,
    salle: 'ciel',
    accroche:
      "Après dix ans de voyage, un petit robot européen se pose pour la première fois sur le noyau d'une comète.",
    notice:
      "Parti de la Terre en mars 2004 avec la sonde Rosetta de l'Agence spatiale européenne, Philae voyage plus de dix ans. Le 12 novembre 2014, à 510 millions de kilomètres de nous, il se pose sur la comète 67P/Tchourioumov-Guérassimenko : c'est le premier atterrissage contrôlé sur un noyau de comète.\n\nRien ne se passe comme prévu. Les harpons ne se déploient pas, le robot rebondit deux fois et s'immobilise à l'ombre d'une paroi, loin du site choisi. Il travaille environ soixante heures, envoie les premières images prises depuis la surface d'une comète, puis s'endort faute d'énergie.\n\nSur cette comète, ce robot d'une centaine de kilos pèse autant qu'un objet d'un gramme sur Terre. En septembre 2016, Rosetta le retrouve, couché sur le côté dans une fissure.",
    lectureFacile:
      "Philae est un petit robot. Il a voyagé dix ans dans l'espace. En 2014, il se pose sur une comète, pour la première fois.",
    qui: "L'Agence spatiale européenne et ses partenaires",
    dureeMin: 10,
    enfants: true,
    audioDescription: true,
    tactile: true,
    motsCles: ['espace', 'comète', 'robot', 'europe', 'enfants'],
    icone: 'Satellite',
    sources: [
      {
        titre: "Touchdown! Rosetta's Philae probe lands on comet (ESA)",
        url: 'https://www.esa.int/Science_Exploration/Space_Science/Rosetta/Touchdown!_Rosetta_s_Philae_probe_lands_on_comet',
      },
      {
        titre: 'Philae (atterrisseur) (Wikipédia)',
        url: 'https://fr.wikipedia.org/wiki/Philae_(atterrisseur)',
      },
    ],
    nettete: null,
  },
  {
    id: 'accord-de-paris',
    titre: "L'accord de Paris sur le climat",
    annee: 2015,
    salle: 'planete',
    accroche:
      "Le 12 décembre 2015, presque tous les pays du monde adoptent un but commun : limiter le réchauffement de la planète.",
    notice:
      "Le 12 décembre 2015, à la fin de la COP21 au Bourget, près de Paris, l'accord de Paris est adopté par consensus. Il a été négocié par 196 parties : des États du monde entier et l'Union européenne.\n\nSon objectif : contenir le réchauffement de la planète bien en dessous de 2 °C par rapport à l'époque préindustrielle, et poursuivre les efforts pour le limiter à 1,5 °C. Chaque pays fixe lui-même sa contribution et doit la renouveler tous les cinq ans, avec une ambition plus forte que la précédente.\n\nL'accord entre en vigueur dès le 4 novembre 2016. Il ne suffit pas à lui seul : tout dépend de ce que chaque pays fait ensuite. Mais il a donné au monde une boussole commune.",
    lectureFacile:
      "En 2015, presque tous les pays se mettent d'accord à Paris. Ils promettent de limiter le réchauffement de la Terre. Chaque pays doit faire des efforts.",
    qui: 'Les 196 parties réunies à la COP21',
    dureeMin: 7,
    enfants: false,
    audioDescription: false,
    tactile: false,
    motsCles: ['climat', 'réchauffement', 'diplomatie', 'planète', 'cop21'],
    icone: 'Globe',
    sources: [
      {
        titre: 'Accord de Paris sur le climat (Wikipédia)',
        url: 'https://fr.wikipedia.org/wiki/Accord_de_Paris_sur_le_climat',
      },
      { titre: "L'Accord de Paris (Nations unies)", url: 'https://www.un.org/fr/climatechange/paris-agreement' },
    ],
    nettete: null,
  },
  {
    id: 'ondes-gravitationnelles',
    titre: 'Les ondes gravitationnelles enfin captées',
    annee: 2015,
    salle: 'ciel',
    accroche:
      "À 1,3 milliard d'années-lumière, deux trous noirs fusionnent. Leur vibration atteint la Terre le 14 septembre 2015.",
    notice:
      "En 1916, Albert Einstein prédit que l'espace lui-même peut onduler, comme la surface d'un lac où l'on jette une pierre. Ces ondes gravitationnelles sont si faibles qu'il faudra presque un siècle pour en capter une.\n\nLe 14 septembre 2015, les deux détecteurs américains LIGO enregistrent un signal d'environ deux dixièmes de seconde. Il provient de la fusion de deux trous noirs, de 36 et 29 fois la masse du Soleil, à quelque 1,3 milliard d'années-lumière. Les équipes de LIGO et de Virgo, le détecteur européen installé près de Pise, l'annoncent ensemble le 11 février 2016.\n\nUne nouvelle façon d'explorer l'Univers commence : non plus seulement en le regardant, mais en l'écoutant. En 2017, Rainer Weiss, Barry Barish et Kip Thorne reçoivent le prix Nobel de physique.",
    lectureFacile:
      "Deux trous noirs se sont rencontrés très loin de nous. Cela a fait vibrer l'espace. En 2015, des machines très sensibles ont capté cette vibration.",
    qui: 'Les collaborations LIGO et Virgo',
    dureeMin: 8,
    enfants: false,
    audioDescription: true,
    tactile: true,
    motsCles: ['espace', 'trous noirs', 'physique', 'einstein', 'univers'],
    icone: 'Orbit',
    sources: [{ titre: 'GW150914 (Wikipédia)', url: 'https://fr.wikipedia.org/wiki/GW150914' }],
    nettete: null,
  },
  {
    id: 'couche-ozone-guerison',
    titre: "La couche d'ozone commence à guérir",
    annee: 2016,
    salle: 'planete',
    accroche:
      "En renonçant ensemble à certains gaz, les pays du monde ont permis au trou de la couche d'ozone de se résorber peu à peu.",
    notice:
      "Haut dans le ciel, la couche d'ozone filtre une partie dangereuse des rayons du Soleil. Au milieu des années 1980, on constate qu'elle s'amincit fortement au-dessus de l'Antarctique, à cause de gaz appelés CFC, utilisés alors dans les réfrigérateurs et les aérosols.\n\nEn 1987, presque tous les pays signent le protocole de Montréal pour bannir ces gaz. Le 30 juin 2016, une équipe menée par la chimiste Susan Solomon publie dans la revue Science les premiers signes de guérison : en septembre, le trou a rétréci de plus de 4 millions de kilomètres carrés depuis 2000.\n\n« Nous voyons la planète répondre », résume-t-elle. Si aucune grande éruption volcanique ne vient perturber cette lente guérison, le trou devrait se refermer vers le milieu du siècle.",
    lectureFacile:
      "La couche d'ozone protège la Terre des rayons du Soleil. Des gaz l'avaient abîmée. Les pays ont interdit ces gaz, et elle se répare.",
    qui: "Les pays du protocole de Montréal et l'équipe de Susan Solomon",
    dureeMin: 5,
    enfants: true,
    audioDescription: true,
    tactile: false,
    motsCles: ['climat', 'atmosphère', 'ozone', 'planète', 'pollution'],
    icone: 'Sun',
    sources: [
      {
        titre: 'Scientists observe first signs of healing in the Antarctic ozone layer (MIT News)',
        url: 'https://news.mit.edu/2016/signs-healing-antarctic-ozone-layer-0630',
      },
      {
        titre: "Trou dans la couche d'ozone (Wikipédia)",
        url: 'https://fr.wikipedia.org/wiki/Trou_dans_la_couche_d%27ozone',
      },
    ],
    nettete: null,
  },
  {
    id: 'image-trou-noir',
    titre: "La première image d'un trou noir",
    annee: 2019,
    salle: 'ciel',
    accroche:
      "Huit radiotélescopes répartis sur la planète ont travaillé ensemble comme un seul télescope, grand comme la Terre.",
    notice:
      "Le 10 avril 2019, une image fait le tour du monde : un anneau lumineux, coloré en orange, autour d'une tache sombre. C'est le trou noir géant situé au cœur de la galaxie Messier 87, à quelque 55 millions d'années-lumière de nous. Sa masse équivaut à 6,5 milliards de fois celle du Soleil.\n\nAucun télescope seul n'aurait pu la prendre. En 2017, huit radiotélescopes répartis sur la planète observent ensemble la même région du ciel. Leurs données, combinées, forment un télescope virtuel de la taille de la Terre. Plus de 200 chercheurs ont participé à cet exploit, au sein de la collaboration Event Horizon Telescope.\n\nCe que l'on voit n'est pas le trou noir lui-même, qui n'émet aucune lumière, mais la matière brûlante qui tourne autour de lui.",
    lectureFacile:
      "Un trou noir est un objet de l'espace qui avale même la lumière. En 2019, des savants montrent sa première photo. On voit un anneau de lumière autour d'une tache noire.",
    qui: 'La collaboration Event Horizon Telescope',
    dureeMin: 7,
    enfants: true,
    audioDescription: true,
    tactile: true,
    motsCles: ['espace', 'trou noir', 'astronomie', 'télescope', 'univers'],
    icone: 'Telescope',
    sources: [
      {
        titre: "Les astronomes capturent la toute première image d'un trou noir (ESO)",
        url: 'https://www.eso.org/public/france/news/eso1907/',
      },
      { titre: 'M87* (Wikipédia)', url: 'https://fr.wikipedia.org/wiki/M87%2A' },
    ],
    nettete: null,
  },
  {
    id: 'afrique-sans-polio',
    titre: "L'Afrique libérée de la poliomyélite sauvage",
    annee: 2020,
    salle: 'corps',
    accroche:
      "En 1996, la polio paralysait environ 75 000 enfants par an en Afrique. En 2020, le virus sauvage y a disparu.",
    notice:
      "La poliomyélite est causée par un virus qui peut paralyser à vie, surtout les jeunes enfants. En 1996, elle paralysait encore environ 75 000 enfants chaque année sur le continent africain. Cette année-là, Nelson Mandela lance, avec le soutien du Rotary, une grande campagne pour chasser la polio d'Afrique.\n\nPendant plus de vingt ans, des vaccinateurs vont de village en village, certains au péril de leur vie. Le dernier cas dû au virus sauvage est détecté au Nigeria en 2016. Le 25 août 2020, après quatre années sans aucun cas, une commission indépendante certifie que les 47 pays de la région africaine de l'OMS en sont libérés.\n\nLe combat n'est pas terminé : d'autres formes du virus circulent encore. Mais c'est une immense victoire de la vaccination.",
    lectureFacile:
      "La polio est une maladie qui peut empêcher de marcher. Grâce aux vaccins, elle a disparu d'Afrique en 2020. Beaucoup de soignants ont vacciné les enfants.",
    qui: "Les vaccinateurs africains, l'OMS et le Rotary",
    dureeMin: 5,
    enfants: true,
    audioDescription: true,
    tactile: false,
    motsCles: ['santé', 'vaccin', 'afrique', 'enfants', 'maladie'],
    icone: 'Syringe',
    sources: [
      {
        titre: 'Africa eradicates wild poliovirus (OMS Afrique)',
        url: 'https://www.afro.who.int/news/africa-eradicates-wild-poliovirus',
      },
    ],
    nettete: null,
  },
  {
    id: 'vaccin-paludisme',
    titre: 'Un premier vaccin contre le paludisme',
    annee: 2021,
    salle: 'corps',
    accroche:
      "Le 6 octobre 2021, l'OMS recommande pour la première fois un vaccin contre le paludisme pour les jeunes enfants.",
    notice:
      "Le paludisme est transmis par la piqûre de certains moustiques. En 2021, il tue chaque année plus de 260 000 enfants africains de moins de cinq ans. Pendant longtemps, aucun vaccin contre ce parasite n'était recommandé à grande échelle.\n\nLe 6 octobre 2021, l'Organisation mondiale de la santé recommande d'utiliser largement le vaccin RTS,S chez les enfants d'Afrique subsaharienne et des autres régions très exposées. Elle s'appuie sur un programme pilote mené depuis 2019 au Ghana, au Kenya et au Malawi, qui a déjà touché plus de 900 000 enfants. Le vaccin se donne en quatre doses, à partir de cinq mois.\n\nIl ne protège pas totalement : il réduit d'environ 30 % les formes graves. Mais ajouté aux moustiquaires et aux traitements, il pourrait sauver des dizaines de milliers de jeunes vies chaque année.",
    lectureFacile:
      "Le paludisme est une maladie donnée par des moustiques. Elle touche beaucoup d'enfants en Afrique. En 2021, un vaccin est enfin recommandé pour les protéger.",
    qui: "L'OMS, les chercheurs et les soignants du Ghana, du Kenya et du Malawi",
    dureeMin: 6,
    enfants: false,
    audioDescription: true,
    tactile: false,
    motsCles: ['santé', 'vaccin', 'paludisme', 'afrique', 'enfants'],
    icone: 'Shield',
    sources: [
      {
        titre: 'WHO recommends groundbreaking malaria vaccine for children at risk (OMS)',
        url: 'https://www.who.int/news/item/06-10-2021-who-recommends-groundbreaking-malaria-vaccine-for-children-at-risk',
      },
    ],
    nettete: null,
  },
  {
    id: 'traite-haute-mer',
    titre: 'Un traité pour protéger la haute mer',
    annee: 2023,
    salle: 'planete',
    accroche:
      "Les deux tiers de l'océan n'appartiennent à aucun pays. En 2023, le monde adopte un traité pour y protéger la vie marine.",
    notice:
      "Au-delà des eaux placées sous l'autorité de chaque pays commence la haute mer. Elle couvre les deux tiers de l'océan et près de la moitié de la surface du globe. Aucun État n'y possède de droits souverains, et jusque-là, aucun cadre commun ne permettait d'y créer des aires marines protégées.\n\nLe 19 juin 2023, au siège des Nations unies à New York, les pays adoptent un accord pour y préserver la biodiversité. Il permet de créer des aires marines protégées en haute mer, impose des études d'impact avant les activités risquées et prévoit un partage équitable des bénéfices tirés des ressources génétiques marines.\n\nLe 19 septembre 2025, le seuil de 60 ratifications est atteint. Le traité entre en vigueur le 17 janvier 2026 : une étape vers l'objectif de protéger 30 % de l'océan d'ici 2030.",
    lectureFacile:
      "La haute mer est la partie de l'océan loin des côtes. Elle n'appartient à aucun pays. Depuis 2026, un traité aide à protéger les animaux et les plantes qui y vivent.",
    qui: 'Les États membres des Nations unies',
    dureeMin: 5,
    enfants: false,
    audioDescription: false,
    tactile: false,
    motsCles: ['océan', 'biodiversité', 'mer', 'planète', 'protection'],
    icone: 'Waves',
    sources: [
      {
        titre: "L'accord des Nations unies sur la haute mer, BBNJ (ministère de la Mer)",
        url: 'https://www.mer.gouv.fr/laccord-des-nations-unies-sur-la-haute-mer-bbnj',
      },
      {
        titre: 'High Seas Treaty achieves milestone of 60 ratifications (UICN)',
        url: 'https://iucn.org/press-release/202509/high-seas-treaty-achieves-milestone-60-ratifications-paving-way-ocean',
      },
    ],
    nettete: null,
  },

  // Souvenirs du futur (fiction): 2027 to 2046.
  {
    id: 'bibliotheque-des-voix',
    titre: 'La bibliothèque des voix',
    annee: 2027,
    salle: 'savoirs',
    accroche:
      "Des locuteurs de langues menacées enregistrent leurs mots, leurs chants et leurs histoires dans une archive ouverte à tous.",
    notice:
      "Ce souvenir-là est encore net. En 2027, des linguistes, des écoles et des milliers de locuteurs de langues rares ouvrent ensemble « la bibliothèque des voix », une archive libre et gratuite. Une grand-mère y raconte un conte, un pêcheur y nomme les vents, des enfants y chantent une comptine que personne n'avait jamais écrite.\n\nChaque enregistrement est accompagné d'une transcription, d'une traduction et du consentement de la personne qui parle. Les communautés restent maîtresses de leurs voix : ce sont elles qui décident de ce qui est partagé.\n\nOn se souvient surtout d'un effet inattendu : dans plusieurs villages, des adolescents se sont remis à parler la langue de leurs grands-parents, pour pouvoir, eux aussi, ajouter leur voix.",
    lectureFacile:
      "Certaines langues sont parlées par très peu de personnes. En 2027, des gens enregistrent leurs mots et leurs chansons. Tout le monde peut les écouter gratuitement.",
    qui: 'Des linguistes, des écoles et des locuteurs de langues rares',
    dureeMin: 6,
    enfants: true,
    audioDescription: true,
    tactile: false,
    motsCles: ['langues', 'culture', 'patrimoine', 'numérique', 'science ouverte'],
    icone: 'Ear',
    sources: [],
    nettete: 90,
  },
  {
    id: 'ciment-capteur-carbone',
    titre: 'Le ciment qui avale le carbone',
    annee: 2029,
    salle: 'planete',
    accroche:
      "Un mélange raté donne un ciment qui absorbe du CO2 en durcissant. Ses inventeurs publient la recette librement.",
    notice:
      "Dans nos souvenirs, tout commence par une erreur de dosage. Une équipe d'ingénieurs et d'artisans maçons teste un liant fait d'argiles cuites à basse température et de gravats recyclés. Le mélange raté durcit trop lentement, mais en l'analysant, on découvre qu'il absorbe du dioxyde de carbone pendant toute sa prise.\n\nAprès deux ans d'essais, le « ciment buvard » est au point. Ses inventeurs choisissent de ne pas déposer de brevet : la recette est publiée librement, et les cimenteries du monde entier peuvent l'adopter.\n\nRestent en mémoire les premiers ponts et les premières écoles construits avec. Le ciment, longtemps l'un des grands responsables des émissions de gaz à effet de serre, devient peu à peu un piège à carbone.",
    lectureFacile:
      "Le ciment sert à construire les maisons. Avant, le fabriquer polluait beaucoup l'air. En 2029, on invente un ciment qui retient un gaz polluant en séchant.",
    qui: "Des ingénieurs, des artisans maçons et une erreur de dosage",
    dureeMin: 3,
    enfants: false,
    audioDescription: false,
    tactile: true,
    motsCles: ['climat', 'construction', 'carbone', 'hasard', 'industrie'],
    icone: 'Building2',
    sources: [],
    nettete: 82,
  },
  {
    id: 'recifs-reensemences',
    titre: 'Les récifs coralliens réensemencés',
    annee: 2031,
    salle: 'planete',
    accroche:
      "Des biologistes, des pêcheurs et des plongeurs bénévoles replantent des coraux capables de supporter la chaleur.",
    notice:
      "On se rappelle les premières images : des fonds blanchis, puis, quelques années plus tard, les mêmes rochers couverts de coraux colorés et de poissons. Entre-temps, des nurseries flottantes ont élevé des milliards de larves issues des colonies qui avaient le mieux résisté aux vagues de chaleur.\n\nCe réensemencement à grande échelle est né d'une alliance inattendue. Les biologistes apportent la méthode, les pêcheurs connaissent chaque récif, et des clubs de plongée bénévoles relâchent les larves au bon moment, les nuits de pleine lune.\n\nLes récifs ne sont pas sauvés pour autant : rien ne remplace la baisse des émissions. Mais ces coraux ont gagné du temps, et bien des villages côtiers ont retrouvé leurs poissons.",
    lectureFacile:
      "Les coraux sont des animaux de la mer. La chaleur les rendait malades. Des plongeurs et des pêcheurs ont replanté des coraux plus solides.",
    qui: 'Des biologistes marins, des pêcheurs et des clubs de plongée',
    dureeMin: 6,
    enfants: true,
    audioDescription: true,
    tactile: true,
    motsCles: ['océan', 'biodiversité', 'corail', 'climat', 'mer'],
    icone: 'Fish',
    sources: [],
    nettete: 74,
  },
  {
    id: 'antibiotique-cour-ecole',
    titre: "L'antibiotique de la cour d'école",
    annee: 2032,
    salle: 'corps',
    accroche:
      "Une classe de CM1 prélève un peu de terre sous un marronnier. On y trouve une arme contre les bactéries résistantes.",
    notice:
      "Ce souvenir fait encore sourire. Dans un programme de science participative, des écoles envoient des échantillons de terre à des laboratoires qui cherchent des microbes capables de produire de nouveaux antibiotiques. L'un d'eux vient d'une cour d'école, sous un vieux marronnier.\n\nLa bactérie qu'il contient fabrique une molécule inconnue, efficace contre plusieurs bactéries devenues résistantes aux médicaments habituels. Il faudra encore des années d'essais pour en faire un traitement sûr. Les élèves, devenus adolescents, seront invités à la présentation des premiers résultats.\n\nIl nous reste surtout la phrase de leur maîtresse : la prochaine grande découverte est peut-être sous nos pieds, à condition que quelqu'un se baisse pour la ramasser.",
    lectureFacile:
      "Des élèves ramassent de la terre dans leur cour. Des savants y trouvent un microbe utile. Il aide à fabriquer un nouveau médicament.",
    qui: 'Une classe de CM1 et un laboratoire de microbiologie',
    dureeMin: 5,
    enfants: true,
    audioDescription: true,
    tactile: false,
    motsCles: ['santé', 'médicament', 'enfants', 'école', 'science participative', 'hasard'],
    icone: 'Microscope',
    sources: [],
    nettete: 70,
  },
  {
    id: 'traducteur-langues-signees',
    titre: 'Le traducteur qui comprend les langues des signes',
    annee: 2033,
    salle: 'solidarite',
    accroche:
      "Un petit appareil, sans connexion, traduit la parole et les langues des signes dans les deux sens.",
    notice:
      "On revoit encore l'appareil, qui tient dans la paume. Sa caméra lit les gestes, les expressions du visage et les mouvements du corps, qui font partie de la grammaire des langues des signes. Il les traduit en voix ou en texte, et transforme la parole en signes animés à l'écran. Il fonctionne sans Internet, partout, même au fond d'une vallée.\n\nIl a été conçu avec les communautés sourdes, et pas seulement pour elles. Des signeuses et des signeurs de dizaines de pays ont filmé leurs gestes et vérifié chaque traduction, en gardant leurs variantes régionales.\n\nUne scène toute simple nous est restée : une boulangère et un client sourd qui parlent enfin d'autre chose que du prix de la baguette.",
    lectureFacile:
      "Beaucoup de personnes sourdes parlent avec les mains. En 2033, un petit appareil traduit ces gestes en mots. Il traduit aussi les mots en gestes.",
    qui: 'Des communautés sourdes, des interprètes et des linguistes',
    dureeMin: 5,
    enfants: true,
    audioDescription: true,
    tactile: false,
    motsCles: ['accessibilité', 'langue des signes', 'surdité', 'traduction', 'inclusion'],
    icone: 'Hand',
    sources: [],
    nettete: 66,
  },
  {
    id: 'village-lunaire',
    titre: 'Le premier village de recherche sur la Lune',
    annee: 2034,
    salle: 'ciel',
    accroche:
      "Une petite équipe internationale s'installe pour plusieurs mois près du pôle Sud de la Lune.",
    notice:
      "Ce qui revient d'abord, ce sont les dômes gris, recouverts de poussière lunaire pour protéger leurs habitants des rayonnements. Près du pôle Sud de la Lune, là où des cratères gardent de la glace dans une ombre éternelle, une petite équipe internationale s'installe pour plusieurs mois.\n\nLe village sert de laboratoire : on y apprend à tirer de l'eau de la glace, à cultiver des salades sous lumière artificielle, à réparer les outils avec une imprimante 3D. Plus loin, sur la face cachée, un radiotélescope écoute le ciel, à l'abri du bruit radio de la Terre.\n\nLe souvenir le plus tenace reste pourtant modeste : chaque dimanche, l'équipe répondait en direct aux questions des écoles, dans toutes les langues de ses membres.",
    lectureFacile:
      "En 2034, des savants vivent sur la Lune pendant plusieurs mois. Ils habitent dans des maisons rondes. Ils apprennent à faire pousser des plantes.",
    qui: "Une équipe internationale d'astronautes et de scientifiques",
    dureeMin: 8,
    enfants: true,
    audioDescription: false,
    tactile: false,
    motsCles: ['espace', 'lune', 'exploration', 'astronautes', 'enfants'],
    icone: 'Moon',
    sources: [],
    nettete: 62,
  },
  {
    id: 'vaccin-universel-grippe',
    titre: 'Un vaccin contre toutes les grippes',
    annee: 2036,
    salle: 'corps',
    accroche:
      "Une seule injection tous les dix ans remplace le vaccin qu'il fallait refaire chaque hiver.",
    notice:
      "Si la mémoire est bonne, l'annonce tombe un matin d'automne. Après des années d'essais, un vaccin protège contre presque toutes les souches de grippe connues, y compris celles qui passent des oiseaux ou des porcs à l'humain.\n\nL'astuce consiste à viser les parties du virus qui ne changent presque jamais, plutôt que celles qui se transforment d'une saison à l'autre. Une injection tous les dix ans suffit. Le vaccin se conserve sans réfrigérateur, ce qui permet de l'acheminer jusque dans les régions les plus isolées.\n\nOn se souvient des couloirs d'hôpitaux moins encombrés l'hiver suivant, et d'une crainte qui s'éloigne : celle d'une pandémie de grippe que personne n'aurait vue venir.",
    lectureFacile:
      "Le virus de la grippe change chaque année. Avant, il fallait un nouveau vaccin chaque hiver. En 2036, un seul vaccin protège pendant dix ans.",
    qui: 'Des équipes de recherche publiques de plusieurs continents',
    dureeMin: 4,
    enfants: false,
    audioDescription: false,
    tactile: false,
    motsCles: ['santé', 'vaccin', 'grippe', 'médecine', 'pandémie'],
    icone: 'HeartPulse',
    sources: [],
    nettete: 54,
  },
  {
    id: 'bug-an-2038',
    titre: "Le bug de l'an 2038 n'a pas eu lieu",
    annee: 2038,
    salle: 'savoirs',
    accroche:
      "Le 19 janvier 2038, des millions d'horloges informatiques risquaient de revenir en 1901. Il ne s'est rien passé.",
    notice:
      "Beaucoup d'anciens systèmes comptaient le temps en secondes écoulées depuis le 1er janvier 1970, dans une case de 32 bits. Cette case déborde le 19 janvier 2038, juste après 3 h 14 min 7 s en temps universel : les horloges risquaient alors de revenir brusquement en 1901.\n\nDans nos souvenirs, la parade est venue de bénévoles. Pendant des années, des étudiants, des informaticiens retraités et des passionnés de logiciel libre ont fouillé du vieux code, dans des distributeurs, des ascenseurs ou des feux tricolores, et proposé des correctifs. Certains racontent que tout a commencé lors d'une nuit de programmation étudiante.\n\nLe soir venu, nous étions nombreux à fixer une horloge. Il ne s'est rien passé, et c'était exactement le but.",
    lectureFacile:
      "Les ordinateurs comptent le temps avec des nombres. En 2038, certains nombres devenaient trop grands. Des bénévoles ont tout réparé à temps.",
    qui: 'Des milliers de bénévoles du logiciel libre',
    dureeMin: 3,
    enfants: false,
    audioDescription: false,
    tactile: false,
    motsCles: ['informatique', 'numérique', 'logiciel libre', 'bénévoles', 'temps'],
    icone: 'Clock',
    sources: [],
    nettete: 47,
  },
  {
    id: 'dessalement-solaire-village',
    titre: "De l'eau douce tirée de la mer par le soleil",
    annee: 2040,
    salle: 'solidarite',
    accroche:
      "Un dessalinisateur solaire, simple à fabriquer et à réparer, fournit de l'eau potable à des villages entiers.",
    notice:
      "Les détails s'estompent, mais on revoit l'atelier : une plombière à la retraite et les élèves d'un lycée professionnel bricolent un distillateur solaire avec des tôles recyclées, du verre et une mèche de tissu qui fait monter l'eau de mer. Le soleil chauffe, l'eau s'évapore, le sel reste.\n\nLeur idée tient en un mot : réparable. Pas d'électronique fragile, pas de pièce introuvable. Chaque module donne chaque jour l'eau potable de plusieurs familles, et le plan, distribué gratuitement, se construit avec des outils ordinaires.\n\nCe dont on se souvient le mieux, ce sont les coopératives de villages côtiers qui l'ont adopté, puis amélioré à leur tour. La version de 2046 ne ressemble plus du tout à celle de l'atelier, et c'est tant mieux.",
    lectureFacile:
      "L'eau de mer est trop salée pour être bue. Une machine simple utilise le soleil pour enlever le sel. Les villages peuvent la fabriquer et la réparer eux-mêmes.",
    qui: 'Une plombière retraitée, un lycée professionnel et des coopératives de villages',
    dureeMin: 5,
    enfants: true,
    audioDescription: false,
    tactile: true,
    motsCles: ['eau', 'énergie solaire', 'invention', 'village', 'solidarité'],
    icone: 'Droplets',
    sources: [],
    nettete: 39,
  },
  {
    id: 'exosquelette-souple',
    titre: "L'exosquelette souple, remboursé",
    annee: 2042,
    salle: 'solidarite',
    accroche:
      "Un vêtement motorisé aide à marcher, et la Sécurité sociale le rembourse comme n'importe quelle aide à la mobilité.",
    notice:
      "Notre souvenir est déjà flou, mais il tient à un geste : enfiler un exosquelette comme on enfile un pantalon. Plus de cadre métallique, mais un tissu renforcé, de fins câbles et de petits moteurs qui soutiennent la hanche et le genou quand les muscles fatiguent.\n\nIl a été conçu avec des personnes âgées, des personnes ayant eu un AVC ou vivant avec une maladie neuromusculaire, qui ont testé chaque prototype. Des ateliers de couture solidaires assemblent les modèles et les ajustent à chaque corps.\n\nL'essentiel arrive en 2042 : la Sécurité sociale le rembourse. Ce qui était un objet de démonstration devient une aide ordinaire, que l'on porte pour aller au marché ou monter voir ses petits-enfants.",
    lectureFacile:
      "Un exosquelette est un vêtement qui aide à marcher. Il a de petits moteurs. Depuis 2042, il est remboursé pour les personnes qui en ont besoin.",
    qui: 'Des patients, des chercheurs et des ateliers de couture solidaires',
    dureeMin: 6,
    enfants: false,
    audioDescription: true,
    tactile: true,
    motsCles: ['accessibilité', 'handicap', 'santé', 'marche', 'inclusion'],
    icone: 'Accessibility',
    sources: [],
    nettete: 31,
  },
  {
    id: 'lineaire-a-dechiffre',
    titre: 'Le linéaire A enfin lu',
    annee: 2043,
    salle: 'savoirs',
    accroche:
      "Une tablette bilingue trouvée par hasard permet de lire l'écriture des Minoens, muette depuis plus de 3 000 ans.",
    notice:
      "Le linéaire A est l'écriture de la Crète minoenne, il y a environ 3 500 ans. On savait lire à voix haute certains de ses signes, mais personne ne comprenait la langue. D'après ce qu'il nous en reste, la clé apparaît lors de travaux pour agrandir une école : une tablette portant le même texte en linéaire A et en linéaire B, une écriture déjà déchiffrée.\n\nLes photos de la tablette sont publiées en ligne le jour même. Pendant des mois, archéologues, linguistes et milliers d'amateurs comparent toutes les inscriptions connues sur un forum ouvert.\n\nNous avons oublié bien des détails, mais pas les premiers mots traduits : une liste d'offrandes, de l'huile, du vin, et le nom d'une déesse. Rien d'extraordinaire, simplement des gens d'autrefois qui se remettent à parler.",
    lectureFacile:
      "Il y a très longtemps, en Crète, des gens écrivaient avec des signes. Personne ne savait plus les lire. En 2043, on comprend enfin ces signes.",
    qui: "Des archéologues, des linguistes et des milliers d'amateurs",
    dureeMin: 7,
    enfants: true,
    audioDescription: true,
    tactile: true,
    motsCles: ['histoire', 'archéologie', 'écriture', 'langues', 'hasard'],
    icone: 'BookOpen',
    sources: [],
    nettete: 27,
  },
  {
    id: 'biosignature-exoplanete',
    titre: 'Un signe de vie sur une autre planète',
    annee: 2044,
    salle: 'ciel',
    accroche:
      "Dans l'atmosphère d'une planète lointaine, un mélange de gaz que seule la vie semble pouvoir expliquer.",
    notice:
      "Ce souvenir s'efface vite, et c'est dommage. On se rappelle une planète rocheuse, un peu plus grande que la Terre, qui tourne autour d'une étoile proche. Un grand télescope spatial y mesure, année après année, de l'oxygène et du méthane en même temps : deux gaz qui se détruisent l'un l'autre et devraient vite disparaître, sauf si quelque chose les renouvelle sans cesse.\n\nLes équipes ont passé des années à chercher une explication sans vie : volcans, chimie de l'étoile, erreur d'instrument. Aucune ne tenait.\n\nPersonne n'a vu de petits êtres verts. Ce sont peut-être de simples tapis de microbes. Mais pour la première fois, l'humanité a eu de sérieuses raisons de penser qu'elle n'était pas seule.",
    lectureFacile:
      "Des savants observent une planète très loin de la Terre. Ils trouvent des gaz souvent fabriqués par des êtres vivants. Il y a peut-être de la vie là-bas.",
    qui: 'Des astronomes du monde entier',
    dureeMin: 9,
    enfants: true,
    audioDescription: true,
    tactile: false,
    motsCles: ['espace', 'exoplanète', 'vie', 'astronomie', 'univers'],
    icone: 'Sparkles',
    sources: [],
    nettete: 23,
  },
  {
    id: 'derniere-centrale-charbon',
    titre: "La dernière centrale à charbon s'éteint",
    annee: 2046,
    salle: 'planete',
    accroche:
      "Un dernier panache de fumée, puis le silence : plus aucune centrale au monde ne brûle de charbon pour faire de l'électricité.",
    notice:
      "De ce souvenir, il ne reste presque rien, alors que c'est le plus récent. On revoit une cheminée, une foule sur un parking, et une ouvrière qui appuie sur un bouton. La dernière centrale à charbon du monde s'arrête.\n\nLe soleil, le vent, l'eau et le stockage avaient pris le relais, centrale après centrale, pendant vingt ans. Les travailleurs n'ont pas été oubliés : ceux de ce site ont été formés pour installer et entretenir les nouvelles énergies, souvent au même endroit.\n\nIl nous semble que la cheminée a été gardée, comme un monument. Peut-être saurez-vous, vous, retrouver la suite de cette histoire. Le temps presse : elle commence dès aujourd'hui.",
    lectureFacile:
      "Le charbon pollue beaucoup l'air. En 2046, la dernière usine électrique à charbon ferme. L'électricité vient du soleil, du vent et de l'eau.",
    qui: "Les travailleurs de l'énergie et les pays du monde entier",
    dureeMin: 4,
    enfants: true,
    audioDescription: true,
    tactile: false,
    motsCles: ['énergie', 'climat', 'charbon', 'électricité', 'transition'],
    icone: 'Factory',
    sources: [],
    nettete: 15,
  },
]
