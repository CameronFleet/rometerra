# What Ostia needs from the street types (Rometerra PM, 22 Dec 2026)
| Type | Plots, w x d (count) | Collision height |
|---|---|---|
| insula (small houses) | 15x14 (11), 15x15 (8), 10x9 gabled (25), 10x9 narrow (12) | 9.6, 9.8, 6.4, 8.6 |
| domus | 27x24 (2) | 8 |
| thermopolium | 20x15 (1) | 10 |
| bakery | 16x13 (1) | 7.4 |
| fullonica | 18x14 (1) | 7.6 |
| workshop | shop row 21x7.4 (7), smithy 14x10, kiln 12x9 | 6, 6.5, 6 |
| warehouse | 46x26 (2), 40x22 (1), 42x19.8 flat front (1) | 10, 9, 9.5 |

Near: common house <= 8,000, big building <= 18,000. The town drawn far <= 110,000 in all. Vertex colours only. Nothing solid past the plot line. Seen from all sides and above. Priority: warehouse 46x26 and 40x22, then houses 15x14 and 10x9.

## Second pass: what the plan must respect (Rometerra PM, 22 Dec 2026)
The table above is the first drop and only roughly right (15x15 houses are 2, 15x14 are 15 plus two odd sizes). The live list is `BUILDINGS` in ~/rome-game-m3/ostia.js (193 pieces with walls and gates); places are `PLACES` in the same file. Read only.
- Outline and places may move, quay, gates and main street included. Own save conversion; Rome does not wait.
- Bounds: x 2,124 to 3,270, z within +/-1,400. Keep x 1,800 to 2,060 free for interiors. Flat today, heights allowed.
- House triangles at most 250,000 in any view, 60 frames a second (replaces the 110,000 for the whole town far).
- Final data in the same JSON format as Rome. A rough outline first (shore, wall, main streets, quays, forum), before quests 4.2 and 4.3 are staged.
- Keep every place id. River quay, in one walk: landing, ship, warehouse, warehouse-fight, office, scales; ship to warehouse under about 60 m and clear (he carries sacks). Shore, in this order away from sea-gate: beach, beach-walk-1, beach-fight, beach-walk-2, cove, cove-fight, cove-ship; open sand at least 14 m wide. Also river-mouth, yard-fight, forum, market, bank, temples, hercules, tavern, marsh, porta-romana, and the home- spots.
- Each fight: clear flat ground, 24 m across ideal, 16 m least. Deep water beside the quay. One long view for the arrival film.
- He arrives only by barge. The road outside Porta Romana is scenery, but runs out of sight.
- Setting 49 BC, anything later marked as such. No street that ends in nothing.
