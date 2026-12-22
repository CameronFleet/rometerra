# ROMA · imperial plan audit

**286 / 294 (97.28%)** on the feature checklist. This is a layout score. It does not measure pixel similarity, archaeological certainty or the accuracy of individual façades.

[Native-scale comparison](screenshots/compare-imperial.png) · H. Jordan rev., ROMA, public domain, [scan](https://commons.wikimedia.org/wiki/File:Roma_Plan.jpg). Left is the supplied German plate. Right is the live atlas renderer with player and destination pins hidden. Both panels cover the full 1840 × 1463 image, north up, one image pixel to 1.5 world units. The outer frame and text of the plate are outside the drawn geography. Run `CAPTURE=1 node tests/compare.js` with the supplied reference and `npm run fidelity` to regenerate.

| Group | Pass | Total |
| --- | ---: | ---: |
| Tiber, crossings and heights | 21 | 21 |
| Enclosures and thresholds | 19 | 19 |
| The fourteen regions | 14 | 14 |
| Roads and water supply | 35 | 35 |
| Buildings and precincts | 62 | 62 |
| Numbered sites in the lower-left key | 43 | 50 |
| Other small sites, inner gates and localities | 92 | 93 |

The ruler readings in tests/fidelity.js are a separate manual transcription from the same scan. Each row earns one point or zero. Positions show target → projected game centre in image pixels, then distance / allowance. Values are rounded for display only. Each line must hit every sampled bend within the listed radius. Each region must contain all three printed points. The test samples routes and region membership, so it cannot establish continuous boundary agreement. Shared aqueduct channels and roads with two names are counted once. The road table covers the printed routes. Local infill lanes are outside the score.

Where the plate provides a footprint, both local dimensions must agree within 20%, orientation within 9° and the centre within seven pixels. These lots must have a walkable arrival tile. Gardens, the Palatine complex and fragmentary outlines get a centre check only. Heights are schematic. The small key and locality rows measure the physical model centre where there is a dedicated building (marked “building”), otherwise the named index site. An index destination outside walking distance of its marker also loses the point. These include votive statues, memorial columns, fountains, small sanctuaries and gates, often within larger buildings. They do not assert a full reconstruction or a distinct interior at each number. Repeated names indicate separate legend entries or separate sites. Latin is normalised, with some descriptive names in English. The engraved question marks indicate uncertain identifications.

## Tiber, crossings and heights

| Feature | Check in plan pixels | Point |
| --- | --- | ---: |
| Tiberis | 32 readings · worst Δ 4.8 / 10 | 1 |
| Insula Tiberina | 725, 821 → 726, 821 · Δ 1.1 / 4 | 1 |
| Pons Aelius | 426, 431 → 428, 431 · Δ 2.0 / 5 | 1 |
| Pons Neronianus | 368, 458 → 367, 459 · Δ 1.5 / 5 | 1 |
| Pons Aurelius | 552, 758 → 552, 759 · Δ 1.3 / 5 | 1 |
| Pons Fabricius | 735, 805 → 734, 805 · Δ 1.1 / 5 | 1 |
| Pons Cestius | 715, 837 → 716, 836 · Δ 1.4 / 5 | 1 |
| Pons Aemilius | 773, 858 → 775, 859 · Δ 2.7 / 5 | 1 |
| Pons Theodosius | 741, 977 → 740, 976 · Δ 1.4 / 5 | 1 |
| Pincius | 820, 129 → 820, 132 · Δ 3.0 / 16 | 1 |
| Quirinal | 1045, 465 → 1050, 469 · Δ 6.6 / 16 | 1 |
| Viminal | 1193, 487 → 1192, 486 · Δ 1.4 / 16 | 1 |
| Esquiline | 1400, 692 → 1398, 694 · Δ 2.8 / 16 | 1 |
| Caelian | 1270, 942 → 1269, 940 · Δ 2.1 / 16 | 1 |
| Aventine | 844, 1093 → 847, 1090 · Δ 4.5 / 16 | 1 |
| Palatine | 983, 894 → 981, 899 · Δ 5.6 / 16 | 1 |
| Capitoline | 849, 736 → 850, 737 · Δ 1.7 / 16 | 1 |
| Janiculum | 304, 706 → 312, 699 · Δ 10.4 / 16 | 1 |
| Vatican | 76, 337 → 77, 340 · Δ 3.3 / 16 | 1 |
| Oppius | 1165, 716 → 1167, 714 · Δ 3.1 / 16 | 1 |
| Cispius | 1230, 574 → 1233, 580 · Δ 6.9 / 16 | 1 |

## Enclosures and thresholds

| Feature | Check in plan pixels | Point |
| --- | --- | ---: |
| Aurelian circuit | 70 readings · worst Δ 3.9 / 11 | 1 |
| Trans Tiberim wall | 13 readings · worst Δ 3.9 / 9 | 1 |
| Servian trace and Agger | 20 readings · worst Δ 9.2 / 13 | 1 |
| Porta Flaminia | 668, 83 → 668, 84 · open tile | 1 |
| Porta Pinciana | 994, 150 → 992, 150 · open tile | 1 |
| Porta Salaria | 1246, 95 → 1247, 96 · open tile | 1 |
| Porta Nomentana | 1353, 168 → 1354, 167 · open tile | 1 |
| Porta Tiburtina | 1567, 542 → 1566, 542 · open tile | 1 |
| Porta Praenestina | 1685, 758 → 1685, 760 · open tile | 1 |
| Porta Asinaria | 1550, 964 → 1551, 963 · open tile | 1 |
| Porta Metrovia | 1276, 1097 → 1277, 1098 · open tile | 1 |
| Porta Latina | 1369, 1294 → 1370, 1293 · open tile | 1 |
| Porta Appia | 1347, 1401 → 1349, 1403 · open tile | 1 |
| Porta Ardeatina | 1257, 1410 → 1257, 1411 · open tile | 1 |
| Porta Ostiensis | 832, 1300 → 832, 1299 · open tile | 1 |
| Porta Portuensis | 531, 1170 → 532, 1169 · open tile | 1 |
| Porta Aurelia | 309, 918 → 309, 916 · open tile | 1 |
| Porta Septimiana | 461, 770 → 461, 769 · open tile | 1 |
| Porta Aurelia nova | 431, 445 → 431, 445 · open tile | 1 |

## The fourteen regions

| Feature | Check in plan pixels | Point |
| --- | --- | ---: |
| I · Porta Capena | 1269, 1207 / 1214, 1140 / 1329, 1337 · 3 of 3 inside | 1 |
| II · Caelimontium | 1348, 947 / 1192, 967 / 1444, 960 · 3 of 3 inside | 1 |
| III · Isis et Serapis | 1321, 754 / 1188, 740 / 1249, 844 · 3 of 3 inside | 1 |
| IV · Templum Pacis | 1029, 718 / 1031, 754 / 998, 709 · 3 of 3 inside | 1 |
| V · Esquiliae | 1377, 554 / 1480, 595 / 1635, 711 · 3 of 3 inside | 1 |
| VI · Alta Semita | 1122, 387 / 1215, 342 / 1467, 242 · 3 of 3 inside | 1 |
| VII · Via Lata | 866, 356 / 808, 346 / 913, 322 · 3 of 3 inside | 1 |
| VIII · Forum Romanum | 879, 800 / 841, 742 / 910, 747 · 3 of 3 inside | 1 |
| IX · Circus Flaminius | 641, 594 / 609, 520 / 691, 534 · 3 of 3 inside | 1 |
| X · Palatium | 1011, 861 / 966, 890 / 1008, 937 · 3 of 3 inside | 1 |
| XI · Circus Maximus | 812, 938 / 831, 881 / 943, 987 · 3 of 3 inside | 1 |
| XII · Piscina Publica | 1019, 1180 / 1109, 1220 / 928, 1192 · 3 of 3 inside | 1 |
| XIII · Aventinus | 717, 1207 / 619, 1169 / 825, 1106 · 3 of 3 inside | 1 |
| XIV · Trans Tiberim | 574, 929 / 541, 991 / 401, 899 · 3 of 3 inside | 1 |

## Roads and water supply

| Feature | Check in plan pixels | Point |
| --- | --- | ---: |
| Via Flaminia / Lata | 6 readings · worst Δ 2.5 / 13 | 1 |
| Ardeatina | 3 readings · worst Δ 1.3 / 13 | 1 |
| Appia | 5 readings · worst Δ 3.0 / 13 | 1 |
| Ostiensis | 3 readings · worst Δ 4.6 / 13 | 1 |
| Aurelia | 6 readings · worst Δ 10.6 / 13 | 1 |
| Nomentana / Alta Semita | 5 readings · worst Δ 4.3 / 13 | 1 |
| Salaria | 3 readings · worst Δ 2.0 / 13 | 1 |
| Tiburtina | 4 readings · worst Δ 3.1 / 13 | 1 |
| Praenestina | 4 readings · worst Δ 8.3 / 13 | 1 |
| Labicana | 4 readings · worst Δ 3.5 / 13 | 1 |
| Latina | 3 readings · worst Δ 10.0 / 13 | 1 |
| Portuensis | 5 readings · worst Δ 1.8 / 13 | 1 |
| Triumphalis | 4 readings · worst Δ 4.0 / 13 | 1 |
| Pinciana | 4 readings · worst Δ 3.0 / 13 | 1 |
| Aurelia nova | 5 readings · worst Δ 2.7 / 13 | 1 |
| Aurelia vetus | 3 readings · worst Δ 5.7 / 13 | 1 |
| Praenestina vetus | 3 readings · worst Δ 1.8 / 13 | 1 |
| Asinaria | 3 readings · worst Δ 3.0 / 13 | 1 |
| Vicus Longus | 5 readings · worst Δ 4.6 / 13 | 1 |
| Subura | 4 readings · worst Δ 4.5 / 13 | 1 |
| Clivus Scauri | 3 readings · worst Δ 2.6 / 13 | 1 |
| Vicus Tuscus | 3 readings · worst Δ 3.3 / 13 | 1 |
| Via Sacra | 3 readings · worst Δ 2.5 / 13 | 1 |
| Vicus Iugarius | 3 readings · worst Δ 2.6 / 13 | 1 |
| Argiletum | 3 readings · worst Δ 2.1 / 13 | 1 |
| Vicus Patricius | 3 readings · worst Δ 1.1 / 13 | 1 |
| Vicus Capitis Africae | 2 readings · worst Δ 1.4 / 13 | 1 |
| Aqua Virgo | 8 readings · worst Δ 1.5 / 14 | 1 |
| Aqua Marcia / Tepula / Iulia | 5 readings · worst Δ 3.8 / 14 | 1 |
| Aqua Anio Vetus | 6 readings · worst Δ 2.5 / 14 | 1 |
| Aqua Claudia / Anio Novus / Neronianus | 5 readings · worst Δ 4.5 / 14 | 1 |
| Aqua Antoniniana | 5 readings · worst Δ 4.9 / 14 | 1 |
| Aqua Appia | 5 readings · worst Δ 2.9 / 14 | 1 |
| Aqua Alsietina | 4 readings · worst Δ 2.0 / 14 | 1 |
| Aqua Crabra | 5 readings · worst Δ 3.6 / 14 | 1 |

## Buildings and precincts

| Feature | Check in plan pixels | Point |
| --- | --- | ---: |
| Amphitheatrum Flavium · Colosseum | 1107, 822 → 1108, 822 · Δ 1.0 / 7 · 71×55 @ 16° → 72×56 @ 16° | 1 |
| Baths of Diocletian | 1230, 349 → 1230, 348 · Δ 1.0 / 7 · 98×106 @ -37° → 97×105 @ -37° | 1 |
| Baths of Caracalla | 1116, 1217 → 1116, 1216 · Δ 1.0 / 7 · 101×106 @ 43° → 103×103 @ 42° | 1 |
| Baths of Constantine | 946, 522 → 949, 522 · Δ 3.3 / 7 · 84×100 @ 0° → 74×87 @ 0° | 1 |
| Baths of Trajan | 1255, 672 → 1254, 674 · Δ 2.2 / 7 · 61×35 @ -17° → 58×33 @ -18° | 1 |
| Baths of Titus | 1198, 739 → 1196, 735 · Δ 4.2 / 7 · 94×66 @ 23° → 90×62 @ 22° | 1 |
| Domus Aurea · Golden House | 1202, 775 → 1200, 786 · Δ 11.2 / 12 · diffuse / dashed | 1 |
| Ludus Magnus | 1165, 844 → 1166, 844 · Δ 1.0 / 12 · diffuse / dashed | 1 |
| Palatium · Imperial residences | 977, 890 → 980, 894 · Δ 5.0 / 12 · diffuse / dashed | 1 |
| Amphitheatrum Castrense | 1696, 885 → 1696, 885 · Δ 0.3 / 7 · 29×40 @ -14° → 27×36 @ -12° | 1 |
| Castra Praetoria | 1466, 238 → 1465, 237 · Δ 0.9 / 7 · 144×137 @ -23° → 130×120 @ -22° | 1 |
| Circus Maximus | 936, 981 → 936, 981 · Δ 0.3 / 7 · 194×42 @ 35° → 193×39 @ 35° | 1 |
| Emporium · Porticus Aemilia | 624, 1157 → 623, 1159 · Δ 2.4 / 7 · 26×157 @ 44° → 24×153 @ 46° | 1 |
| Pantheon | 697, 536 → 697, 537 · Δ 1.4 / 7 · 21×22 @ 0° → 21×21 @ 0° | 1 |
| Mausoleum of Hadrian | 425, 393 → 425, 393 · Δ 0.5 / 7 · 27×27 @ -5° → 26×26 @ -5° | 1 |
| Mausoleum of Augustus | 683, 272 → 683, 273 · Δ 1.4 / 7 · 18×18 @ 0° → 19×19 @ 0° | 1 |
| Stadium of Domitian | 602, 526 → 602, 526 · Δ 0.0 / 7 · 28×79 @ -2° → 28×79 @ -2° | 1 |
| Theatre of Marcellus | 765, 769 → 764, 769 · Δ 1.1 / 7 · 38×27 @ 24° → 37×26 @ 24° | 1 |
| Theatre of Balbus | 687, 734 → 688, 734 · Δ 1.0 / 7 · 29×23 @ 204° → 28×24 @ 205° | 1 |
| Odeum of Domitian | 603, 580 → 603, 579 · Δ 0.7 / 7 · 28×22 @ 180° → 28×21 @ 180° | 1 |
| Baths of Nero | 636, 519 → 637, 518 · Δ 1.7 / 7 · 31×67 @ -3° → 29×62 @ -3° | 1 |
| Baths of Agrippa | 698, 569 → 699, 575 · Δ 6.5 / 7 · 31×60 @ -4° → 30×49 @ -4° | 1 |
| Baths of Philip | 1429, 710 → 1429, 711 · Δ 1.4 / 7 · 22×29 @ 24° → 22×26 @ 24° | 1 |
| Circus of Nero | 121, 440 → 121, 441 · Δ 1.4 / 7 · 23×111 @ 88° → 24×108 @ 89° | 1 |
| Circus of Hadrian | 343, 257 → 343, 257 · Δ 0.5 / 7 · 27×112 @ 0° → 26×109 @ 0° | 1 |
| Circus Flaminius | 746, 682 → 746, 682 · Δ 0.0 / 7 · 22×101 @ 90° → 21×99 @ 90° | 1 |
| Naumachia of Augustus | 576, 1014 → 575, 1015 · Δ 1.5 / 7 · 15×11 @ 14° → 15×12 @ 14° | 1 |
| Horti Sallustiani | 1127, 209 → 1129, 204 · Δ 5.5 / 12 · diffuse / dashed | 1 |
| Horti Pompeiani | 808, 212 → 807, 208 · Δ 4.1 / 12 · diffuse / dashed | 1 |
| Horti Luculliani | 932, 253 → 935, 257 · Δ 5.5 / 12 · diffuse / dashed | 1 |
| Horti Agrippinae | 192, 486 → 195, 486 · Δ 3.3 / 12 · diffuse / dashed | 1 |
| Horti Domitiae | 328, 652 → 330, 651 · Δ 2.1 / 12 · diffuse / dashed | 1 |
| Horti Maecenatis | 1422, 505 → 1419, 500 · Δ 5.7 / 12 · diffuse / dashed | 1 |
| Horti Pallantiani | 1544, 732 → 1541, 732 · Δ 2.7 / 12 · diffuse / dashed | 1 |
| Forum of Trajan | 914, 651 → 919, 653 · Δ 5.8 / 7 · 46×33 @ -43° → 42×31 @ -42° | 1 |
| Forum of Augustus | 955, 680 → 955, 682 · Δ 2.0 / 7 · 40×30 @ -45° → 36×27 @ -46° | 1 |
| Forum of Caesar | 918, 693 → 916, 694 · Δ 2.2 / 7 · 29×14 @ -42° → 26×12 @ -43° | 1 |
| Forum of Nerva | 966, 702 → 965, 700 · Δ 2.1 / 7 · 27×10 @ -44° → 23×9 @ -45° | 1 |
| Templum Pacis | 992, 724 → 993, 723 · Δ 1.5 / 7 · 30×26 @ 45° → 28×24 @ 43° | 1 |
| Basilica Ulpia | 899, 634 → 898, 635 · Δ 1.7 / 7 · 57×13 @ -44° → 55×12 @ -43° | 1 |
| Portico of Pompey | 662, 655 → 662, 656 · Δ 1.0 / 7 · 53×30 @ 0° → 51×28 @ 0° | 1 |
| Saepta Julia | 824, 577 → 824, 576 · Δ 1.0 / 7 · 20×104 @ -17° → 19×104 @ -17° | 1 |
| Diribitorium | 770, 616 → 770, 616 · Δ 0.0 / 7 · 88×29 @ -1° → 85×26 @ 0° | 1 |
| Villa Publica | 762, 648 → 762, 648 · Δ 0.0 / 7 · 71×19 @ -1° → 71×16 @ 0° | 1 |
| Navalia | 493, 646 → 494, 646 · Δ 1.0 / 7 · 61×35 @ 45° → 59×34 @ 45° | 1 |
| Temple of Divus Traianus | 882, 613 → 883, 613 · Δ 1.4 / 7 · 23×20 @ -45° → 19×17 @ -46° | 1 |
| Temple of Claudius | 1127, 910 → 1128, 910 · Δ 1.0 / 7 · 52×60 @ -23° → 44×49 @ -24° | 1 |
| Minerva Medica | 1618, 680 → 1618, 681 · Δ 1.3 / 7 · 17×20 @ 38° → 16×19 @ 35° | 1 |
| Sessorium | 1718, 841 → 1719, 840 · Δ 1.7 / 7 · 16×15 @ 26° → 17×14 @ 23° | 1 |
| Basilica of Constantine | 1008, 765 → 1009, 765 · Δ 1.4 / 7 · 25×13 @ 25° → 23×11 @ 24° | 1 |
| Temple of Venus and Roma | 1034, 798 → 1034, 797 · Δ 0.7 / 7 · 28×17 @ 22° → 27×16 @ 21° | 1 |
| Porticus Octaviae | 756, 724 → 756, 724 · Δ 0.0 / 7 · 23×27 @ 24° → 22×24 @ 24° | 1 |
| Porticus Minucia | 782, 737 → 781, 736 · Δ 1.2 / 7 · 10×15 @ 23° → 10×15 @ 22° | 1 |
| Porticus Philippi | 735, 715 → 735, 715 · Δ 0.5 / 7 · 15×23 @ 24° → 14×20 @ 24° | 1 |
| Porticus Octavia | 663, 678 → 662, 678 · Δ 1.0 / 7 · 51×10 @ 0° → 47×8 @ 1° | 1 |
| Temple of Diana | 863, 1061 → 863, 1061 · Δ 0.5 / 7 · 15×12 @ -22° → 14×11 @ -24° | 1 |
| Amphitheatre of Statilius Taurus | 737, 439 → 737, 440 · Δ 1.1 / 7 · 27×34 @ -4° → 26×30 @ -5° | 1 |
| Jupiter Capitolinus | 841, 744 → 841, 744 · Δ 0.3 / 7 · 38×43 @ -32° → 35×39 @ -32° | 1 |
| Temple of Quirinus | 1027, 454 → 1027, 453 · Δ 0.7 / 7 · 19×14 @ -34° → 18×14 @ -33° | 1 |
| Temple of Sol | 853, 488 → 853, 487 · Δ 0.7 / 7 · 22×15 @ -16° → 20×15 @ -13° | 1 |
| Porticus Liviae | 1130, 690 → 1128, 690 · Δ 2.0 / 7 · 56×19 @ -12° → 52×18 @ -12° | 1 |
| Theatre of Pompey | 620, 655 → 618, 655 · Δ 2.0 / 7 · 23×31 @ 0° → 24×32 @ 0° | 1 |

## Numbered sites in the lower-left key

| Feature | Check in plan pixels | Point |
| --- | --- | ---: |
| IV 1 · Basilica Paulli | 947, 741 → 951, 723 · Δ 18.7 / 5 · building | 0 |
| IV 2 · Templum Antonini et Faustinae | 960, 749 → 961, 749 · Δ 1.4 / 5 | 1 |
| IV 3 · Templum Romuli | 976, 756 → 977, 757 · Δ 1.9 / 5 | 1 |
| IV 4 · Arcus Augusti | 929, 777 → 929, 779 · Δ 2.4 / 5 | 1 |
| IV 5 · Arcus Fabianus | 965, 766 → 965, 765 · Δ 0.7 / 5 | 1 |
| IV 6 · Colossus Neronis | 1063, 804 → 1064, 804 · Δ 1.0 / 5 | 1 |
| IV 7 · Meta Sudans | 1063, 830 → 1063, 829 · Δ 0.7 / 5 | 1 |
| VIII 1 · Jupiter Capitolinus | 841, 744 → 841, 744 · Δ 0.3 / 5 | 1 |
| VIII 2 · Juno Moneta | 874, 686 → 874, 685 · Δ 0.7 / 5 · building | 1 |
| VIII 3 · Tabularium | 878, 725 → 868, 720 · Δ 11.0 / 5 · building | 0 |
| VIII 4 · Concordia | 885, 716 → 890, 716 · Δ 5.0 / 5 · building | 1 |
| VIII 5 · Vespasianus | 891, 728 → 892, 728 · Δ 1.0 / 5 | 1 |
| VIII 6 · Saturnus | 896, 743 → 892, 745 · Δ 4.6 / 5 · building | 1 |
| VIII 7 · Rostra nova | 899, 747 → 899, 746 · Δ 1.1 / 5 | 1 |
| VIII 8 · Basilica Julia | 913, 759 → 911, 772 · Δ 13.1 / 5 · building | 0 |
| VIII 9 · Rostra vetera | 924, 741 → 923, 743 · Δ 2.1 / 5 · building | 1 |
| VIII 10 · Divus Iulius | 946, 757 → 947, 757 · Δ 1.4 / 5 | 1 |
| VIII 11 · Castor | 933, 771 → 934, 774 · Δ 3.2 / 5 · building | 1 |
| VIII 12 · Vesta | 947, 776 → 949, 777 · Δ 2.7 / 5 · building | 1 |
| VIII 13 · Porta Carmentalis | 840, 793 → 841, 792 · Δ 1.7 / 5 | 1 |
| VIII 14 · Curia Julia | 932, 724 → 924, 719 · Δ 9.3 / 5 · building | 0 |
| VIII 15 · Basilica Argentaria | 919, 707 → 920, 706 · Δ 1.4 / 5 | 1 |
| VIII 16 · Venus Genetrix | 927, 693 → 926, 693 · Δ 1.1 / 5 | 1 |
| VIII 17 · Minerva | 968, 698 → 968, 698 · Δ 0.0 / 5 | 1 |
| VIII 18 · Mars Ultor | 967, 673 → 967, 673 · Δ 0.5 / 5 | 1 |
| VIII 19 · Equus Traiani | 915, 654 → 916, 654 · Δ 1.0 / 5 | 1 |
| IX 1 · Hercules Custos | 810, 673 → 809, 672 · Δ 1.2 / 5 | 1 |
| IX 2 · Bellona | 810, 687 → 809, 688 · Δ 1.2 / 5 | 1 |
| IX 3 · Apollo | 784, 740 → 783, 739 · Δ 0.9 / 5 | 1 |
| IX 4 · Iuppiter | 753, 723 → 753, 724 · Δ 1.1 / 5 | 1 |
| IX 5 · Iuno | 763, 726 → 763, 725 · Δ 0.7 / 5 | 1 |
| X 1 · Mater Deum | 917, 845 → 917, 846 · Δ 1.1 / 5 | 1 |
| X 2 · Iuppiter Victor | 941, 869 → 941, 869 · Δ 0.5 / 5 | 1 |
| X 3 · Domus Flavia | 963, 867 → 963, 868 · Δ 1.1 / 5 | 1 |
| X 4 · Apollo Palatinus | 979, 899 → 980, 898 · Δ 1.4 / 5 | 1 |
| X 5 · Domus Augustana | 966, 915 → 966, 915 · Δ 0.3 / 5 | 1 |
| X 6 · Stadium Palatinum | 986, 918 → 988, 918 · Δ 2.0 / 5 | 1 |
| X 7 · Domus Septimii Severi | 995, 951 → 995, 951 · Δ 0.5 / 5 | 1 |
| X 8 · Iuppiter Stator | 975, 836 → 975, 836 · Δ 0.3 / 5 | 1 |
| X 9 · Arcus Titi | 969, 810 → 969, 809 · Δ 0.7 / 5 | 1 |
| XI 1 · Spes | 791, 797 → 791, 796 · Δ 1.1 / 5 | 1 |
| XI 2 · Pietas | 792, 806 → 793, 803 · Δ 3.0 / 5 | 1 |
| XI 3 · Iuno Sospita | 798, 813 → 798, 812 · Δ 1.0 / 5 | 1 |
| XI 4 · Porta Flumentana | 790, 856 → 790, 854 · Δ 2.0 / 5 | 1 |
| XI 5 · Portunus | 805, 861 → 806, 871 · Δ 9.9 / 5 | 0 |
| XI 6 · Hercules Victor | 801, 880 → 801, 889 · Δ 9.3 / 5 | 0 |
| XI 7 · Ceres | 834, 915 → 829, 914 · Δ 4.8 / 5 · building · walk stops 8.0 px away | 0 |
| XI 8 · Hercules | 817, 920 → 816, 920 · Δ 1.0 / 5 | 1 |
| XI 9 · Arcus Constantini · Ianus Quadrifrons | 857, 866 → 856, 865 · Δ 1.2 / 5 | 1 |
| XI 10 · Arcus Septimii Severi | 857, 853 → 857, 854 · Δ 1.1 / 5 | 1 |

## Other small sites, inner gates and localities

| Feature | Check in plan pixels | Point |
| --- | --- | ---: |
| Campus Vaticanus | 236, 294 → 236, 296 · Δ 2.0 / 7 | 1 |
| Campus Martius | 691, 373 → 688, 370 · Δ 4.2 / 7 | 1 |
| Campus Tiberinus | 478, 568 → 474, 569 · Δ 4.2 / 7 | 1 |
| Campus Agrippae | 824, 428 → 824, 429 · Δ 1.3 / 7 | 1 |
| Ustrina | 718, 268 → 717, 269 · Δ 1.5 / 7 | 1 |
| Arcus M. Aurelii | 762, 364 → 762, 365 · Δ 1.3 / 7 | 1 |
| Solarium · Obeliscus | 738, 468 → 738, 468 · Δ 0.0 / 7 | 1 |
| Columna M. Aurelii | 781, 461 → 781, 464 · Δ 3.0 / 7 | 1 |
| Templum Divi Hadriani | 770, 491 → 772, 491 · Δ 2.0 / 7 | 1 |
| Arcus Claudii | 799, 479 → 798, 478 · Δ 1.4 / 7 | 1 |
| Arcus Diocletiani | 813, 523 → 812, 524 · Δ 1.4 / 7 | 1 |
| Templum Neptuni | 732, 528 → 733, 527 · Δ 1.5 / 7 | 1 |
| Templum Minervae | 749, 556 → 747, 556 · Δ 1.7 / 7 | 1 |
| Isis et Serapis · Campus | 751, 586 → 750, 586 · Δ 1.0 / 7 | 1 |
| Templum Veneris | 700, 660 → 701, 660 · Δ 1.3 / 7 | 1 |
| Arcus Tiberii | 625, 686 → 625, 685 · Δ 0.7 / 7 | 1 |
| Crypta Balbi | 708, 730 → 709, 732 · Δ 2.4 / 7 | 1 |
| Forum Holitorium | 786, 819 → 786, 819 · Δ 0.3 / 7 | 1 |
| Aesculapius | 740, 828 → 737, 827 · Δ 3.0 / 7 · building | 1 |
| Forum Suarium | 944, 363 → 943, 360 · Δ 3.1 / 7 | 1 |
| Templum Florae | 1026, 323 → 1026, 322 · Δ 1.0 / 7 | 1 |
| Templum Salutis | 1079, 360 → 1079, 361 · Δ 1.4 / 7 | 1 |
| Templum Sanci · Fides | 931, 448 → 931, 448 · Δ 0.3 / 7 | 1 |
| Forum Romanum | 914, 747 → 912, 746 · Δ 2.2 / 7 | 1 |
| Rupes Tarpeia | 861, 777 → 860, 777 · Δ 1.1 / 7 | 1 |
| Velabrum | 850, 840 → 848, 839 · Δ 2.1 / 7 | 1 |
| Forum Boarium | 833, 879 → 833, 884 · Δ 5.0 / 7 · building | 1 |
| Cloaca Maxima | 794, 899 → 793, 902 · Δ 3.1 / 7 | 1 |
| Atrium Vestae | 963, 787 → 961, 792 · Δ 5.3 / 7 · building | 1 |
| Nova Via | 961, 797 → 963, 795 · Δ 2.9 / 7 | 1 |
| Roma Quadrata | 939, 827 → 936, 830 · Δ 4.2 / 7 | 1 |
| Septizodium | 1015, 975 → 1014, 974 · Δ 1.4 / 7 | 1 |
| Arcus Constantini | 1062, 837 → 1061, 837 · Δ 0.7 / 7 | 1 |
| Templum Telluris | 1077, 711 → 1078, 710 · Δ 1.4 / 7 | 1 |
| Subura | 1095, 653 → 1095, 651 · Δ 1.7 / 7 | 1 |
| Agger | 1291, 323 → 1293, 321 · Δ 2.9 / 7 | 1 |
| Templum Mephitis | 1282, 466 → 1280, 465 · Δ 2.1 / 7 | 1 |
| Isidis Patricia | 1252, 502 → 1252, 503 · Δ 1.3 / 7 | 1 |
| Templum Iunonis Lucinae | 1237, 594 → 1237, 594 · Δ 0.3 / 7 | 1 |
| Arcus Gallieni | 1342, 615 → 1342, 616 · Δ 1.0 / 7 | 1 |
| Nymphaeum Alexandri | 1424, 637 → 1423, 638 · Δ 1.2 / 7 | 1 |
| Castellum aquae · Esquiline | 1274, 719 → 1275, 720 · Δ 1.7 / 7 | 1 |
| Spes Vetus | 1605, 754 → 1605, 754 · Δ 0.3 / 7 | 1 |
| Castellum aquae Claudiae | 1677, 797 → 1677, 798 · Δ 1.1 / 7 | 1 |
| Isis et Serapis · Oppius | 1327, 854 → 1327, 854 · Δ 0.3 / 7 | 1 |
| Macellum Magnum | 1128, 995 → 1124, 997 · Δ 4.6 / 7 | 1 |
| Castra Peregrina | 1157, 1028 → 1160, 1031 · Δ 4.5 / 7 | 1 |
| Domus Lateranorum | 1473, 966 → 1474, 967 · Δ 1.7 / 7 | 1 |
| Fons Camenarum | 1244, 1043 → 1244, 1046 · Δ 3.0 / 7 | 1 |
| Vallis Camenarum | 1172, 1101 → 1173, 1100 · Δ 1.7 / 7 | 1 |
| Sacellum Egeriae | 1155, 1124 → 1156, 1122 · Δ 2.2 / 7 | 1 |
| Honos et Virtus | 1096, 1082 → 1096, 1082 · Δ 0.0 / 7 | 1 |
| Bona Dea | 998, 1087 → 996, 1086 · Δ 2.2 / 7 | 1 |
| Arcus Drusi | 1344, 1388 → 1343, 1389 · Δ 1.5 / 7 | 1 |
| Templum Martis | 1386, 1424 → 1386, 1424 · Δ 0.0 / 7 | 1 |
| Sepulcrum Scipionum | 1327, 1317 → 1327, 1318 · Δ 1.1 / 7 | 1 |
| Sepulcrum Cestii | 815, 1308 → 815, 1308 · Δ 0.3 / 7 | 1 |
| Remuria | 928, 1232 → 927, 1234 · Δ 2.1 / 7 | 1 |
| Saxum Sacrum | 1016, 1140 → 1014, 1142 · Δ 2.8 / 7 | 1 |
| Templum Minervae | 863, 1006 → 865, 1004 · Δ 3.1 / 7 | 1 |
| Templum Iuventutis | 914, 1002 → 912, 1003 · Δ 2.4 / 7 | 1 |
| Thermae Decii | 862, 1033 → 861, 1034 · Δ 1.2 / 7 | 1 |
| Thermae Surae | 916, 1043 → 916, 1044 · Δ 1.0 / 7 | 1 |
| Templum Florae · Aventine | 862, 965 → 859, 970 · Δ 5.7 / 7 | 1 |
| Templum Lunae | 811, 965 → 811, 966 · Δ 1.1 / 7 | 1 |
| Armilustrium | 759, 1114 → 760, 1112 · Δ 2.2 / 7 | 1 |
| Porta Minucia | 725, 1117 → 726, 1117 · Δ 1.1 / 7 | 1 |
| Templum Iunonis Reginae | 826, 1002 → 826, 1002 · Δ 0.0 / 7 | 1 |
| Fortis Fortunae | 594, 1100 → 594, 1100 · Δ 0.0 / 7 | 1 |
| Horti Caesariani | 526, 1060 → 519, 1063 · Δ 7.5 / 7 · building · walk stops 8.7 px away | 0 |
| Arx | 345, 905 → 347, 906 · Δ 2.5 / 7 | 1 |
| Porta Collina | 1264, 236 → 1265, 238 · Δ 2.4 / 7 | 1 |
| Porta Viminalis | 1326, 382 → 1327, 383 · Δ 1.9 / 7 | 1 |
| Porta Salutaris | 1046, 375 → 1047, 373 · Δ 2.1 / 7 | 1 |
| Porta Sanqualis | 893, 465 → 893, 465 · Δ 0.5 / 7 | 1 |
| Porta Ratumena | 852, 641 → 852, 642 · Δ 1.0 / 7 | 1 |
| Porta Esquilina | 1330, 610 → 1331, 611 · Δ 1.9 / 7 | 1 |
| Porta Querquetulana | 1393, 837 → 1394, 836 · Δ 1.4 / 7 | 1 |
| Porta Caelimontana | 1367, 918 → 1366, 918 · Δ 1.0 / 7 | 1 |
| Porta Capena | 1063, 1055 → 1065, 1056 · Δ 2.5 / 7 | 1 |
| Porta Raudusculana | 1049, 1186 → 1048, 1184 · Δ 2.2 / 7 | 1 |
| Porta Lavernalis | 887, 1184 → 886, 1183 · Δ 1.2 / 7 | 1 |
| Porta Navalis | 745, 1166 → 748, 1167 · Δ 3.3 / 7 | 1 |
| Porta Trigemina | 784, 936 → 784, 938 · Δ 2.0 / 7 | 1 |
| Murus Servii Tullii | 1354, 509 → 1352, 511 · Δ 3.1 / 7 | 1 |
| Campus Esquilinus | 1497, 590 → 1501, 592 · Δ 4.8 / 7 | 1 |
| Collis Hortorum | 1134, 138 → 1130, 137 · Δ 4.1 / 7 | 1 |
| Columna Traiani | 896, 626 → 897, 626 · Δ 1.3 / 7 | 1 |
| Porta Fontinalis | 874, 665 → 873, 664 · Δ 1.2 / 7 | 1 |
| Porta Naevia | 1047, 1112 → 1047, 1112 · Δ 0.3 / 7 | 1 |
| Porticus Argonautarum | 766, 515 → 767, 516 · Δ 1.7 / 7 | 1 |
| Domus Vectiliana | 1131, 910 → 1131, 908 · Δ 2.0 / 7 | 1 |
| Castellum aquae · Viminal | 1318, 355 → 1319, 359 · Δ 4.5 / 7 | 1 |
