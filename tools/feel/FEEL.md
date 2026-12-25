# How a visit should feel

**Red** means the route stopped, the player cannot reach the next touch or solid scenery hides the action. **Amber** asks for a look, including every uncertainty on the accelerated clock. **Green** means the sampled checks passed. An automatic step with no player input is listed separately. A step that never finishes stays red even when nobody could act.

| Rule | What I expect as a player | Test and limit | Why here |
|---|---|---|---|
| 1 Hands | I choose, aim, time a move or find my way. | Amber for one command, a tap accepted at all four distant points, a lone precise aim or an action span under 2 s. Use the recorded action duration or first input to finish. Go and Skip are separate. | Two seconds leaves room to take part. A quick precise tap can still be worthwhile. |
| 2 Variety | My hands have a different job next time. | Amber on two consecutive matching gestures among buttons, choices, aims, routes and fights. Pass over automatic steps. | The second repeat is where a sequence can start to feel like Next. |
| 3 See | I can see the people who matter and the place around them. | Check Lucius unless this is a hand view, plus the main cast. Check the sight line as in rule 4. Amber if missing or outside the picture, below 80 px upright span or 16 px across the face. Flag a foreshortened hero at 70° down. Apply the picture checks below. | A tenth of a phone screen is enough to read a stance. A near vertical view hides expressions. |
| 4 Aim | I see what I need before I reach for it. | Red when all advertised points are outside, or a city hit over 28 cm in front of a key face or object matches an opaque foreground tile in play. Ignore the target’s own body. Amber for uncertain depth, other blockers, individual missing options or a prop below 24 px. | A ray can graze clothing. Independent surface evidence helps distinguish a blind spot from something seen through glass. |
| 5 Clear | Words and controls stay off faces and the work under my thumb. | Red for a button covering the target centre. Amber for overlap with its 44 px square or a key face, a banner across the middle half or street controls beside the quest strip while aiming. | A button can take the touch. A passing label can still hide a clue. |
| 6 Read | I can read the hint at a glance. | Amber over two laid-out lines, counting distinct text heights. | A third line takes room from the scene. |
| 7 Thumb | I can touch the right spot with one thumb. | Amber for a story control below 44 × 44, a miss at any of four points 22 px from centre or an unverified hit area. | This leaves a thumb’s width for error. All sizes use screen points even at 3×. |
| 8 Fair | I have time to see the warning and step clear. | Check every observed warning and each defined attack. Allow 0.6 s plus a walk at the arena stride to clear ground. Amber for a deficit, less than 0.2 s spare or unknown escape. | A beginner needs recognition time and a margin. A difficult dodge alone cannot prove a fight is unwinnable. |
| 9 Flow | I always have something to do or watch. | Amber above 6 s with no available action, scene change, speech, sound or motion. Record play share and time in each step. | Six seconds allows a short line or a pause to land. |
| 10 Exit | I can get out of each scene and carry on. | Red on a stopped or unfinished route. Amber when Skip, Leave or Untrack cannot be seen or checked. | A single trap stops the journey. Another exit may still work. |
| 11 Answer | The world answers my touch straight away. | Amber for a response beyond 0.3 s or an unknown delay to a sound request, caption, motion, line or transition. All accelerated measurements need real-time confirmation. | A longer delay invites a second tap. Several simulation ticks can share one displayed frame. |
| 12 Reward | I get a moment to enjoy what I did. | Amber without a closing film, award, reply or at least 0.5 s of movement after the last touch. | Half a second gives me a chance to notice a result. |

## Picture checks within See

Use the captured picture before drawing annotations. Average neighbouring pixels at 140 × 100 sample points, excluding known interface rectangles. Percentages refer to unmasked samples. All picture-only warnings are amber.

* A near match within 12 levels per colour channel to the most common colour over at least 65% of the picture suggests a plain backdrop. This allows JPEG noise and still leaves a third of the picture for the action. Inside a room, 18% blue sky in the upper half warrants a look because that is more than a small window.
* On a wide room view, a continuous bright side strip at least 20% of the height and 32 light levels brighter than the view a tenth inward suggests an exposed edge. The length rejects isolated glints.
* The first two and every fifth decision outside declared interiors use a 14 × 10 depth grid. Test the visible city in front of the cast and above foot level. A translucent surface across 60% of the image with local contrast over 22 levels in at least 15% suggests a tint across recognisable detail. A uniform overlay alone cannot establish this.
* A foreground object needs a quarter of the view and textured upright sides across 8%, or a connected, low-texture neutral patch covering 2% low in the picture and overlapping at least two solid foreground tiles. A thumb-sized block can obscure a clue even when centre rays miss it. These are estimates of coverage.

## Reading the clock

Play share divides sampled seconds with an available action or live dodge warning by the total time doing, walking, watching and waiting. Street travel uses distance at ordinary stride. Reported actions can include follow-through, so the two-second Hands check uses the full action span. A bot can take several actions between ticks. A skipped film contributes only its observed portion. These estimates describe this route, not how long a person will think.

A person still decides whether a composition works, whether the line is funny, whether a fight is exciting and whether the ending feels earned. A requested sound may be muted. Idle motion can hide a lull. These checks cannot judge intent, every possible choice or everything between samples.
