# Attack Hawk VR — Tier-1 AAA Audit (live v196, editing v198)
Date 2026-12-27. Audit only, no edits/publish/Meshy spend. 7 lanes: gameplay, flight/VR, visuals/Meshy, audio, UI/HUD, performance, code quality. Evidence: code read, dev-room play checks, screenshots round8-11, GLB measurement.

## Honest verdict
Not AAA, not S-tier. Prior code score ~91 was inflated by counting systems present. Tier-1 scoring (evidence + cohesion + balance + proven perf/headset):
| Line | Score |
|---|---|
| Cockpit/HUD | 6.5 |
| Flight feel | 7.0 |
| Art cohesion | 5.0 |
| Weapons | 6.5 |
| Enemy AI | 6.5 |
| Missions | 5.5 |
| Audio | 7.0 provisional (never heard/captured) |
| Menus/tutorial | 7.0 |
| VR | 6.0 provisional (no headset evidence, seat-frame risk) |
| Performance | 5.0 (90fps unproven, asset budget 12-80x rubric) |
| **Total** | **~62/100 tier-1 honest** |
Reliability 64/100. Systems architecture is strong (LOS/cover, alarm priority, comfort scaffolding, dynamic res, streaming fallback). Gaps are balance, content volume, integration discipline, perf budget, onboarding, and zero headset/audio proof. AAA content scale (Ace Combat/VTOL/DCS) unreachable on Spawn; top-of-Spawn cohesive PS2 arcade campaign is reachable, zero Meshy spend needed for most fixes.

## P0 blockers / embarrassing
1. Double guns AA/SAM/boat + pedestal gun on cargo truck (baked Meshy weapon + procedural aiming gun, gun slots empty hangar.js/hostile.js). Fix bare hulls delete weapon geometry, suppress truck gun. 2-4h. Art +1.
2. Buried/floating/overlapping props pack.yml y=0 no terrain lookup: rock2/windmill/dam buried, ship floating, heli2 y3, bridge-truss 70m off bridge, windmill in water, house2/3/watertower/bus interpenetrate lots, shop/streetlight/powerpole in roads. Fix YAML pass floor(x,z)+relocate. 1-2h. Art +0.7. Best value/hour.
3. Town 39x house1 scaled 9-21m clone stamp, wrong aspect, blank gables. Register house2/3/shop per-lot seeded, cap height, true aspects. 2-3h. Art +0.8.
4. No contact grounding: no blob shadows under GLBs, models lit different sun at dusk. Blob quad per mount/pack. 2-4h. Art +0.8.
5. Cannon dominates everything: 100DPS, tank dies 2s cannon vs 4 rockets/2 missiles. Per-kind cannon damage tank3 HQ4 AA6 soft10, rockets 75. S. Weapons +1.
6. Flares perfect spammable SAM delete: 100% divert, 0.8s cd. 70%, >60m only, 2.5s cd. S. Enemies/gameplay +0.5.
7. Mission rosters 1/3 plan, waves after fight over, M3 gauntlet skippable. Pad rosters, relief trigger convoy+20s, gauntlet mains. M. Missions +1.
8. HUD sprawls 77x65deg vs 60x40, clips head-turn, radar/ammo in lens distortion. Shrink quad, pull inside ±22deg, head-referenced critical strip. M. HUD +1-1.5.
9. Onboarding >2min: forced 5-stage lesson auto-pass + menus + 30s hover, briefed marked without practice. Quick Start, lesson-lite, hover 15s. M. Menus +1.
10. Loadout fake + launches on select, identical stores, no Recommended. Select-then-launch, real store tradeoffs or rename Assist. S-M. Menus +0.5.
11. Enter VR banner looks button does nothing. De-button or real help card, plain Step In words. S. +0.5.
12. Perf budget: 50 GLBs ~5k tris 3x512 maps, 31MB, ~201MB decoded, town 191k tris, ~330k/eye worst, no LOD/model cull. Decimate repeats house 800-1200 container/crate 200-400, textures 3->1-2 maps 256 repeats, distance-cull pack/valley, throttle HUD sheet (2.95MB/frame upload). S-M each. Perf gate.
13. Seat-frame saturation risk VR: seat clamp saturated sim, cockpit may offset in headset. Log/fix local pose. S verify.
14. Audio never heard/captured; ceiling bypass bells/radio; locked tone not solid. Capture+listen, master gain fix, solid lock. ~half day. Audio gate.
15. hangar.js:89 RangeError t.airfield.fitted undefined in dev play. Investigate.

## P1 AAA gaps
- Flight weight: 0-35m/s 1s, brake 55-2 0.5s drone snap. Ease/jerk tune, reverse/strafe caps, pitch presence, brake fine cyclic, wall slide. Mostly S. Flight +1.5 total.
- Loadout caps per mission, service visit limits, rank score-based, accuracy, optionals, civilian fail 3, turret slew limits, heli missiles, objective marker nearest.
- Visual scale calibration mounts (AA/SAM half-size, radar/lighthouse giant, hangar axes swapped, vehicles likely sideways), duplicate landmarks crane/tower/dam/bridge, camp dressing, texture diet <12MB, PS1/PS2 modes don't affect GLBs, ground detail, cockpit gauge crop/pillars/mitts.
- Audio spatial hits/flyby/Doppler/heli rotor, radio 11 lines 1 voice expand, damage sputter/fire, click overload, settings silent, music 2 stems.
- UI briefing map colors/boundary, handbook tabs, settings bugs graphics override/invert hidden VR, touch targets <56, debrief medal opacity/accuracy, warning verbs, pause map/checklist.
- Perf measured frame loop, FX cap 60 total pool projectiles, loading priority dead refs, trees single representation.
- Code save sanitize/version/reset, M3 ammo soft-lock, gpu event fallback, NaN guards, partial launch recovery, tests harness.

## P2 polish
Snap yaw overshoot, Y objective inset, Expert preset, phone sticks, free flight rings/respawn, static enemy reposition, ambience beds, enemy sound variety, title version stamp, HUD %/horizon/night dim, dead assets/doc drift/magic numbers, wake foam, container color mix.

## Recommended order (~1 week focused, no Meshy spend)
Day1: pack.yml grounding, double guns, cannon/flare balance, loadout/banner/settings bugs.
Day2: town variety, blob shadows, scale calibration + hostile closeups, texture diet/decimate repeats, HUD throttle/cull.
Day3: HUD shrink, quick start, warnings, briefing/debrief.
Day4: flight weight, rosters/waves/rank, save sanitize/M3 trap.
Day5: audio capture fixes, spatial/radio, cockpit.
Then frito Quest test: entry x2, seat, Touch wake, HUD, comfort 10min, busy fps p95, audio by ear. Re-score only with that evidence.
