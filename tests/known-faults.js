// Faults of the live map that the tests have found and nobody has mended yet, by name and place. The run prints them.
// A place that is not named here fails its test, so a new one cannot hide behind the old. When one is mended the run says
// so: take it out. Never add one to make a test pass before somebody has looked at it in the game.
// (Map 1 has none: there every one of these tests must find nothing.)
import assert from 'node:assert/strict'
import { MAP, LIVE } from '../extent.js'

const FAULTS = {
  'high-steps': {
    what: "He goes up more than 0.9 m in one stride.",
    at: `
records: a step of 0.98 m at -88,-69
records: a step of 0.96 m at -79,-75`,
  },
  'street-in-river': {
    what: "The street over the Tiber Island counts as in the river, because the test goes by the river's middle line. It is dry, open ground: no fault in the game.",
    at: `
vicus-trans-tiberim`,
  },
  'bridge-ends': {
    what: "A bridge ends 2.4 to 3.3 m from the nearest street. All can be reached and crossed on foot.",
    at: `
-369,115
-376,127
-403,173
-320,426
-370,400`,
  },
  'street-ends': {
    what: "A street stops without reaching a junction, gate, building or named place. Some end round in open grass, as on the Capitoline at (-136,-107); others only look like it to the test.",
    at: `
river-lane-1 start -239,-13
river-lane-1 end -204,43
river-lane-2 end -182,41
lane-vicus-tuscus-5b1-4-1 end -35,297
lane-clivus-suburanus-1a2-9-2 start 320,-89
lane-clivus-suburanus-1a3-11-1-1 end 334,-56
lane-clivus-suburanus-1a3-12 start 412,-95
lane-clivus-suburanus-1a3-12 end 457,-117
lane-clivus-suburanus-1a4-13-1 end 396,-47
lane-clivus-suburanus-1a4-13-2 start 418,-57
lane-clivus-suburanus-2b1-14 start 396,-266
lane-clivus-suburanus-2b1-15-2 end 517,-423
lane-clivus-suburanus-2b1-16 end 636,-574
lane-clivus-suburanus-2a1-20-1-1 start 503,-279
lane-clivus-suburanus-2a1-20-3 start 562,-356
lane-clivus-suburanus-2a3-22 end 654,-357
lane-alta-semita-1b1-24 end -11,-588
lane-alta-semita-1a1-27 end -43,-508
lane-alta-semita-2b1-29-1-1 start 27,-593
lane-alta-semita-2b1-29-2 end 68,-624
lane-alta-semita-2b2-31-3 end 134,-718
lane-alta-semita-2a1-33 start 230,-648
lane-alta-semita-2a2-35-1 start 219,-595
lane-alta-semita-2a2-35-1 end 264,-629
lane-alta-semita-2a3-36-1-1 start 169,-513
lane-alta-semita-2a3-37-1 start 236,-563
lane-alta-semita-2a3-37-1 end 265,-585
lane-alta-semita-2a4-40 start 267,-541
lane-alta-semita-2a4-40 end 277,-548
lane-alta-semita-3b1-42 start 288,-783
lane-alta-semita-3b1-43 end 322,-805
lane-alta-semita-3b1-44 start 392,-854
lane-alta-semita-3b2-46 start 388,-895
lane-alta-semita-3b3-47 start 424,-963
lane-alta-semita-3a1-48-2 end 297,-695
lane-alta-semita-3a1-49 end 663,-946
lane-alta-semita-3a2-50-1-1 start 313,-662
lane-alta-semita-3a2-51 end 666,-904
lane-alta-semita-3a3-52-1 start 300,-610
lane-alta-semita-3a3-54 end 679,-869
lane-alta-semita-3a4-55 end 687,-831
lane-via-nomentana-1b1-56 end 747,-1109
lane-via-nomentana-1a1-57 start 727,-993
lane-via-nomentana-1a1-57 end 809,-1056
lane-via-nomentana-in-1b1-58 start -81,-587
lane-via-nomentana-in-1a2-60 start -68,-472
lane-via-nomentana-in-1a3-61 end -64,-435
lane-via-salaria-2b1-62 start 651,-1196
lane-via-salaria-2b1-62 end 671,-1029
lane-via-salaria-2a1-63 start 570,-1209
lane-via-salaria-2a2-64 start 554,-1035
lane-vicus-longus-1b1-66-1 end 196,-281
lane-vicus-longus-1b2-67-1 start 164,-218
lane-vicus-longus-1b2-67-1 end 162,-243
lane-vicus-longus-1b2-67-2 start 161,-273
lane-vicus-longus-1b2-67-2 end 160,-289
lane-vicus-longus-1b3-68 end 129,-194
lane-vicus-longus-1b3-69-1 start 125,-264
lane-vicus-longus-1b4-71-1 end 89,-253
lane-vicus-longus-1b4-71-2 start 86,-304
lane-vicus-longus-1b4-71-2 end 85,-333
lane-vicus-longus-2b2-79-1 start 184,-416
lane-vicus-longus-2b2-79-2-1 end 237,-534
lane-vicus-longus-2b3-80-1 end 135,-395
lane-vicus-longus-2b3-80-2-1 start 150,-428
lane-vicus-longus-2a1-82-1 end 294,-386
lane-vicus-longus-2a2-83-1 end 329,-374
lane-vicus-longus-2a2-83-2 start 350,-422
lane-vicus-longus-2a3-85-1 end 375,-390
lane-vicus-longus-3b1-86-1 start 350,-567
lane-vicus-longus-3b1-86-1 end 506,-630
lane-vicus-longus-3b2-87-1 start 372,-615
lane-vicus-longus-3b2-87-1 end 492,-663
lane-vicus-longus-3b3-88 end 382,-658
lane-vicus-longus-3a1-90-2 end 429,-516
lane-vicus-longus-3a1-90-3-1 start 477,-535
lane-vicus-longus-3a1-90-3-1 end 518,-551
lane-vicus-longus-3a2-91-1-1 end 458,-488
lane-vicus-longus-3a2-91-2 start 496,-503
lane-vicus-longus-3a3-93 start 390,-422
lane-vicus-longus-4b3-95 end 706,-807
lane-vicus-longus-4a1-96 start 562,-569
lane-vicus-longus-out-1a1-100 start 772,-671
lane-vicus-longus-out-1a1-100 end 1020,-777
lane-vicus-patricius-1b1-101-1-1 start 358,-247
lane-vicus-patricius-1b2-103-1 end 362,-310
lane-vicus-patricius-1b2-103-2-1 end 398,-354
lane-vicus-patricius-1b3-105 start 407,-422
lane-vicus-patricius-1a2-106 start 534,-285
lane-vicus-patricius-2b1-108 end 534,-466
lane-vicus-patricius-2b1-110 start 614,-576
lane-vicus-patricius-2a1-113 end 771,-662
lane-vicus-patricius-2a2-114 end 786,-620
lane-vicus-patricius-2a3-115 end 798,-576
lane-via-tiburtina-in-1b1-116 start 490,-281
lane-via-tiburtina-in-1b1-117 end 554,-294
lane-via-tiburtina-in-1a1-119-1 end 458,-195
lane-via-tiburtina-in-1a1-119-2-1 start 497,-203
lane-via-tiburtina-in-1a1-119-2-1 end 509,-206
lane-via-tiburtina-in-1a1-119-3 start 552,-215
lane-via-tiburtina-in-1a2-120-1 end 503,-168
lane-via-tiburtina-in-1a3-121-1 start 475,-125
lane-via-tiburtina-in-1a3-121-1 end 507,-132
lane-via-tiburtina-in-1a4-122-1 end 500,-93
lane-via-tiburtina-in-4a3-134 end 761,-162
lane-via-tiburtina-1b1-135 end 1038,-411
lane-via-tiburtina-1b2-136 end 802,-369
lane-via-tiburtina-1b3-137 end 799,-406
lane-via-tiburtina-1a1-138 start 849,-263
lane-via-tiburtina-1a1-139 start 902,-281
lane-via-tiburtina-1a1-139 end 1035,-326
lane-via-tiburtina-2b1-140 start 1088,-424
lane-via-tiburtina-2b1-140 end 1163,-435
lane-via-tiburtina-2a1-141 end 1206,-361
lane-via-praenestina-1b1-142 end 959,-219
lane-via-praenestina-1a1-144 end 961,-129
lane-via-praenestina-1a3-145 start 766,-146
lane-via-praenestina-1a3-145 end 788,-136
lane-via-praenestina-1a4-146 end 781,-98
lane-via-praenestina-2b1-147 end 1388,-50
lane-via-praenestina-2a1-148 start 979,-122
lane-via-praenestina-2a1-148 end 1092,-79
lane-via-praenestina-2a1-150 start 1317,8
lane-via-praenestina-2a1-150 end 1325,11
lane-via-praenestina-3a1-153 end 1448,50
lane-via-praenestina-2-1b1-154 start 820,-269
lane-via-praenestina-2-1b1-154 end 827,-262
lane-via-praenestina-2-1a1-155 start 758,-218
lane-via-praenestina-2-2b1-156 end 1255,-297
lane-via-praenestina-2-2a1-157 start 808,-198
lane-via-praenestina-2-2a1-159 end 1289,-219
lane-via-labicana-in-1b1-161 end 561,98
lane-via-labicana-in-1b1-162 start 580,99
lane-via-labicana-in-1b2-163 start 428,56
lane-via-labicana-in-1b2-163 end 443,57
lane-via-labicana-in-1b2-164 end 808,73
lane-via-labicana-in-1b3-166-1 end 563,26
lane-via-labicana-in-1b3-166-2 start 655,30
lane-via-labicana-in-1b3-166-2 end 809,36
lane-via-labicana-in-1b4-167-2 end 804,0
lane-via-labicana-in-1a1-168 end 827,187
lane-via-labicana-in-1a2-169 start 502,209
lane-via-labicana-in-1a2-169 end 828,223
lane-via-labicana-in-1a4-171 end 479,280
lane-via-labicana-in-1a4-172 end 589,285
lane-via-labicana-1a1-177 start 865,189
lane-via-labicana-1a1-177 end 871,190
lane-via-labicana-2b1-179 end 1309,-3
lane-via-labicana-2a1-180 start 902,184
lane-via-labicana-3a1-181 start 1449,65
lane-via-labicana-3a1-181 end 1481,82
lane-via-appia-in-1b1-182 start 224,491
lane-via-appia-in-1a1-185 end 204,574
lane-via-appia-2a1-187 end 281,617
lane-via-appia-4b4-188 end 472,521
lane-via-ardeatina-1a1-191 end 569,1078
lane-via-ardeatina-2a1-192 start 570,1102
lane-via-ardeatina-2a1-192 end 580,1186
lane-via-ostiensis-1b1-193-1 start -53,855
lane-via-ostiensis-1b1-193-1 end -121,1003
lane-via-ostiensis-1b2-195-1 end -44,922
lane-via-ostiensis-1b3-196 start 18,873
lane-via-ostiensis-1b3-196 end -17,948
lane-via-ostiensis-1a1-197 start -118,806
lane-via-ostiensis-1a1-197 end -210,1004
lane-via-aurelia-2b1-198 start -1004,209
lane-via-aurelia-2b2-199 start -907,138
lane-via-aurelia-2b2-199 end -888,132
lane-via-aurelia-2a1-200 end -1037,304
lane-via-aurelia-2a2-202 start -905,298
lane-via-aurelia-2a2-202 end -838,275
lane-via-aurelia-2a3-203 start -901,334
lane-via-aurelia-2a4-204 start -892,370
lane-via-aurelia-2a4-204 end -877,364
lane-via-aurelia-2a4-205 start -869,362
lane-via-aurelia-2a4-205 end -856,358
lane-via-aurelia-2a4-206 start -844,354
lane-via-aurelia-2a4-206 end -816,344
lane-via-aurelia-3b1-207 end -820,150
lane-via-aurelia-3a2-209 start -826,272
lane-via-aurelia-3a2-209 end -763,254
lane-via-aurelia-3a3-210 end -756,289
lane-via-aurelia-3a4-211 start -802,340
lane-via-aurelia-4b1-212 start -759,140
lane-via-aurelia-4b2-214 start -714,107
lane-via-aurelia-4b2-214 end -696,108
lane-via-aurelia-4b2-215 end -590,115
lane-via-aurelia-4b3-216 start -661,74
lane-via-aurelia-4b3-216 end -653,75
lane-via-aurelia-4a1-218 end -442,241
lane-via-aurelia-4a2-219 start -752,257
lane-via-aurelia-4a3-220 start -750,293
lane-via-aurelia-4a3-220 end -515,309
lane-via-aurelia-4a4-221 end -573,341
lane-via-aurelia-5b1-222 start -421,160
lane-via-aurelia-5b1-222 end -413,160
lane-via-aurelia-5b1-224 start -177,148
lane-via-aurelia-5a1-225 start -428,240
lane-via-aurelia-5a1-225 end -384,238
lane-via-aurelia-5a3-229 start -253,304
lane-via-aurelia-6b1-230 end -141,135
lane-via-aurelia-2-3b1-233 start -970,384
lane-via-aurelia-2-3b1-233 end -980,386
lane-via-campana-2b1-234 start -316,264
lane-via-campana-2b1-235 start -342,311
lane-via-campana-2b4-237 start -230,332
lane-via-campana-2a1-240 start -404,258
lane-via-campana-2a1-240 end -480,398
lane-via-campana-2a3-242 start -525,331
lane-via-campana-2a3-242 end -541,360
lane-via-campana-3b1-243 end -443,485
lane-via-campana-3a1-244 start -486,405
lane-via-campana-3a3-246 start -548,370
lane-via-campana-3a4-248 start -581,354
lane-via-campana-3a4-248 end -628,424
lane-via-campana-4a1-250 start -604,577
lane-via-campana-4a1-250 end -740,723
lane-via-campana-4a2-251 end -700,627
lane-via-campana-4a4-253 end -722,545
lane-via-campana-4a4-254 end -779,605
lane-via-triumphalis-5b1-255 end -797,67
lane-via-triumphalis-5b1-256 start -774,105
lane-via-triumphalis-5b1-256 end -763,124
lane-via-triumphalis-5a1-257 start -884,75
lane-via-triumphalis-5a1-257 end -846,141
lane-via-triumphalis-5a2-258 start -905,111
lane-via-pinciana-1b1-259 end -160,-626
lane-via-pinciana-1a1-260 start -76,-606
lane-via-pinciana-2b1-261 start -153,-650
lane-via-pinciana-2b1-261 end -28,-814
lane-via-pinciana-2b2-262 start -180,-674
lane-via-pinciana-2b2-262 end -120,-753
lane-via-pinciana-2b3-263 end -160,-759
lane-via-pinciana-2a1-264 end 47,-781
lane-via-pinciana-3b1-265 start -68,-867
lane-via-pinciana-3b1-265 end -72,-874
lane-via-pinciana-3a1-266 start 48,-823
lane-via-pinciana-4b1-267 start -79,-898
lane-via-pinciana-4b1-267 end -79,-978
lane-via-pinciana-5b1-268 start -67,-1002
lane-via-pinciana-6b1-269 end -9,-1037
lane-via-pinciana-7b1-270 start -6,-1035
lane-via-pinciana-7b1-270 end 9,-1054
lane-via-pinciana-7a1-271 start 57,-986
lane-via-pinciana-7a1-271 end 162,-1115
lane-via-aurelia-nova-4b3-273 start -814,-591
lane-via-aurelia-nova-4a1-274 start -962,-550
lane-via-aurelia-nova-5b1-275 start -879,-544
lane-via-aurelia-nova-5b1-275 end -865,-546
lane-via-aurelia-nova-5b1-276 start -828,-552
lane-via-aurelia-nova-5a1-279 start -837,-470
lane-via-aurelia-nova-5a2-280 start -773,-443
lane-via-aurelia-nova-5a3-281 start -716,-415
lane-via-aurelia-nova-5a3-281 end -706,-416
lane-via-aurelia-nova-5a3-282 end -652,-424
lane-via-aurelia-nova-6b2-284 start -598,-616
lane-via-aurelia-nova-6b2-284 end -586,-617
lane-via-aurelia-nova-7b1-286 end -286,-553
lane-via-aurelia-nova-7a1-289 start -506,-495
lane-via-aurelia-nova-7a1-289-2 start -380,-483
lane-via-aurelia-nova-7a1-289-2 end -287,-474
lane-via-aurelia-nova-7a2-291 start -383,-447
lane-via-aurelia-nova-7a3-293 start -389,-411
lane-via-aurelia-nova-8b1-295 start -201,-569
lane-via-aurelia-nova-8a1-296 start -279,-475
lane-via-aurelia-nova-8a1-296 end -241,-482
lane-via-aurelia-nova-8a1-297 start -167,-495
lane-via-aurelia-nova-8a2-299 start -279,-438
lane-via-aurelia-nova-8a2-299 end -272,-440
lane-via-aurelia-nova-8a2-301 start -118,-466
lane-via-aurelia-nova-8a2-301 end -101,-469
lane-via-aurelia-nova-8a3-302 start -82,-436
lane-via-asinaria-1b1-303 end 1158,343
lane-via-asinaria-1a1-304 end 1110,413
lane-via-asinaria-1a3-305 end 834,419
lane-via-asinaria-1a4-306 start 806,449
lane-via-asinaria-1a4-306 end 821,453
lane-clivus-scauri-1b1-307-1 start 181,326
lane-clivus-scauri-1b1-307-1 end 187,329
lane-clivus-scauri-2b1-310-2 end 301,345
lane-clivus-scauri-2b2-311-1 start 248,303
lane-clivus-scauri-2b2-311-1 end 279,306
lane-clivus-scauri-2a1-312-1-2 end 275,419
lane-clivus-scauri-2a2-314 start 295,458
lane-clivus-scauri-4b2-315 start 541,378
lane-clivus-scauri-4b2-315 end 548,381
lane-clivus-scauri-4a1-316-1 start 422,448
lane-clivus-scauri-4a1-316-2-1 start 467,468
lane-clivus-scauri-4a1-316-2-1 end 504,485
lane-clivus-scauri-4a2-317-1-1 start 409,482
lane-clivus-scauri-4a2-317-1-1 end 444,498
lane-clivus-scauri-4a2-317-2 end 489,518
lane-clivus-scauri-4a3-318-1 start 422,527
lane-clivus-scauri-5b1-319-1-1 start 547,424
lane-clivus-scauri-5b1-319-2 end 585,474
lane-clivus-scauri-5b1-319-3-1 start 603,498
lane-clivus-scauri-5b4-322 start 635,360
lane-clivus-scauri-out-1b2-324 end 692,554
lane-clivus-scauri-out-1b3-325 end 719,536
lane-clivus-scauri-out-1b4-326 end 755,517
lane-vicus-capitis-africae-1b1-328 start 490,279
lane-vicus-capitis-africae-1b1-328 end 525,368
lane-vicus-capitis-africae-1b2-329 start 509,228
lane-vicus-capitis-africae-1b4-331 end 634,350
lane-vicus-capitis-africae-1a1-332-2 end 457,397
lane-vicus-pallacinae-5a1-333 end -988,-489
lane-vicus-pallacinae-5a1-334 end -931,-461
lane-vicus-pallacinae-6b1-335 start -824,-453
lane-vicus-pallacinae-6b2-336 end -662,-332
lane-vicus-pallacinae-6a1-338 start -917,-440
lane-vicus-pallacinae-6a1-338 end -745,-255
lane-vicus-pallacinae-6a2-339 start -904,-374
lane-vicus-pallacinae-6a2-339 end -890,-359
lane-vicus-pallacinae-6a2-340 start -881,-349
lane-vicus-pallacinae-7b1-342 end -626,-210
lane-vicus-pallacinae-7b2-343 start -656,-323
lane-vicus-pallacinae-7b2-343 end -607,-247
lane-vicus-pallacinae-7a1-345 start -744,-251
lane-vicus-pallacinae-9a1-348 start -567,-76
lane-vicus-pallacinae-9a2-350 start -556,-34
lane-vicus-pallacinae-9a2-350 end -400,18
lane-vicus-pallacinae-10b2-352 end -274,-92
lane-vicus-pallacinae-11b2-355-1 start -245,-83
lane-vicus-pallacinae-11b2-355-1 end -232,-79
lane-vicus-pallacinae-11b2-355-2 start -225,-77
lane-vicus-pallacinae-12a2-360 end -208,116
lane-vicus-tiberinus-1b1-361 start -570,-1191
lane-vicus-tiberinus-1b1-361 end -570,-1173
lane-vicus-tiberinus-2b1-362 start -561,-1168
lane-vicus-tiberinus-2b1-362 end -497,-1049
lane-vicus-tiberinus-3b1-363 start -462,-971
lane-vicus-tiberinus-3b1-363 end -462,-953
lane-vicus-tiberinus-4b1-365 start -467,-819
lane-vicus-tiberinus-4b2-366 start -452,-759
lane-vicus-tiberinus-4b2-366 end -481,-689
lane-vicus-tiberinus-4b3-367 start -416,-753
lane-vicus-tiberinus-4b3-367 end -418,-747
lane-vicus-tiberinus-4b3-368 end -448,-675
lane-vicus-tiberinus-5b1-369 end -655,-600
lane-vicus-tiberinus-5b2-371 start -559,-623
lane-vicus-tiberinus-6b1-372 start -664,-597
lane-vicus-tiberinus-6b1-372 end -710,-587
lane-vicus-tiberinus-6b1-373 start -750,-579
lane-vicus-tiberinus-6b1-373 end -763,-576
lane-vicus-tiberinus-6b1-374 start -821,-564
lane-vicus-tiberinus-6b1-374 end -829,-562
lane-vicus-tiberinus-6b1-375 start -866,-554
lane-vicus-tiberinus-6b1-375 end -881,-551
lane-vicus-tiberinus-8b1-376 end -972,-442
lane-vicus-tiberinus-9b1-377 start -968,-442
lane-vicus-tiberinus-9b1-377 end -910,-359
lane-vicus-tiberinus-9b1-378 start -897,-341
lane-vicus-tiberinus-13a1-381 start -622,9
lane-vicus-tiberinus-13a1-381 end -570,-54
lane-vicus-tiberinus-13a2-382 start -591,28
lane-vicus-tiberinus-13a2-382 end -555,-15
lane-vicus-tiberinus-13a3-383 start -556,42
lane-vicus-trans-tiberim-1b3-385 start -548,136
lane-vicus-trans-tiberim-1b3-385 end -547,130
lane-vicus-trans-tiberim-3b2-387 start -419,47
lane-vicus-trans-tiberim-3b2-387 end -415,40
lane-vicus-trans-tiberim-4b1-389 end -358,23
lane-vicus-trans-tiberim-4a1-390 end -314,87
lane-vicus-trans-tiberim-4a2-391 start -280,102
lane-vicus-portae-3a1-394 end -706,-155
lane-vicus-portae-3a1-395 start -694,-122
lane-clivus-publicius-1a1-399 end -208,427
lane-clivus-publicius-1a3-401 end -288,454
lane-clivus-publicius-2b1-403 end -83,445
lane-clivus-publicius-3b1-406-1 start -40,697
lane-clivus-publicius-3a1-408-1 start -119,680
lane-clivus-publicius-3a1-408-1 end -116,714
lane-clivus-publicius-4b1-412 start 185,567
lane-clivus-publicius-4b1-413 end 288,491
lane-clivus-publicius-4a1-417-1 start 10,789
lane-clivus-publicius-4a1-417-1 end 21,781
lane-clivus-publicius-4a1-418-1 start 74,742
lane-clivus-publicius-4a1-418-1 end 126,705
lane-clivus-publicius-4a1-418-2 start 150,687
lane-clivus-publicius-4a1-418-2 end 163,678
lane-clivus-publicius-4a1-418-3-1 start 178,667
lane-clivus-publicius-4a1-418-3-1 end 194,655
lane-clivus-publicius-4a1-418-4 start 228,630
lane-clivus-publicius-4a1-419 start 350,542
lane-clivus-publicius-4a1-419 end 375,523
lane-clivus-publicius-4a2-421-1-1 start 44,809
lane-clivus-publicius-4a2-421-2 end 196,698
lane-pons-approach-1-1b1-427 start -691,58
lane-pons-approach-1-1b2-428 start -682,102
lane-pons-approach-1-2b1-429 end -748,108
lane-pons-approach-3-2a1-430-1 end -246,418
lane-pons-approach-4-1b1-432 start -396,430
lane-pons-approach-4-1b4-433 start -473,512
lane-pons-approach-4-1b4-433 end -478,509
lane-pons-approach-4-1a3-435 start -326,298
lane-argiletum-1b1-436 start 259,-135
lane-argiletum-1b1-436 end 251,-132
lane-argiletum-1a1-438 start 345,-243
lane-argiletum-1a1-439 start 185,-192
lane-argiletum-1a2-440 start 146,-218
lane-argiletum-1a2-440 end 129,-213
lane-via-flaminia-urbs-1b1-449 start -431,-1262
lane-via-flaminia-urbs-1a1-450 start -507,-1234
lane-via-flaminia-urbs-3b1-453 end -206,-596
lane-via-flaminia-urbs-3b1-454 start -161,-476
lane-via-flaminia-urbs-3b1-454 end -152,-450
lane-via-flaminia-urbs-3b2-455 start -229,-760
lane-via-flaminia-urbs-3b2-455 end -179,-626
lane-via-flaminia-urbs-3b3-456 start -191,-760
lane-via-flaminia-urbs-3b3-458 end -91,-495
lane-via-flaminia-urbs-3a1-459 end -287,-582
lane-via-flaminia-urbs-3a1-460 start -280,-564
lane-via-flaminia-urbs-3a2-462 start -392,-761
lane-via-flaminia-urbs-3a2-463 start -266,-423
lane-via-flaminia-urbs-4b1-465 start -149,-440
lane-via-flaminia-urbs-4b2-466 start -112,-442
lane-via-flaminia-urbs-4b3-467 end -42,-337
lane-via-flaminia-urbs-4a3-471 end -266,-301
lane-via-flaminia-urbs-5a1-473-1 start -166,-210
lane-via-flaminia-urbs-6a1-476-1 end -143,-163
lane-via-flaminia-urbs-6a2-477-1 start -181,-150
lane-via-flaminia-urbs-6a2-477-1 end -169,-138
lane-via-sacra-2b1-482-1 start 292,223
lane-via-sacra-2b1-482-1 end 273,218
lane-via-sacra-7a2-485 start 321,44
lane-via-sacra-8a3-492-1 end 310,-44
lane-vicus-iugarius-4b1-501 end -105,111
lane-vicus-iugarius-4a1-503 end -259,139
lane-vicus-armilustri-1a1-506-1 start -196,477
lane-vicus-armilustri-1a1-506-1 end -211,494
lane-vicus-armilustri-2b1-508-1 start -167,569
lane-vicus-armilustri-2b1-508-1 end -179,591
lane-vicus-armilustri-2a1-509-1 end -263,584
lane-vicus-armilustri-2a1-510 start -276,607
lane-vicus-armilustri-2a1-510 end -280,616
lane-vicus-armilustri-4a1-517-1 start -288,803
lane-vicus-armilustri-4a2-518-1 start -337,755
lane-vicus-armilustri-4a2-518-1 end -328,794
lane-aventine-middle-1a1-520 start -197,678
lane-aventine-docks-1b2-521 start -247,477
lane-aventine-docks-2b6-525 end -161,626
lane-aventine-docks-2a1-526 start -415,569
lane-aventine-docks-2a1-526 end -418,576
lane-aventine-docks-3a1-530 start -421,588
lane-aventine-docks-3a1-530 end -440,658
lane-aventine-docks-3a1-531 end -449,694
lane-aventine-docks-6b1-536 start -342,811
lane-aventine-docks-6a1-537 end -440,910
lane-aventine-east-2a1-541-1 start -6,587
lane-aventine-east-2a1-541-1 end 25,611
lane-aventine-east-3b1-544 end 96,609
lane-aventine-east-3a1-545 start 23,622
lane-aventine-east-3a1-545 end 31,665
lane-aventine-south-1a1-550-1 start -206,770
lane-aventine-south-1a1-550-2 end -125,781
lane-clivus-suburanus-1a4-574 start 377,-44
lane-clivus-suburanus-1a4-575 end 395,-52
lane-vicus-longus-2b1-578 start 237,-443
lane-vicus-longus-2b1-578 end 245,-466
lane-via-praenestina-1a1-581 start 775,-224
lane-via-praenestina-1a1-581 end 792,-215
lane-clivus-scauri-5a1-587-1 start 526,523
lane-clivus-scauri-5a1-587-1 end 535,534
lane-clivus-publicius-4b1-592-1 start 300,483
lane-via-praenestina-2-1a1-602 start 1238,-211
lane-argiletum-2a1-607 start 303,-244
lane-via-sacra-2b1-610 end 321,233
lane-via-sacra-2b4-611 start 287,329
lane-vicus-armilustri-3a1-615 start -303,711
lane-vicus-armilustri-3a1-615 end -305,719
lane-aventine-docks-3b2-619 end -325,623
lane-clivus-asyli-3b1-623 start -202,-145
lane-new-0-599 end 333,551
lane-new-0-600 end 111,71
lane-new-0-609-1 start 374,-328
lane-new-0-612 end 748,-73
lane-new-0-614 end 697,400
lane-new-0-615 end 720,400
lane-new-0-616 end 744,402
lane-new-0-619-1 end 334,451
lane-new-0-622-1 end 7,675
lane-new-1-627 end 829,-31
lane-new-1-628 end 640,309
lane-new-2-632 end 699,-39
clivus-capitolinus-3 end -138,32
steps-arx end -136,-107
viminal-walk-3 end 371,-477
jupiter-ridge end -154,38
way-theatre-north-side-passage start -569,-239
severus-way-west end -43,-69`,
  },
  'street-stubs': {
    what: "A street runs on a little past its last junction.",
    at: `
river-lane-1 start runs 27 m past river-link-1
esquiline-foot end runs 5 m past lane-via-sacra-8a2-491
lane-clivus-suburanus-2a1-20-1-1 start runs 5 m past lane-via-tiburtina-in-1b1-116
lane-clivus-suburanus-2a1-20-1-1 end runs 26 m past lane-via-tiburtina-in-1b1-116
lane-alta-semita-3a4-55 end runs 26 m past way-diocletian-front
lane-vicus-longus-3b3-88 end runs 26 m past lane-alta-semita-3a3-53
lane-vicus-longus-3a3-93 start runs 24 m past lane-vicus-patricius-1b3-105
lane-vicus-longus-3a3-93 end runs 20 m past lane-clivus-suburanus-2b3-18
lane-vicus-longus-out-1a1-100 end runs 16 m past vicus-longus-out
lane-via-tiburtina-in-1b1-116 start runs 15 m past lane-clivus-suburanus-2a1-20-1-1
lane-via-tiburtina-1a1-139 start runs 4 m past lane-via-praenestina-2-2b1-156
lane-via-praenestina-2-2a1-157 start runs 12 m past lane-via-praenestina-1a1-144
lane-via-labicana-2b1-179 end runs 11 m past lane-via-praenestina-2a1-149
lane-vicus-pallacinae-11b2-355-1 start runs 4 m past clivus-asyli
lane-vicus-pallacinae-11b2-355-1 end runs 3 m past clivus-asyli
lane-vicus-pallacinae-11a1-357 start runs 10 m past vicus-pallacinae
lane-vicus-portae-3a1-394 end runs 15 m past vicus-tiberinus
lane-clivus-publicius-1a1-399 end runs 4 m past steps-aventine-foot
lane-clivus-publicius-1a3-401 end runs 12 m past aventine-docks
lane-clivus-publicius-3b1-406-1 start runs 10 m past southdiana-foot
lane-clivus-publicius-3b1-406-1 end runs 16 m past southdiana-foot
lane-via-nova-3b1-425-1 start runs 16 m past clivus-victoriae
lane-vicus-armilustri-2a1-509-1 end runs 15 m past lane-aventine-docks-2b3-524-1
lane-aventine-docks-3b1-527-1 end runs 4 m past lane-aventine-docks-4b1-532
lane-aventine-docks-3a1-530 start runs 30 m past lane-vicus-armilustri-3a5-516
lane-new-0-601 start runs 6 m past lane-clivus-suburanus-2b1-15-1
alley-4 end runs 18 m past quirinal-tip
alley-12 end runs 10 m past vicus-tiberinus
alley-44 end runs 17 m past lane-alta-semita-2a4-39`,
  },
  'paving-under-buildings': {
    what: "The paving reaches under the outline of a building.",
    at: `
way-porticus-hundred-columns theatre@-531.25,-188.75 2.2 m
way-porticus-four-temples theatre@-531.25,-188.75 0.7 m
via-nova vesta@35.01,56.4 0.35 m
way-diocletian-front diocletian@573.75,-765 1.21 m
way-diocletian-north-west diocletian@573.75,-765 0.69 m
way-diocletian-south-east diocletian@573.75,-765 1.19 m
way-diocletian-back-north-west diocletian@573.75,-765 1 m
way-diocletian-back-south-east diocletian@573.75,-765 1 m
circus-walk palatine@65,300 0.62 m
palatium-street palatine@65,300 2.36 m
palatium-garden palatine@65,300 0.96 m
way-circus-starting-gate circus@22.5,422.5 1.47 m
argiletum-foot nerva@91.48,-120.65 0.9 m
lane-via-flaminia-urbs-4b3-467 ulpia@-54.8,-272.24 0.9 m
way-ulpia-south-west-back-door ulpia@-54.8,-272.24 2.2 m
way-ulpia-north-east-back-door ulpia@-54.8,-272.24 2.2 m
way-caracalla-front house@461.19,764.36 0.4 m
alley-24 house@-377.05,383.6 0.37 m
way-ulpia-south-west-back-door house@-117.85,-241.55 0.63 m
lane-argiletum-4a1-448 house@159.54,-23.89 0.92 m
alley-38 house@-390.05,901.19 0.76 m
lane-via-tiburtina-in-1a1-118-1 house@389.05,-171.74 0.62 m
lane-new-0-604 house@716.44,-601.03 0.47 m
alley-11 house@441.23,101.65 0.67 m
alley-42 house@239.62,346.84 0.61 m
alley-29 house@-260.21,426.72 0.67 m
lane-vicus-tuscus-4a1-3 house@-114.55,131.79 0.5 m
lane-clivus-suburanus-2a1-20-3 house@704.62,-525.68 0.4 m
alley-16 house@278.78,-336.52 0.37 m
lane-clivus-scauri-2b1-310-2 house@271.36,332.72 0.26 m
lane-vicus-longus-1a3-76 house@337.19,-267.51 0.34 m
lane-new-0-598-2 house@500.71,199.8 0.27 m
lane-clivus-publicius-1b2-398 house@-153.9,336.01 0.74 m
lane-clivus-publicius-4b2-414 house@118.47,581.17 1.27 m
lane-via-sacra-7a2-485 house@310.35,32.03 0.38 m
lane-via-flaminia-urbs-4b4-468 house@-41.29,-462.63 0.57 m
alley-30 house@151.37,-303.36 1.03 m
alley-18 house@502.62,-496.86 0.59 m
lane-vicus-tiberinus-5b2-370 house@-546.97,-624.22 0.65 m
lane-via-labicana-in-1a3-583 house@525.24,246.39 0.25 m
alley-22 house@-163.09,677.96 0.51 m
alley-28 house@257.96,260.4 1.28 m
alley-2 house@140.98,-386.53 0.54 m
lane-clivus-scauri-out-1b3-325 house@672.47,482.96 0.28 m
lane-vicus-longus-3b3-89 house@459.75,-698.36 0.47 m
lane-via-flaminia-urbs-4b4-468 house@-44.31,-439.05 0.31 m
alley-42 house@223.99,363.7 0.43 m
lane-vicus-pallacinae-12a1-359 house@-173.51,86.48 0.44 m
lane-vicus-longus-4a1-97 house@653.96,-602.77 0.8 m
alley-29 house@-275.21,427 0.6 m
lane-vicus-pallacinae-11b2-355-2 house@-205.03,-81 0.46 m
lane-clivus-suburanus-2a1-20-2-1 house@556.08,-332.83 1.17 m
alley-4 house@132.69,-278.34 0.5 m
armilustri-round house@-288.4,840.15 1.6 m
aemilia-end house@59.12,-56.08 0.82 m`,
  },
  'lanes-in-outlines': {
    what: "A lane runs inside the outline of a great building. The ground there is open: courts and passages, not walls.",
    at: `
argiletum-foot nerva@91.48,-120.65
circus-walk palatine@65,300
way-ulpia-south-west-back-door ulpia@-54.8,-272.24
way-ulpia-north-east-back-door ulpia@-54.8,-272.24
way-porticus-hundred-columns theatre@-531.25,-188.75
palatium-street palatine@65,300
palatium-garden palatine@65,300
way-diocletian-north-west diocletian@573.75,-765
way-diocletian-south-east diocletian@573.75,-765`,
  },
  'houses-overlap': {
    what: "A house stands inside the square drawn round the Basilica Ulpia, on open ground beside the building: looks right in the game.",
    at: `
ulpia@-54.8,-272.24 / house@-121.6,-257.22
ulpia@-54.8,-272.24 / house@-48.63,-334.01
ulpia@-54.8,-272.24 / house@-36.59,-330.39`,
  },
  'same-houses': {
    what: "Two houses of one model and colour stand within 32 m of each other.",
    at: `
insula/row twice at 447.56,-252.12 and 453.95,-222.08
thermopolium/row twice at 297.04,-459.81 and 309.51,-487.87
insula/balcony twice at 687.89,-686.73 and 680,-657.83
bakery/row twice at 542.29,124.52 and 569.96,125.71
insula/row twice at 713.85,1025.54 and 703.05,1055.15
insula/row twice at -1003.27,237.86 and -1006.6,265.39
horreum/oil twice at -341.39,253.23 and -337.6,284.92
insula/tower twice at -494.11,512.46 and -521.24,508.07
insula/row twice at -492.15,464.43 and -516.64,467.82
insula/row twice at -1083.18,-611.65 and -1114.18,-608.11
insula/row twice at -363.45,-508.53 and -378.41,-536.65
insula/row twice at -673.37,-233.26 and -703.8,-230.6
horreum/oil twice at -399.53,854.42 and -419.09,857.14
insula/row twice at -121.02,734.24 and -135.32,751.95
insula/cottage twice at -275.21,427 and -246.83,432.9
thermopolium/row twice at 452,554 and 464.52,524.86
domus/garden twice at 122.25,-630.23 and 150.23,-623.13
domus/old twice at 773.29,-1062.88 and 800.97,-1060.73
domus/garden twice at -380.96,619.37 and -403.98,630.41
insula/modest twice at 617.09,-925.03 and 638.67,-918.48
insula/low twice at 452.11,-598.43 and 442.65,-613.59
insula/cottage twice at -718.54,-560.65 and -731.16,-573.54
insula/low twice at -289.08,-482.63 and -257.72,-487.68
insula/cottage twice at -916.28,-355.61 and -888.92,-367.95
insula/cottage twice at -739.09,-133.21 and -745.07,-157.99
insula/cottage twice at -224.31,-623.12 and -215.31,-640.7
insula/leaning twice at -382.59,697.28 and -360.56,682.98
insula/cottage twice at 581.13,-368.36 and 598.62,-390.98
domus/garden twice at 280.66,-305.88 and 278.78,-336.52
insula/cottage twice at 479.87,481.97 and 489.53,510.07
insula/leaning twice at 505.68,294.94 and 514.54,317.25
insula/cottage twice at -385.43,-7.59 and -399.09,10.62
insula/modest twice at -706.02,-125.46 and -715.39,-154.89
insula/cottage twice at 335.34,-247.15 and 312.29,-239.65
domus/atrium twice at 164.23,-195.25 and 135.81,-205.75
insula/cottage twice at 125.82,416.43 and 128.97,434.99
domus/garden twice at 485.7,-972.14 and 476.9,-988.54
domus/atrium twice at 554.46,219.73 and 571.74,238.99
insula/low twice at -833.83,283.02 and -839.15,304.36
domus/old twice at -517.41,372.17 and -547.23,383.54
vicus/plainb twice at -369.76,-674.9 and -388.97,-673.46
insula/cottage twice at -262.45,-388.15 and -289.44,-402.92
vicus/plain twice at -682.22,568.11 and -709.49,571.44
insula/cottage twice at 804,306 and 827.02,314.4
insula/cottage twice at -844,362 and -868,370
insula/cottage twice at 287.02,351.44 and 285.75,321.85
insula/modest twice at 647.17,422.44 and 666.67,417.26
insula/modest twice at 653.13,370.37 and 641.46,343.65
insula/low twice at 683.87,350.96 and 686.46,381.69
insula/low twice at 704.13,376.51 and 706.38,400.04`,
  },
  'carts-touch': {
    what: "Oncoming carts pass through each other.",
    at: `
seed 6: mulecart via-ardeatina meets mulecart via-appia
seed 7: oxcart argiletum meets oxcart argiletum
seed 7: oxcart argiletum meets mulecart argiletum
seed 7: bernercart argiletum meets mulecart argiletum
seed 7: mulecart argiletum meets mulecart argiletum
seed 7: mulecart argiletum meets oxcart argiletum`,
  },
  'short-shortcuts': {
    what: "A shortcut saves 20 m of walking or less.",
    at: `
basilica-scaffold saves 12 m`,
  },
  'place-labels': {
    what: "At Aquila's door the label names the gate, not his house.",
    at: `
Hilarus: Porta Fontinalis`,
  },
}
// Counted, not named: too many and too small to list.
const COUNTS = {
  'houses-touch': { what: 'Neighbouring houses reach less than 0.12 m into each other.', most: 1586 },
}
const live = MAP.version === LIVE

// `found`: what the test found wrong, one line each, with its place.
export function known(name, found) {
  const { what, at } = (live && FAULTS[name]) || { what: name, at: '' }
  const list = at.trim().split('\n').filter(Boolean)
  const still = list.filter((q) => found.includes(q)), mended = list.filter((q) => !found.includes(q))
  if (still.length) console.log(`KNOWN FAULT ${name}: ${what} ${still.length} of them: ${still.slice(0, 5).join(' | ')}${still.length > 5 ? ' | ...' : ''}`)
  if (mended.length) console.log(`MENDED ${name}: take ${mended.length} out of tests/known-faults.js: ${mended.slice(0, 5).join(' | ')}`)
  assert.deepEqual(found.filter((q) => !list.includes(q)), [], name + ': not among the known faults')
}
export function atMost(name, count) {
  const { what, most } = (live && COUNTS[name]) || { what: name, most: 0 }
  if (count) console.log(`KNOWN FAULT ${name}: ${what} ${count} of them.`)
  assert.ok(count <= most, `${name}: ${count}, and ${most} were known`)
}
