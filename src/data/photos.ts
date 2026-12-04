/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
export interface CreditPhoto {
  licence: string
  auteur: string
  page: string
}

export const PHOTOS: Record<string, CreditPhoto> = {
  "microcredit-grameen": {
    "licence": "CC BY 2.0",
    "auteur": "University of Salford Press Office",
    "page": "https://commons.wikimedia.org/wiki/File:Professor_Muhammad_Yunus-_Building_Social_Business_Summit_2013.jpg"
  },
  "foldit-joueurs-proteine": {
    "licence": "CC BY-SA 3.0 de",
    "auteur": "Animation Research Labs, University of Washington.",
    "page": "https://commons.wikimedia.org/wiki/File:Foldit_screenshot_2.jpg"
  },
  "boson-de-higgs": {
    "licence": "CC BY 4.0",
    "auteur": "CMS Collaboration; Mc Cauley, Thomas; Taylor, Lucas",
    "page": "https://commons.wikimedia.org/wiki/File:CMS-PHO-EVENTS-2012-007-1.png"
  },
  "crispr-cas9": {
    "licence": "CC BY 4.0",
    "auteur": "Elena I Leonova",
    "page": "https://commons.wikimedia.org/wiki/File:CRISPR_CAS9_technology.png"
  },
  "philae-comete": {
    "licence": "CC BY-SA 3.0 igo",
    "auteur": "ESA/Rosetta/NAVCAM, CC BY-SA IGO 3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Comet_67P_on_19_September_2014_NavCam_mosaic.jpg"
  },
  "accord-de-paris": {
    "licence": "CC BY 3.0 br",
    "auteur": "Agência Brasil",
    "page": "https://commons.wikimedia.org/wiki/File:Dilma_Rousseff_participated_in_the_2015_United_Nations_Climate_Change_Conference_(2).jpg"
  },
  "ondes-gravitationnelles": {
    "licence": "CC BY-SA 3.0",
    "auteur": "Umptanum",
    "page": "https://commons.wikimedia.org/wiki/File:Northern_leg_of_LIGO_interferometer_on_Hanford_Reservation.JPG"
  },
  "couche-ozone-guerison": {
    "licence": "Public domain",
    "auteur": "NASA",
    "page": "https://commons.wikimedia.org/wiki/File:Hole_in_the_Ozone_Layer_Over_Antarctica_-_GPN-2002-000117.jpg"
  },
  "cartographie-haiyan": {
    "licence": "CC BY 2.0",
    "auteur": "Trocaire from Ireland",
    "page": "https://commons.wikimedia.org/wiki/File:Tacloban_Typhoon_Haiyan_2013-11-14.jpg"
  },
  "image-trou-noir": {
    "licence": "CC BY 4.0",
    "auteur": "Event Horizon Telescope",
    "page": "https://commons.wikimedia.org/wiki/File:Black_hole_-_Messier_87.jpg"
  },
  "afrique-sans-polio": {
    "licence": "CC BY 2.0",
    "auteur": "CDC Global",
    "page": "https://commons.wikimedia.org/wiki/File:Immunization_in_Cameroon_(34692993536).jpg"
  },
  "vaccin-paludisme": {
    "licence": "Public domain",
    "auteur": "Jim Gathany",
    "page": "https://commons.wikimedia.org/wiki/File:Anopheles_stephensi.jpeg"
  },
  "traite-haute-mer": {
    "licence": "CC BY 4.0",
    "auteur": "Christian Ferrer",
    "page": "https://commons.wikimedia.org/wiki/File:Breaking_waves,_S%C3%A8te_cf03.jpg"
  },
  "ciment-capteur-carbone": {
    "licence": "CC BY-SA 3.0",
    "auteur": "ChicagoConcrete",
    "page": "https://commons.wikimedia.org/wiki/File:Concrete_being_stamped.jpg"
  },
  "recifs-reensemences": {
    "licence": "Public domain",
    "auteur": "National Marine Sanctuaries",
    "page": "https://commons.wikimedia.org/wiki/File:FKNMS_-_coral_nursery_(27367671414).jpg"
  },
  "antibiotique-cour-ecole": {
    "licence": "CC BY-SA 3.0",
    "auteur": "Joydeep",
    "page": "https://commons.wikimedia.org/wiki/File:Phosphate_solubilizing_bacteria_cultured_in_petri_dish.jpg"
  },
  "traducteur-langues-signees": {
    "licence": "CC BY-SA 4.0",
    "auteur": "Uprising Man",
    "page": "https://commons.wikimedia.org/wiki/File:Ghanaian_sign_language_interpreter_working_at_University_of_Education_Winneba.jpg"
  },
  "village-lunaire": {
    "licence": "Public domain",
    "auteur": "Eugene A. Cernan, NASA. Montage : Grunpfnul",
    "page": "https://commons.wikimedia.org/wiki/File:Apollo_17_Harrison_H._Schmitt_and_Tracy%27s_Rock_-_AS17-140-21493%2BAS17-140-21497_2025.jpg"
  },
  "vaccin-universel-grippe": {
    "licence": "Public domain",
    "auteur": "NIH Image Gallery",
    "page": "https://commons.wikimedia.org/wiki/File:Influenza_A_Virus_(H1N1)-1.jpg"
  },
  "bug-an-2038": {
    "licence": "Public domain",
    "auteur": "Lvcipriani",
    "page": "https://commons.wikimedia.org/wiki/File:CB_Unix_Manuals.jpg"
  },
  "dessalement-solaire-village": {
    "licence": "Public domain",
    "auteur": "USEPA Environmental-Protection-Agency",
    "page": "https://commons.wikimedia.org/wiki/File:April_18,_2013_-_P3_Design_Expo,_Manhattan_College_(8757972351).jpg"
  },
  "exosquelette-souple": {
    "licence": "CC BY-SA 4.0",
    "auteur": "$1PRSS",
    "page": "https://commons.wikimedia.org/wiki/File:SoldierStrong_Exoskeleton_.jpg"
  },
  "lineaire-a-dechiffre": {
    "licence": "CC BY-SA 4.0",
    "auteur": "Zde",
    "page": "https://commons.wikimedia.org/wiki/File:Minoan_Linear_A,_Crete,_AMH,_145104_(cropped).jpg"
  },
  "biosignature-exoplanete": {
    "licence": "Public domain",
    "auteur": "James Webb Space Telescope",
    "page": "https://commons.wikimedia.org/wiki/File:Webb_Discovers_Methane,_Carbon_Dioxide_in_Atmosphere_of_Exoplanet_K2-18_b_(Artist_Illustration)_(53179463277).png"
  },
  "derniere-centrale-charbon": {
    "licence": "CC BY-SA 4.0",
    "auteur": "Epagemakerwiki",
    "page": "https://commons.wikimedia.org/wiki/File:Raikheda_power_station_IN_2015_(DPP_0139).jpg"
  },
  "bibliotheque-des-voix": {
    "licence": "CC BY-SA 4.0",
    "auteur": "Dbudell",
    "page": "https://commons.wikimedia.org/wiki/File:Wikitongues_Banner.png"
  }
}
