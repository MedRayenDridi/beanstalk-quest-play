/* Badges. Each test receives the save and a few counts worked out by the game. */
const BADGES = [
  { id:'first-step', icon:'play',    name:L('First step','Premier pas'),        desc:L('Finish your first level.','Termine ton premier niveau.'),               test:(S,c)=>c.levels>=1 },
  { id:'reader',     icon:'book',    name:L('Reader','Lecteur'),                desc:L('Finish a course chapter.','Termine un chapitre de cours.'),             test:(S,c)=>c.chapters>=1 },
  { id:'perfect',    icon:'star',    name:L('Flawless','Sans faute'),           desc:L('Get three stars on a level.','Obtiens trois étoiles sur un niveau.'),   test:(S,c)=>c.perfect>=1 },
  { id:'combo-5',    icon:'flame',   name:L('On fire','En feu'),                desc:L('Five right answers in a row.','Cinq bonnes réponses d\'affilée.'),     test:S=>(S.bestCombo|0)>=5 },
  { id:'challenger', icon:'target',  name:L('Challenger','Challenger'),         desc:L('Beat a challenge.','Réussis un défi.'),                                 test:(S,c)=>c.bosses>=1 },
  { id:'streak-3',   icon:'day',     name:L('Three days','Trois jours'),        desc:L('Learn three days in a row.','Apprends trois jours d\'affilée.'),       test:S=>(S.streak|0)>=3 },
  { id:'reviewer',   icon:'checks',  name:L('Second look','Deuxième regard'),   desc:L('Finish a review.','Termine une révision.'),                             test:S=>(S.reviews|0)>=1 },
  { id:'xp-500',     icon:'rocket',  name:L('Climber','Grimpeur'),              desc:L('Earn 500 XP.','Gagne 500 XP.'),                                         test:S=>S.xp>=500 },
  { id:'perfect-10', icon:'star',    name:L('Precise','Précis'),                desc:L('Three stars on ten levels.','Trois étoiles sur dix niveaux.'),          test:(S,c)=>c.perfect>=10 },
  { id:'combo-10',   icon:'flame',   name:L('Unstoppable','Inarrêtable'),       desc:L('Ten right answers in a row.','Dix bonnes réponses d\'affilée.'),       test:S=>(S.bestCombo|0)>=10 },
  { id:'streak-7',   icon:'day',     name:L('A full week','Une semaine entière'), desc:L('Learn seven days in a row.','Apprends sept jours d\'affilée.'),        test:S=>(S.streak|0)>=7 },
  { id:'builder',    icon:'box',     name:L('Builder','Bâtisseur'),             desc:L('Finish a whole course.','Termine un cours entier.'),                    test:(S,c)=>c.courses>=1 },
  { id:'summit',     icon:'peak',    name:L('Summit','Sommet'),                 desc:L('Beat every challenge of a track.','Réussis tous les défis d\'un parcours.'), test:(S,c)=>c.summits>=1 },
  { id:'polyglot',   icon:'globe',   name:L('Polyglot','Polyglotte'),           desc:L('Finish levels in two tracks.','Termine des niveaux dans deux parcours.'), test:(S,c)=>c.tracks>=2 },
  { id:'maker',      icon:'terminal',name:L('Maker','Créateur'),                desc:L('Pass a mission with your own code.','Réussis une mission avec ton propre code.'), test:S=>Object.keys(S.labs||{}).length>=1 },
  { id:'xp-2000',    icon:'peak',    name:L('Mountaineer','Alpiniste'),         desc:L('Earn 2000 XP.','Gagne 2000 XP.'),                                       test:S=>S.xp>=2000 },
];
