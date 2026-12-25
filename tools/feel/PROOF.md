# Dust at Saturn · round two

**Four red views remain. All four show city scenery hiding a person or the work at hand on the laptop.** Start with [the torch fight](shots/laptop-21-torch-1.svg). The house hides both fighters, even though the driver still wins. The other three are [the bridge](shots/laptop-20-bridge-1.svg), [the packet](shots/laptop-22-packet-0.svg) and [the filing choice](shots/laptop-23-aquila-0.svg).

[Open the offline report](report.html) or inspect [the measurements](results.json). The [earlier proof](round1/PROOF.md) preserves the first blind comparison. This second run was informed by the review list. No scene IDs or expected findings enter the scoring or picture tests.

| Measure | Round one | Round two |
|---|---:|---:|
| Known issues found / partly found / missed | 2 / 3 / 3 | **6 / 2 / 0** |
| Red / amber / green device-step pairs | 35 / 14 / 3 | **4 / 37 / 7** |
| Automatic pairs counted separately | 0 | 4 |
| Pairs with at least one of the reviewed false red alarms | 18 | **0** |
| Standalone page, decimal MB | 36.52 | **4.44** |
| Browser seconds, excluding queue | 112 | 200 |

Round one uses the original blind findings and the owner's revised page totals. Its revision already warned about street controls and demoted batched replies. The two rounds use the same frozen game at **942c86e**. The count of colours changed because the rules and denominator changed. The game did not improve between runs.

## What the new run proved

| # | First | Second | Evidence |
|---|---|---|---|
| 1 | Partial | Partial | The laptop fight ray hit the city 0.99 m before Lucius and 4.47 m before his opponent. At the [phone torch](shots/phone-21-torch-0.svg) two translucent surfaces cover about 93% of unmasked samples with detail visible through them. The [ring](shots/laptop-24-iron-0.svg) and [last step](shots/laptop-26-close-0.svg) have amber sight-line warnings. Both bridge approaches are flagged. The tool cannot tell that bare ground should have been water and a bridge, or verify the whole fight between decisions. |
| 2 | Miss | Found | The [gold desk](shots/phone-07-gold-2.svg) has 84.9% nearly one colour. The [silver desk](shots/phone-08-silver-2.svg) has 83.1%. Both exceed 65%. |
| 3 | Miss | Found | The [wide aisle](shots/laptop-07-gold-0.svg) has a bright left edge running down 59% of its height. The [other direction](shots/laptop-09-rack-0.svg) has a full-height right edge. Only 1280 × 800 tested at this width. |
| 4 | Miss | Found | The strip and street controls remain during [entry](shots/phone-05-enter-0.svg), [the final climb](shots/phone-26-close-0.svg) and [the start of a fight](shots/phone-03-defend-0.svg). This rule first appeared in the round-one revision. It fires on ten steps per route. |
| 5 | Partial | Found | The [phone runner](shots/phone-14-runner-1.svg) has a connected low-detail foreground patch of 2.4%. On the [laptop](shots/laptop-14-runner-1.svg) it is 4.4%. Both match solid foreground tiles. The [new quest](shots/phone-14-runner-0.svg) and a later level banner are independently flagged. The red hem is no longer blamed for hiding itself. |
| 6 | Partial | Found | The [phone aisle](shots/phone-07-gold-0.svg) is measured at 80° down with Lucius foreshortened. The warning now identifies the top-down camera problem. A person must still decide if the shelves and lamp tell the story. |
| 7 | Found | Found | The [plea](shots/phone-19-plea-0.svg) and [filing choice](shots/phone-23-aquila-0.svg) each have five lines. Twelve phone steps have overlong text, including a notice. No laptop step exceeded two lines. |
| 8 | Found | Partial | The [Sparrow banner](shots/laptop-15-sparrow-4.svg) covers Lucius. The new ring sample caught dialogue instead of a level banner. The same rule still detects the banner when run offline on the [old ring frame](round1/shots/laptop-24-iron-0.svg). Only the new capture counts here. |

