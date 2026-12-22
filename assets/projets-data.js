/* Contenu des pages projets : modifier les textes ici.
   Chemins d'images relatifs à la racine du site.
   Sections communes, dans cet ordre : Contexte, Démarche, Rôle, Chiffres clés, Figures, Résultats.
   media : {src, v (vidéo, facultatif), cap} */
window.PROJETS = [
{
  slug:'cnidaria', titre:'CNIDARIA', ctx:'Hackathon Copernicus Marine', annee:'2026',
  cats:['Data','Océanographie'],
  cover:{img:'assets/img/cnidaria-copernicus.jpg'}, mini:'drift',
  lead:"Modélisation de la dérive des méduses dans le golfe du Lion à partir des courants Copernicus Marine, pour anticiper le colmatage des prises d'eau de mer des systèmes de climatisation (SWAC) à Marseille.",
  fiche:[['Cadre','Hackathon Copernicus Marine'],['Format','projet en équipe'],['Rôle','moteur de dérive'],['Zone','golfe du Lion, Marseille'],['Année','2026']],
  stack:['Python','OpenDrift','Copernicus Marine Toolbox','xarray','Pandas','Jupyter','GitLab'],
  sections:[
    {t:'Contexte', p:["Les systèmes de climatisation à l'eau de mer (SWAC) pompent l'eau en profondeur pour refroidir des bâtiments. Lors d'un bloom, les méduses transportées par les courants peuvent colmater leurs prises d'eau.","L'outil développé en équipe répond à deux questions : d'où viennent les méduses signalées sur la côte, et où les suivantes risquent-elles d'arriver ?"]},
    {t:'Démarche', steps:[['Observation','un échouage de méduses est signalé sur la côte','done'],['Rétro-trajectoire','les courants sont remontés jusqu’à la zone de bloom probable','done'],['Nouveau lâcher','des particules sont relâchées depuis cette zone','done'],['Prévision','les prochaines zones d’échouage sont estimées','done']]},
    {t:'Rôle', p:["J'ai développé le moteur de dérive, de l'extraction des données jusqu'à une sortie directement exploitable par l'application de l'équipe."],
     li:['<b>Données :</b> extraction via la Copernicus Marine Toolbox des composantes zonale et méridienne du courant (uo, vo) et de la température (thetao), au pas horaire, sur 3-10 °E et 41-44,5 °N, puis contrôle des champs avant modélisation.','<b>Modèle :</b> simulation lagrangienne avec OceanDrift (OpenDrift), forcée par les fichiers NetCDF Copernicus. Les méduses sont traitées comme des particules passives, advectées par le courant de surface.','<b>Paramétrage :</b> lâcher de 100 particules dans un rayon de 2 km, intégration au pas de 15 minutes, positions enregistrées toutes les heures.','<b>Intégration :</b> fonction predict_jelly_drift(lat, lon, date, durée, nombre, rayon) qui renvoie les trajectoires (identifiant, temps, latitude, longitude) en DataFrame et en CSV pour la visualisation.']},
    {t:'Chiffres clés', figs:[['169','pas horaires de courant et de température sur une semaine'],['100','particules par lâcher, dans un rayon de 2 km'],['15 min','pas d’intégration du modèle lagrangien'],['38 / 50','particules échouées sur la côte dans la prévision test à Marseille']]},
    {t:'Figures', media:[
      {src:'assets/img/cnidaria-courants.jpg', v:'assets/img/cnidaria-courants.mp4', cap:"Dérive d'un essaim de particules dans le champ de courant Copernicus Marine du golfe du Lion (vitesse en m/s)."},
      {src:'assets/img/cnidaria-prevision.jpg', cap:"Prévision test dans la rade de Marseille : essaim de départ (vert), particules échouées (rouge) et encore en mer (bleu)."}]},
    {t:'Résultats', p:["Le moteur est fonctionnel et relié par l'équipe à l'extraction automatique des données Copernicus et à une application de visualisation : à partir d'un signalement, l'outil remonte jusqu'au bloom puis prévoit les prochaines zones touchées.","La dérive est ici purement advective. Le vent, la dérive de Stokes et le mélange vertical, neutralisés faute de forçages extraits, sont les premières pistes d'amélioration."]}
  ],
  photos:['assets/img/cnidaria-copernicus.jpg'],
  liens:[]
},
{
  slug:'antedon', titre:'Rapport de sortie en mer', ctx:'Master Sciences de la Mer', annee:'2026',
  cats:['Océanographie','Instrumentation','Data'],
  cover:{img:'assets/img/antedon-pont.jpg'}, mini:'ctd',
  lead:"Campagne océanographique à bord du N/O Antédon II au point SOMLIT, en rade de Marseille : caractériser la colonne d'eau, relier sa structure physique à la biogéochimie et au zooplancton, et confronter ces mesures à près de 30 ans de suivi.",
  fiche:[['Cadre','Master Sciences de la Mer, OSU Pythéas'],['Navire','N/O Antédon II'],['Sorties','16, 21 et 22 septembre 2026'],['Site','point SOMLIT, rade de Marseille'],['Équipe','Maxence Lefour, Paul Petit, Jules Giboin']],
  stack:['CTD','Disque de Secchi','Bouteilles Niskin','Filets WP2, Régent, Manta','Fluorimétrie','Python'],
  sections:[
    {t:'Contexte', p:["La rade de Marseille est un système côtier très dynamique, soumis au vent, aux intrusions du Courant Nord et aux remontées d'eaux profondes. Le réseau SOMLIT y suit les propriétés de l'eau depuis 1997 au large du Frioul.","La question posée : comment la structure physique de la colonne d'eau conditionne-t-elle la distribution biogéochimique et biologique, et ces observations sont-elles cohérentes avec la série à long terme ?"]},
    {t:'Démarche', steps:[['Physique','6 profils CTD, transparence au disque de Secchi, couche de mélange et stratification','done'],['Biogéochimie','chlorophylle-a par fluorimétrie et matières en suspension sur bouteilles Niskin','done'],['Zooplancton','traits de filets WP2, Régent et Manta, biomasse sèche par fraction de taille','done'],['Mise en perspective','climatologie SOMLIT de septembre 1997-2025 et série zooplancton du MIO 2005-2020','done']]},
    {t:'Rôle', p:["J'ai pris en charge l'analyse physique de la colonne d'eau et sa mise en perspective historique."],
     li:['<b>Structure verticale :</b> traitement des profils CTD, base de la couche de mélange et écart de densité surface-fond (Δσθ).','<b>Masses d’eau :</b> diagramme T-S pour retrouver l’origine des eaux de surface d’un jour à l’autre.','<b>Lumière :</b> coefficient d’atténuation Kd par régression du PAR, zone euphotique, comparaison avec la profondeur de Secchi.','<b>Série longue :</b> comparaison à la climatologie SOMLIT de septembre (percentiles) et tendance de la température de surface.','<b>En mer et au laboratoire :</b> déploiement de la CTD, des bouteilles Niskin et des filets, dosage de la chlorophylle-a et fractionnement du zooplancton.']},
    {t:'Chiffres clés', figs:[['37-39 m','profondeur d’origine probable des eaux de surface du 21/09, après trois jours de vent de nord-ouest'],['19,4 - 25,3 °C','en surface en six jours, pour 14,7 - 26,7 °C sur les septembres 1997-2025'],['61-70 m','base de la zone euphotique pour 56 m de fond : la lumière atteint le fond'],['+0,35 °C','par décennie sur la moyenne annuelle SOMLIT en surface']]},
    {t:'Résultats', li:['<b>Une remontée d’eaux profondes :</b> les six stations sont stratifiées, avec une couche de mélange de 10 à 14 m. Le 21/09, la stratification s’effondre (Δσθ de 2,3 à 0,8 kg.m-³) et la surface est formée d’une eau qui se trouvait vers 37-39 m cinq jours plus tôt.','<b>Une biogéochimie hétérogène :</b> la chlorophylle-a de surface des stations 4 et 5 dépasse la gamme historique et un maximum de matières en suspension de 2,43 mg.L-¹ dépasse le 90ᵉ percentile, sans signature commune du mélange.','<b>Un zooplancton dans la norme :</b> la biomasse sèche du WP2 (2,5 à 10,8 mg.m-³) s’inscrit dans la série du MIO (médiane de septembre : 6,6 mg.m-³), dominée par la fraction 200-500 µm.','<b>Un site représentatif :</b> six jours couvrent la moitié de l’amplitude thermique de près de 30 septembres. Avec une station par date, l’effet de la date, de la station et du trait ne peut pas être séparé.']}
  ],
  rapport:{pages:26, dir:'assets/rapport/p-', pdf:'rapport/Rapport_Antedon_SOMLIT_2026.pdf', titre:"Dynamique physique et biogéochimique en rade de Marseille (SOMLIT) : caractérisation de la colonne d'eau et mise en perspective historique depuis 1997"},
  photos:['assets/img/antedon-quai.jpg','assets/img/antedon-pont.jpg','assets/img/mrs-ctd.jpg','assets/img/antedon-passerelle.jpg','assets/img/antedon-labo.jpg','assets/img/antedon-tamis.jpg'],
  liens:[['Télécharger le rapport (PDF)','../rapport/Rapport_Antedon_SOMLIT_2026.pdf']]
},
{
  slug:'lizard-island', titre:'Lizard Island', ctx:'Bénévolat', annee:'2026',
  cats:['Terrain','Instrumentation'],
  cover:{img:'assets/img/liz-plage.jpg'}, mini:'island',
  lead:"Support terrain aux équipes de recherche de la Lizard Island Research Station, sur la Grande Barrière de Corail : logistique, sorties en mer, réparations et entretien de la flotte.",
  fiche:[['Structure','Lizard Island Research Station'],['Rattachement','Australian Museum'],['Lieu','nord de la Grande Barrière'],['Période','mai - juin 2026'],['Rôle','support scientifique terrain']],
  stack:['Maintenance','Petits navires','Données environnementales','Logistique'],
  sections:[
    {t:'Contexte', p:["Station de recherche de l'Australian Museum installée sur une île du nord de la Grande Barrière de Corail. Depuis 1973, elle accueille des équipes du monde entier qui travaillent sur les récifs coralliens, avec bateaux, plongée et laboratoires sur place."]},
    {t:'Rôle', p:["Pendant deux mois, j'ai assuré le support terrain de la station, au service des équipes de recherche."],
     li:['Logistique des missions, à terre et en mer','Relevé des données environnementales de la station','Réparations et entretien des équipements au workshop','Entretien et préparation de la flotte de petits navires']},
    {t:'Résultats', p:["Deux mois au cœur du fonctionnement d'une station de terrain : la préparation des sorties, l'entretien du matériel dont dépend chaque mesure, et la réalité opérationnelle qui se cache derrière les jeux de données."]}
  ],
  photos:['assets/img/liz-station.jpg','assets/img/liz-sillage.jpg','assets/img/lizard-equipe.jpg','assets/img/liz-rangers.jpg','assets/img/liz-bateau.jpg','assets/img/liz-usv2.jpg','assets/img/liz-workshop.jpg','assets/img/liz-scooters.jpg','assets/img/lizard-sylvia.jpg','assets/img/liz-araignee.jpg'],
  liens:[]
},
{
  slug:'vague-de-chaleur-2016', titre:'Autopsie d’une vague de chaleur', ctx:'Projet personnel', annee:'2025',
  cats:['Data','Océanographie'],
  cover:{img:'assets/img/gbr-gorgone.jpg'}, mini:'heat',
  lead:"Analyse de la vague de chaleur marine de 2016 sur la Grande Barrière de Corail à partir des données satellites NOAA : quantifier le stress thermique, le relier à la mortalité des coraux et expliquer pourquoi le sud a été épargné.",
  fiche:[['Type','projet personnel'],['Données','NOAA OISST v2, Hughes et al. 2017'],['Zone','Grande Barrière de Corail'],['Période étudiée','été austral 2016']],
  stack:['Python','xarray','NetCDF','Pandas','SciPy','Cartopy','cmocean'],
  sections:[
    {t:'Contexte', p:["En 2016, sous l'effet combiné d'un El Niño intense et du réchauffement, la Grande Barrière a subi l'épisode de blanchissement le plus grave de son histoire moderne. La mortalité n'a pourtant pas été uniforme : dévastatrice au nord, quasi nulle au sud.","Le projet cherche les mécanismes physiques derrière ce contraste, à partir des seules données publiques."]},
    {t:'Démarche', steps:[['Diagnostic thermique','température de surface de l’été austral, anomalie par rapport à la climatologie (MMM), jours de vague de chaleur','done'],['Impact biologique','stress thermique cumulé (DHW) confronté à la mortalité observée (Hughes et al., 2017), secteur par secteur','done'],['Paradoxe du sud','rôle du cyclone Winston dans le refroidissement du secteur sud','done'],['Régénération','simulation lagrangienne de la dispersion larvaire par le courant est-australien (EAC)','done']]},
    {t:'Rôle', p:["Projet personnel que j'ai mené seul, du traitement des données à l'interprétation."],
     li:['Traitement des séries NOAA OISST v2 quotidiennes en NetCDF avec xarray : climatologie de 30 ans, anomalies, détection des jours de vague de chaleur','Calcul du stress thermique cumulé (DHW) et régressions par secteur avec Pandas et SciPy','Cartographie avec Cartopy et cmocean, animation du passage du cyclone, simulation de dispersion larvaire']},
    {t:'Chiffres clés', figs:[['> +2 °C','d’anomalie moyenne sur l’été austral dans le secteur nord'],['> 40 j','de vague de chaleur au nord, contre moins de 10 au sud'],['67 % / < 2 %','de mortalité des coraux peu profonds, nord contre sud (Hughes et al., 2017)'],['−2 à −3 °C','dans le secteur sud au passage du cyclone Winston, en février']]},
    {t:'Figures', media:[
      {src:'assets/img/gbr-anomalie.jpg', cap:"Anomalie de température de surface le 15 février 2016 par rapport à la climatologie (NOAA OISST)."},
      {src:'assets/img/gbr-carte.jpg', cap:"Nombre de jours de vague de chaleur marine sur l'été 2016 et secteurs d'étude."},
      {src:'assets/img/gbr-correlation.jpg', cap:"Stress thermique cumulé (DHW) et mortalité des coraux par secteur."},
      {src:'assets/img/gbr-winston.jpg', v:'assets/img/gbr-winston.mp4', cap:"Passage du cyclone Winston en mer de Corail, février 2016."}]},
    {t:'Résultats', li:['<b>Non-linéarité :</b> la mortalité suit le stress thermique au nord (R² = 0,51) et au centre (R² = 0,44), mais pas au sud (R² = 0,006). Au nord, certains récifs survivent malgré la chaleur, probablement grâce aux remontées d’eau froide du North Queensland Current (Huang et al., 2024).','<b>Couplage océan-atmosphère :</b> le cyclone Winston a mélangé la colonne d’eau et refroidi le sud au moment critique.','<b>Connectivité :</b> l’EAC peut transporter les larves des récifs épargnés vers les récifs détruits, d’où l’importance de protéger les zones sources.']}
  ],
  photos:['assets/img/gbr-gorgone.jpg'],
  liens:[['Voir le projet sur GitHub','https://github.com/max-oceano/aussie-marine-heatwave-analysis']]
},
{
  slug:'capteur-de-fond', titre:'Capteur de fond', ctx:'Projet personnel', annee:'2026',
  cats:['Instrumentation','Data'],
  cover:{voxel:true}, mini:'signal',
  lead:"Conception et fabrication d'un capteur de pression et de température posé au fond des Calanques, pour relier l'agitation mesurée au fond à la houle du large mesurée par la bouée du Planier.",
  fiche:[['Type','projet personnel'],['Mesures','pression, température'],['Profondeur','jusqu’à 20 m'],['Sites','Sormiou, Morgiou, En-Vau'],['Référence','bouée du Planier'],['Statut','en cours']],
  stack:['Capteur pression / température','Électronique','Boîtier étanche','Python'],
  sections:[
    {t:'Contexte', p:["Au large de Marseille, la bouée du Planier mesure la houle en continu. Mais au fond d'une calanque, que reste-t-il de cette agitation ? Le projet vise à construire une règle empirique simple, une aide à la décision pour le kayak, le paddle et la plongée."]},
    {t:'Démarche', steps:[['Construction du capteur','électronique, boîtier étanche','now'],['Calibration','pression et température en bassin',''],['Tests','étanchéité, autonomie, enregistrement',''],['Installation','pose en plongée au fond de la calanque',''],['Récolte des données','sessions de quelques heures, avec relevé visuel de l’état de la mer',''],['Traitement','spectres de houle, comparaison au Planier','']]},
    {t:'Plans', media:[
      {src:'assets/img/capteur-plan-1.jpg', cap:"Vue éclatée : capteur de pression et de température, électronique d'acquisition, batterie, boîtier étanche et lest."},
      {src:'assets/img/capteur-plan-2.jpg', cap:"Principe de mesure : la houle du large, mesurée au Planier, comparée à la pression enregistrée au fond de la calanque."}]},
    {t:'Rôle', p:["Projet que je mène de bout en bout : choix des composants, montage, protocole de terrain, déploiements en plongée et traitement des données."]}
  ],
  photos:[],
  liens:[]
}
];
