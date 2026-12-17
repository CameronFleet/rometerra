import {at} from './geography.js'
// Centres and local dimensions measured in plan pixels. Angles turn clockwise from east.
const commissions=[
['moneta','Temple of Juno Moneta',874,685,15,13,-32,'temple','The moneyers strike silver below the shrine of Juno.'],
['saturn','Temple of Saturn',892,745,16,14,0,'temple','The public treasury stands at the foot of the Capitoline.'],
['records','Tabularium',877,723,16,7,-33,'court','The records of the city are kept dry in the hillside vaults.'],
['concord','Temple of Concord',890,716,8,9,0,'temple','A moment of quiet in the noise of the assembly.'],
['castor','Temple of Castor and Pollux',934,774,11,13,0,'temple','The twin horsemen are honoured beside the spring.'],
['atrium','Atrium Vestae',961,792,15,8,0,'court','In the courtyard the Vestals prepare the salted grain for offerings.'],
['vesta','Shrine of Vesta',949,777,8,8,0,'hearth','The Vestals keep the hearth alight through the night.'],
['works','Basilica Julia',911,772,19,9,0,'court','In the year of the crossing this court was still a building site.'],

['colosseum','Amphitheatrum Flavium · Colosseum',1108,822,72,56,16,'colosseum','The sand is fresh. The men beneath the floor are testing the winches for the afternoon show.'],
['diocletian','Baths of Diocletian',1230,348,97,105,-37,'diocletian','The light moves across those vaults all morning. Listen for the sound of the strigil on the benches.'],
['caracalla','Baths of Caracalla',1116,1216,103,103,42,'caracalla','Follow the warm tiles. Below us an army of stokers keeps the great pools hot.'],
['constantine','Baths of Constantine',949,522,74,87,0,'constantine','A breeze comes up the Quirinal. My oil flasks are cool even in the steam.'],
['trajan','Baths of Trajan',1254,674,58,33,-18,'trajan','I polish the mirrors in the morning before the first wrestlers arrive.'],
['tituspool','Baths of Titus',1196,735,90,62,22,'titus','The bathers arguing over dice are louder than the crowd in the arena.'],
['aurea','Domus Aurea · Golden House',1200,786,70,22,18,'aurea','Nero wanted a house as large as a city. Even the ceilings flower here.'],
['ludus','Ludus Magnus',1166,844,27,20,12,'ludus','First a wooden blade, then a blunt one. Only the trainer decides when you are ready.'],
['palatine','Palatium · Imperial residences',980,894,76,68,30,'palace','I bring a cup of cool water to each door. Some of those doors are taller than my house.'],
['castrense','Amphitheatrum Castrense',1696,885,27,36,-12,'castrense','Look how the perimeter wall borrows the arcades of the amphitheatre.'],
['fortress','Castra Praetoria',1465,237,130,120,-22,'fortress','Each shield is checked twice. A lost buckle costs a guard his day off.'],
['circus','Circus Maximus',936,981,193,39,35,'circus','The green faction has the inside line. Watch them at the turning posts!'],
['emporium','Emporium · Porticus Aemilia',623,1159,24,153,46,'warehouses','The grain is stacked high and dry. Wine goes in the shade beneath the vaults.'],
['pantheon','Pantheon',697,537,21,21,0,'pantheon','We let the rain through the eye of the dome. Look for the drains between the stones.'],
['hadrian','Mausoleum of Hadrian',425,393,26,26,-5,'hadrian','I polish the bronze on the day of the procession across the bridge.'],
['augustus','Mausoleum of Augustus',683,273,19,19,0,'mausoleum','A ring of evergreens marks the resting place of a dynasty.'],
['stadium','Stadium of Domitian',602,526,28,79,-2,'stadium','The runners rub the dust of the track between their fingers before a race.'],
['marcellus','Theatre of Marcellus',764,769,37,26,24,'theatre','The actors can hear the men unloading the barges between speeches.'],
['balbus','Theatre of Balbus',688,734,28,24,205,'theatre','The actors hang their painted masks under the portico.'],
['odeum','Odeum of Domitian',603,579,28,21,180,'theatre','They test a new lyre string against the echo under the seats.'],
['neronis','Baths of Nero',637,518,29,62,-3,'bath','My sandal keeper can recognise a senator by his soles.'],
['agrippa','Baths of Agrippa',699,575,30,49,-4,'bath','This pool has its own spring of gossip.'],
['philip','Baths of Philip',1429,711,22,26,24,'bath','A pot of sweet oil is the price of a good story.'],
['nerocircus','Circus of Nero',121,441,24,108,89,'smallcircus','Dust from the Vatican track turns every cloak the same colour.'],
['hadriancircus','Circus of Hadrian',343,257,26,109,0,'smallcircus','I keep a spare trace for the horses at this bend.'],
['northcircus','Circus Flaminius',746,682,21,99,90,'smallcircus','The river merchants set up stalls outside the long enclosure.'],
['naumachia','Naumachia of Augustus',575,1015,15,12,14,'naumachia','They flood the basin to make a sea battle on land.'],
['sallust','Horti Sallustiani',1129,204,148,45,-19,'horti','The gardener knows which fountains to open when the wind changes.'],
['hortipompey','Horti Pompeiani',807,208,61,34,-14,'horti','A wood pigeon nests over the fountain.'],
['lucullus','Horti Luculliani',935,257,56,38,0,'horti','We share the fruit the guests leave on the trees.'],
['agrippina','Horti Agrippinae',195,486,83,37,-9,'horti','The gardener tends the roses for the houses on the Vatican plain.'],
['domitia','Horti Domitiae',330,651,72,48,18,'horti','A wall of laurel cuts the river wind.'],
['maecenas','Horti Maecenatis',1419,500,89,56,-8,'horti','The poets come for supper and stay until the lamps burn low.'],
['pallas','Horti Pallantiani',1541,732,62,31,20,'horti','Purple flowers grow in the shade of the aqueduct.'],
['forumtrajan','Forum of Trajan',919,653,42,31,-42,'imperialforum','Look for the spiral of marching soldiers above the booksellers.'],
['forumaugustus','Forum of Augustus',955,682,36,27,-46,'imperialforum','The ancestors of Rome stand on both sides of the court.'],
['caesarforum','Forum of Caesar',916,694,26,12,-43,'imperialforum','A horse of bronze keeps watch for Venus.'],
['nerva','Forum of Nerva',965,700,23,9,-45,'court','The road through the colonnade is hardly wide enough for a litter.'],
['peace','Templum Pacis',993,723,28,24,43,'imperialforum','I water the flower beds in the court of Peace.'],
['ulpia','Basilica Ulpia',898,635,55,12,-43,'court','The scribes get the best light at the edge of the court.'],
['porticus','Portico of Pompey',662,656,51,28,0,'court','Plane trees shade the walk behind the stage.'],
['northvote','Saepta Julia',824,576,19,104,-17,'court','The tribes once queued here to vote. Today the merchants have the best pitches.'],
['diribitorium','Diribitorium',770,616,85,26,0,'court','I count the tablets into little piles of ten.'],
['villa','Villa Publica',762,648,71,16,0,'court','We record the names and goods of the citizens.'],
['navalia','Navalia',494,646,59,34,45,'court','There is pitch on everything in the shipyard.'],
['divi','Temple of Divus Traianus',883,613,19,17,-46,'temple','Incense drifts over the libraries.'],
['divusclaudius','Temple of Claudius',1128,910,44,49,-24,'temple','From these steps you can hear every cheer in the amphitheatre.'],
['medica','Minerva Medica',1618,681,16,19,35,'temple','The niches catch the evening light.'],
['sessorium','Sessorium',1719,840,17,14,23,'court','The household sends a runner down to the gate at dusk.'],
['basilicaconstantine','Basilica of Constantine',1009,765,23,11,24,'court','I read contracts beneath the great vault.'],
['roma','Temple of Venus and Roma',1034,797,27,16,21,'temple','Two sanctuaries turn their backs on one another.'],
['octavia','Porticus Octaviae',756,724,22,24,24,'court','The library is quiet even when the fish market is busy.'],
['minucia','Porticus Minucia',781,736,10,15,22,'court','I mark each grain ticket with a stroke of charcoal.'],
['philippus','Porticus Philippi',735,715,14,20,24,'court','My master brings his clients to admire the paintings.'],
['octavius','Porticus Octavia',662,678,47,8,1,'court','The red tiles are warm under the birds.'],
['diana','Temple of Diana',863,1061,14,11,-24,'temple','The women bring garlands from every corner of Latium.'],
['taurus','Amphitheatre of Statilius Taurus',737,440,26,30,-5,'castrense','On show days the food vendors arrive before the gladiators.'],
['capitol','Jupiter Capitolinus',841,744,35,39,-32,'temple','The gilded roof flashes all the way down to the river.'],
['carina','Temple of Quirinus',1027,453,18,14,-33,'temple','The priest asks for a handful of spelt.'],
['sol','Temple of Sol',853,487,20,15,-13,'temple','The morning sun turns the whole portico gold.'],
['liviawalk','Porticus Liviae',1128,690,52,18,-12,'court','The shade here belongs to everyone.'],
]
export const monuments=commissions.map(([id,name,u,v,w,d,angle,style,job])=>{
 const [x,z]=at(u,v)
 return {id,name,x,z,w:Math.round(w*1.5),d:Math.round(d*1.5),yaw:-angle*Math.PI/180,style,job}
})
// Small sites in the printed key. Nested monuments are represented as votive
// sculptures, altars, fountains and archways at the appropriate point in their precinct.
const key=[
 ['IV','Basilica Paulli|Templum Antonini et Faustinae|Templum Romuli|Arcus Augusti|Arcus Fabianus|Colossus Neronis|Meta Sudans',[[948,742],[961,749],[977,757],[929,779],[965,765],[1064,804],[1063,829]]],
 ['VIII','Jupiter Capitolinus|Juno Moneta|Tabularium|Concordia|Vespasianus|Saturnus|Rostra nova|Basilica Julia|Rostra vetera|Divus Iulius|Castor|Vesta|Porta Carmentalis|Curia Julia|Basilica Argentaria|Venus Genetrix|Minerva|Mars Ultor|Equus Traiani',[[841,744],[874,686],[879,724],[885,716],[892,728],[895,744],[899,746],[913,759],[923,740],[947,757],[932,772],[947,776],[841,792],[932,724],[920,706],[926,693],[968,698],[967,673],[916,654]]],
 ['IX','Hercules Custos|Bellona|Apollo|Iuppiter|Iuno',[[809,672],[809,688],[783,739],[753,724],[763,725]]],
 ['X','Mater Deum|Iuppiter Victor|Domus Flavia|Apollo Palatinus|Domus Augustana|Stadium Palatinum|Domus Septimii Severi|Iuppiter Stator|Arcus Titi',[[917,846],[941,869],[963,868],[980,898],[966,915],[988,918],[995,951],[975,836],[969,809]]],
 ['XI','Spes|Pietas|Iuno Sospita|Porta Flumentana|Fortuna Virilis|Portunus|Ceres|Hercules|Arcus Constantini · Ianus Quadrifrons|Arcus Septimii Severi',[[791,796],[793,803],[798,812],[790,854],[805,861],[802,881],[833,915],[816,920],[856,865],[857,854]]]
]
export const marks=key.flatMap(([region,names,points])=>names.split('|').map((name,i)=>[region+' '+(i+1)+' · '+name,...points[i]]))
marks.push(
['Campus Vaticanus',236,296],['Campus Martius',688,370],['Campus Tiberinus',474,569],['Campus Agrippae',824,429],['Ustrina',717,269],['Arcus M. Aurelii',762,365],['Solarium · Obeliscus',738,468],['Columna M. Aurelii',781,464],['Templum Divi Hadriani',772,491],['Arcus Claudii',798,478],['Arcus Diocletiani',812,524],['Templum Neptuni',733,527],['Templum Minervae',747,556],['Isis et Serapis · Campus',750,586],['Templum Veneris',701,660],['Arcus Tiberii',625,685],['Crypta Balbi',709,732],['Forum Holitorium',786,819],['Aesculapius',740,827],['Forum Suarium',943,360],['Templum Florae',1026,322],['Templum Salutis',1079,361],['Templum Sanci · Fides',931,448],['Forum Romanum',912,746],['Rupes Tarpeia',860,777],['Velabrum',848,839],['Forum Boarium',836,880],['Cloaca Maxima',793,902],['Atrium Vestae',967,788],['Nova Via',963,795],['Roma Quadrata',936,830],['Septizodium',1014,974],['Arcus Constantini',1061,837],['Templum Telluris',1078,710],['Subura',1095,651],['Agger',1293,321],['Templum Mephitis',1280,465],['Isidis Patricia',1252,503],['Templum Iunonis Lucinae',1237,594],['Arcus Gallieni',1342,616],['Nymphaeum Alexandri',1423,638],['Castellum aquae · Esquiline',1275,720],['Spes Vetus',1605,754],['Castellum aquae Claudiae',1677,798],['Isis et Serapis · Oppius',1327,854],['Macellum Magnum',1124,997],['Castra Peregrina',1160,1031],['Domus Lateranorum',1474,967],['Fons Camenarum',1244,1046],['Vallis Camenarum',1173,1100],['Sacellum Egeriae',1156,1122],['Honos et Virtus',1096,1082],['Bona Dea',996,1086],['Arcus Drusi',1343,1389],['Templum Martis',1386,1424],['Sepulcrum Scipionum',1327,1318],['Sepulcrum Cestii',815,1308],['Remuria',927,1234],['Saxum Sacrum',1014,1142],['Templum Minervae',865,1004],['Templum Iuventutis',912,1003],['Thermae Decii',861,1034],['Thermae Surae',916,1044],['Templum Florae · Aventine',859,970],['Templum Lunae',811,966],['Armilustrium',760,1112],['Porta Minucia',726,1117],['Templum Iunonis Reginae',826,1002],['Fortis Fortunae',594,1100],['Horti Caesariani',526,1064],['Arx',347,906],['Porta Collina',1265,238],['Porta Viminalis',1327,383],['Porta Salutaris',1047,373],['Porta Sanqualis',893,465],['Porta Ratumena',852,642],['Porta Esquilina',1331,611],['Porta Querquetulana',1394,836],['Porta Caelimontana',1366,918],['Porta Capena',1065,1056],['Porta Raudusculana',1048,1184],['Porta Lavernalis',886,1183],['Porta Navalis',748,1167],['Porta Trigemina',784,938],['Murus Servii Tullii',1352,511],['Campus Esquilinus',1501,592],['Collis Hortorum',1130,137],['Columna Traiani',897,626],['Porta Fontinalis',873,664],['Porta Naevia',1047,1112],['Porticus Argonautarum',767,516],['Domus Vectiliana',1131,908],['Castellum aquae · Viminal',1319,359])
export const shrines=marks.map(([name,u,v],i)=>{const [x,z]=at(u,v);return {name,x,z,id:'mark'+i,type:'mark',job:'The '+name.split(' · ').at(-1)+' site on the ROMA plan.'}})