These are eight review items, some overlapping. A different fault on the same step earns no credit. “Found” means the reported problem was identified in a sampled view. It says nothing about how to repair it or whether every possible view is clear.

## False alarms

To make the comparison repeatable I counted each device and step once if it had any red finding in these reviewed categories. Counts overlap.

| Cause | Earlier red pairs | New red pairs |
|---|---:|---:|
| A ray struck the person being tapped | 8 | 0 |
| Expected Lucius in a declared hand view | 6 | 0 |
| Treated a spectator as essential | 3 | 0 |
| Treated a completed automatic step as broken play | 4 | 0 |
| Called a late simulated reply a proven fault on the revised page | 0 | 0 |

The first group covers the runner, Sparrow and torch bearer on both devices, plus the phone defence and laptop crew. The hand views are dust, hire and hide. The three spectator pairs were both Sparrow fights and the laptop torch. Those three also had self-hits. Lamp and balance are automatic on both routes. Some pairs also have genuine faults, especially the laptop torch. **18 to zero is a count of those specific false red reasons, not a claim that all warnings are correct.**

I checked the pictures for all four remaining red pairs and found no clear false red. Amber still overcalls some scenes. For instance, the [threshold notice](shots/phone-04-threshold-0.svg) is story dialogue, and the foreground block at the runner's feet need not prevent a touch. A safe landing, a small actor and an intentional close-up all deserve human review. Eighty fight replies took over 0.3 simulated seconds. None earns a red. A real clock is needed to establish display delay.

The new picture tests also flag the same plain backdrop when [recovering the book](shots/phone-16-recover-3.svg) at 84.5% and [handing it back](shots/phone-17-sack-0.svg) at 84.3%. These extra uses of the set were outside the desk complaint. The [filing choice](shots/laptop-23-aquila-0.svg) shows the edge of the house cutting into the seal.

## How much was play?

| Route | Doing | Walking | Watching | Waiting | Share | Red / amber / green |
|---|---:|---:|---:|---:|---:|---:|
| Phone | 58.97 s | 129.05 s | 105.27 s | 23.18 s | 18.6% | 0 / 23 / 1 |
| Laptop | 57.53 s | 134.42 s | 117.96 s | 7.82 s | 18.1% | 4 / 14 / 6 |

Across both routes, active play occupied **116.50 of 634.19 estimated game seconds (18.4%)**. This measures time ready to act or dodge. Multiple touches can land between ticks. Some short steps therefore register zero active seconds. Auto-fighting counts as watching outside warnings. The driver skips films and makes quick decisions. Human attention, actual finger time and the pace of an unskipped visit remain unknown. The two routes also make different choices.

## Run and limits

On 25 December the single authorised WebKit run used the capture code in c280236, phone 390 × 844 at 3× with reduced motion and laptop 1280 × 800 at 1×. It finished 26 of 26 steps twice without execution errors, taking 200 seconds plus about ten seconds offline to build the report. There were 246 inputs, 254 saved frames, 79 embedded proof pictures covering all 48 played pairs, and 47 live warnings. No warning failed the reaction-plus-stride test. The closest spare time was 788 ms on the phone and 855 ms on the laptop. The catalogue checked another 15 and 9 attack entries respectively, counting repeats.

One offline scoring revision required a matching solid foreground tile for a red city hit, because faded geometry can still let the player see. It also kept the two-second action span separate from sampled ready time after seeing the bot tap several times within one tick. The pixel thresholds apply across stories. They were developed using saved pictures and synthetic images. They need independent validation on unseen sets.

Fifteen browser-free checks passed, including both route choices on simulated Post, Wall and Water views, target ownership, colour patches, translucent surfaces, priorities, automatic steps and evidence integrity. The saved-page audit verified the embedded data and every picture. Only Saturn is populated in this checkout. The three additional drivers, added after capture, still need end-to-end runs on their own registered builds. No second browser run, physical-phone load timing, real-time combat, landscape phone, ultrawide or old save was tested.
