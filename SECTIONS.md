# Rome of legend · four regional commissions

The German ROMA plan is the sole survey. Use the supplied 1840 × 1463 image with north up. Each pixel spans 1.5 world units. The Forum lies at (924,756). Pixel u,v gives X = round((u−924) × 1.5), Z = round((v−756) × 1.5). All eras stand together. The story takes place in January 49 BC.

| Module | Regions and signature buildings | Activity |
|---|---|---|
| games.js | II, III, IV, X · Flavian amphitheatre, Ludus, Palace, golden house | Arena, gladiators and champions |
| thermae.js | VI, XII · great baths of Diocletian and Caracalla, plus Constantine, Titus, Trajan and smaller baths in III, V and IX | Training, healing and the existing neighbourhood bath investigation |
| campus.js | VII, IX, XIV · Pantheon, Hadrian, theatres, naval basin, circuses, gardens and stadium | Veterans, bandits and the garden road |
| castra.js | I, V, VIII, XI, XIII · fortress, temples, warehouses, imperial fora and Circus Maximus | Quay deliveries, garrison and Wall patrol |

Integration supplies catalogue and coordinates, walls, roads, river, relief, water lines, streets, homes, figures, access and story. Builders use local coordinates and supply architecture NOT world placement.

## Builder contract

Each assigned JS module exports one function draw(k,kind,w,d,front). No dependencies or imports. w,d are full local footprint dimensions in WORLD units. Ground y=0. +Z is south toward the entry. West is −x. Centre building at local 0,0. Called twice, first with front=false to draw open, furnished interior, rear and side structures and statues, then front=true for ONLY front wall/stands, doorway arch, roof, occluding sections. Root hides the latter batch as player approaches or enters. Keep an open main doorway 5 wide on +Z, a clear centre lane x=−2..2 from +d/2 through origin and a usable interior plaza. Root supplies animated people and collisions. If custom obstacles needed call k.block(x,z,w,d) for large SOLID features on false pass only, no perimeter needed. Keep floors and rugs BELOW y=.13. Baths and arena can have richly detailed sides, outer walls and furnished rear spaces. Aim for vivid terracotta, ochre, Tyrian red, lapis, teal, mosaic pavements, statuary, bronze, gold and awnings. Distinctive views inside AND out. Human height 2. Columns 5–16. Three.js flat-shaded art.

k has box(x,y,z,w,h,d,color,rotationZ=0,rotationY=0,rotationX=0), cyl(x,y,z,radius,height,color,sides=8,topRadiusMultiplier=1,rotationY=0,rotationX=0,rotationZ=0) [check art.js for exact cyl signature], rock(x,y,z,rx,ry,rz,color,rotationZ=0), stone, ivory, trim, shadow, brick, red, wine, gold, wood, dark, leaf (array of greens). Use k.statue(x,baseY,z,height,color) for detailed standing classical statues provided by integrator. Limit about 3000 primitives per major landmark and 400 per small one. No texture assets, floating type or external resources.
