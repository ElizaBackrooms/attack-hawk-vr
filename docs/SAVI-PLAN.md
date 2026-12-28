# ATTACK HAWK VR — Savi Prompt Pack for Spawn

**For:** frito, Spawn account **@ElizaBackrooms** · **Builder:** Savi on spawn.co
**Game:** First-person VR attack-helicopter game remaking the *feel* of PS1 games like Firestorm: Thunderhawk 2 / Thunderstrike 2 — original names, art, missions, music, and code only. No ROM/disc assets, no copied logos, no crypto/token tie-in of any kind (Spawn bans it).
**Target:** Publishable game, not a test slice. Quest 3 VR first (Quest Browser → game link → goggles button), fully playable flat on PC and phone.
**Creative freedom:** Full. Every design call below is already made — post the prompts in order, test, score, upgrade, repeat.

---

## 0. How to run this plan (read first, 2 minutes)

Savi builds best in a loop: **small slice → play it → specific fix → play again**. Official Spawn guidance is literally "tell her the part you want to play first" and "make one small thing fun, then add to it." Lock In (`/lock-in`) is her deepest single build, she shows a plan first, you approve it, and **you get one per day** — so don't burn it blind.

**The sequence:**
1. **Prompt 0** (normal prompt) — tiny VR flight test. Proves the riskiest thing first: cockpit + flight + Quest VR entry + frame rate. Play it in the headset.
2. **Prompt 1** (Lock In master prompt) — the full core game slice. Read Savi's plan before pressing Lock In. If VR controls, cockpit, and performance budget aren't in her plan, don't approve — reply with what's missing.
3. **Prompts 2–9** (normal prompts, one system each) — weapons, enemies, missions 2–3, audio, menus/progression, polish. Each prompt says what to **keep unchanged**. Never stack a new system on a broken build.
4. **Publish early** (even rough): publishing protects your daily build fuel, gives a stable link for Quest testing, and starts Creator Fund eligibility. Republish after each stage.
5. **AAA loop (Section 5):** after every stage, score the build on the rubric, send the upgrade prompt for the weakest line, re-test. **Do not settle for the first playable draft.** S-tier or keep looping.

**Golden rules for every prompt:**
- One system or one fix per prompt.
- Every prompt fences off what already works: "keep X exactly as-is."
- After every Savi change, run the 3-minute Smoke Test (Section 6) before asking for anything new.
- If a fix breaks something that worked, next prompt starts: *"This worked in the previous version and broke in your last change."*
- Two failed fixes on the same bug → revert to the earlier version (Spawn keeps versions), re-run smoke test, re-ask at half scope.
- Drop reference pictures into Savi's chat (PS1 cockpit screenshots, low-poly terrain) — she officially works better with pictures. Your own screenshots only, nothing ripped from a disc.

**Control contract — frozen for the whole build.** Half of all "controls are broken" bugs are Savi quietly changing controls. These never change:

| Platform | Controls |
|---|---|
| Quest 3 | Right stick = cyclic (pitch/roll). Left stick Y = collective climb/descend (neutral = altitude hold), left stick X = yaw pedals. Right trigger = cannon (head-aimed chin turret). Left trigger = selected ordnance. Right grip hold = missile lock-on. Left grip hold = precision brake to hover. A = cycle rockets/missiles, B = flares, X = hover assist, Y tap = objective inset, Y hold = pause, left stick click hold = recentre, right stick click = optics zoom inset. Both grips hold 1s = panic recover to stable hover. |
| Keyboard/mouse | W/S pitch, A/D roll, Q/E yaw, Shift/Ctrl collective, Space brake, mouse aims turret, left mouse cannon, right mouse hold lock-on, F fire ordnance, 1/2 select rockets/missiles, X flares, H hover assist, M map/objective, P/Esc pause, R restart. |
| Phone (landscape) | Left virtual stick collective+yaw, right virtual stick cyclic, drag upper screen to look/aim, big FIRE / ORDNANCE / LOCK / BRAKE / FLARE buttons, min 56dp targets, gyro look off by default. |

---

## 1. Prompt 0 — VR flight preflight test (normal prompt, post first)

Paste into a new game with Savi:

```text
Build a tiny first-person VR flight test called Attack Hawk VR. This is stage 1 of a bigger game, so build only this slice and make it feel great.

I sit INSIDE an attack helicopter cockpit, seated, first-person only — never third-person, never a camera behind the helicopter. I see the dashboard, window frame pillars at the sides, nose wedge at the bottom, animated cyclic stick between my knees and collective lever on my left. The cockpit fills the lower 25-30% of my view and is my comfort anchor.

World: one flat coastal valley test area, PS1 style — low-poly flat-shaded terrain, chunky 64x64 nearest-neighbor textures, pale blue-gray fog (#B8C8C4) starting at 400 m, fully fogged by 1,800 m, banded gradient sky, a concrete helipad, sea on one side, hills, a road, about 20 low-poly buildings, cone trees. Blob shadows only, no shadow maps. Slight vertex jitter on distant world geometry like a PS1, but the cockpit and HUD are perfectly stable.

Flight: arcade helicopter with assists. I spawn in a stable hover 30 m above the helipad, never in motion. Max speed 55 m/s, cruise 35 m/s, max climb 12 m/s, max descent 10 m/s. Releasing all controls returns to a level, altitude-holding hover. Banking adds gentle coordinated yaw. Gentle landing on the pad or flat ground is safe; terrain and buildings are solid, I can never fall through the world.

Quest 3 VR is a hard requirement: this must run in Meta Quest Browser with a clearly visible goggles / Enter VR button on the first screen, WebXR session, head-look fully decoupled from flight direction (looking sideways never steers), Touch controllers: right stick cyclic pitch/roll, left stick Y collective (neutral holds altitude), left stick X yaw. Cap smooth yaw at 45 degrees per second, cap visual bank at 25 degrees, camera rolls at only 70% of the aircraft bank, dynamic peripheral vignette narrowing view to 70% during fast turns and strafing. No head bob, no camera shake. Target locked 90 fps on Quest 3 with dynamic resolution; locked 72 fps is acceptable, variable frame rate is not.

Flat controls too: W/S pitch, A/D roll, Q/E yaw, Shift/Ctrl collective, Space brake, mouse look, P pause, R restart.

HUD for now: phosphor-green (#4DFF7A) compass ribbon top-center, speed and altitude readouts, artificial horizon. Big readable text, dark outlines, central view only.

Do not add weapons, enemies, missions, or menus yet. When done, tell me exactly how to enter VR on Quest 3 and list the controls.
```

**Stage 0 gate — all must pass, twice, before Lock In:**
- [ ] Spawn view: inside cockpit within 3 seconds, dashboard + frame visible, not third-person.
- [ ] Take off, hover hands-off 5s (holds altitude), fly forward/back/strafe, full 360° turn in ~8s at capped yaw, land gently, restart works.
- [ ] Looking left/right/down shows cockpit and never steers the heli.
- [ ] Quest: goggles button visible first screen, VR starts <5s, head tracking smooth, controllers fly the heli, exit + re-enter VR works second time.
- [ ] 60 seconds of turning/banking in VR: no judder, no instant nausea, vignette engages.
- [ ] Terrain/buildings solid; gentle landing safe; never fall through world.

If any fail → Section 7 fix prompts. Do not spend Lock In until Stage 0 passes.

---

## 2. Prompt 1 — MASTER PROMPT (Lock In version)

Type `/lock-in` then paste this. Read her plan; approve only if VR controls, cockpit/HUD, weapons, enemies, mission loop, and Quest performance are all in it.

```text
/lock-in Build Attack Hawk VR as a complete publishable game, not a prototype. Do not settle for a first playable draft — build it to a polished standard: every system below working together, tested, and tuned. If you must cut something for performance, cut visual detail, never gameplay, comfort, or frame rate.

GAME: First-person VR attack helicopter, remaking the feel of PS1 games like Thunderhawk 2. Original everything. Seated cockpit view only, PS1 art style, Meta Quest 3 VR first (Quest Browser, goggles button, WebXR, Touch controllers), fully playable flat on PC and phone. Solo campaign plus free flight. No crypto, no gore, no multiplayer yet.

COCKPIT + HUD: Dark olive cockpit, side frame pillars at ±38 degrees, top frame bar, no center pillar, no glass tint. Dashboard 0.75 m ahead with 8 chunky analog gauges (airspeed 0-180 kt, altitude, radar altitude, vertical speed, attitude ball, heading, torque, rotor RPM with green/yellow/red arcs and orange needles), 12 warning lamps, 3 pixel-crunchy MFD screens (weapons left, north-up map right, grainy green target camera center), animated cyclic/collective/pedals with gloved low-poly hands, nose wedge bottom-center. Phosphor-green (#4DFF7A) HUD at 3 m, central 60x40 degrees only, dark outlines, big text: per-weapon crosshair (cannon circle with bloom, rocket spread brackets, missile dashed diamond gate shrinking to solid red on lock), speed tape left, altitude tape right, compass ribbon top with cyan objective diamond and distance, circular radar lower-left (1,500 m range, sweep, red triangle hostiles, cyan friendlies, white incoming missiles), 10-segment hull bar, ammo stack lower-right (GUN/RKT/MSL/FLR), target brackets with type/range/health, red damage-direction arc, one priority warning line that says what to do ("MISSILE INBOUND", "PULL UP"). LOCK warning above compass: amber tracking, red locked, with beeping. Cockpit and HUD never jitter or swim.

FLIGHT + COMFORT: Arcade heli with assists, spawn in stable hover. Max speed 55 m/s, cruise 35 m/s, climb 12 m/s, descent 10 m/s, acceleration capped and smoothed, neutral collective holds altitude, coordinated-turn assist, hover assist and precision brake. Quest controls: right stick cyclic, left stick Y collective, left stick X yaw, right trigger cannon (head-aimed chin turret ±60° yaw / ±35° pitch, separate nose pipper), left trigger ordnance, right grip hold lock-on, left grip hold brake, A cycle rockets/missiles, B flares, X hover assist, Y objective/pause, stick-click recentre and optics zoom inset (never full-screen zoom), both grips panic recover. Head-look decoupled from steering. Comfort defaults: yaw cap 45°/s, visual bank cap 25°, camera rolls at 70% of bank, dynamic vignette to 70% FOV in fast turns, no head bob or camera shake, locked 90 fps on Quest 3 (locked 72 fallback), dynamic resolution. Keyboard/mouse and phone touch controls as well. Settings menu with separate Comfort and Difficulty sections, persisted.

WORLD — KESTREL VALLEY, one reusable map 2,400 x 2,400 m: sea west, beach and coast road, harbour with piers/containers/crane, town of ~40 buildings with church steeple and water tower (civilian zone), river east-west across the middle, bright red truss bridge at center, concrete dam east, fuel depot with 4 white tanks south of bridge, forested north/south ridges, Twin Peaks south-east, red-white lighthouse north-west, walled enemy base Camp Viper in east hills (HQ, hangar, radar dish, watchtowers), player helipad FOB Kestrel south-west (land to repair/rearm). PS1 look: flat shading, faceted terrain, 64x64/128x128 nearest-neighbor textures, muted dusty palette (olive #5A6136, sand #C2A66B, rust #8C4A2F, concrete #9A9A92), banded sky, fog 400-1,800 m day, blob shadows, one directional light + hemisphere ambient, sprite explosions with dithered edges, glowing tracer quads (enemy tracers red-orange and fatter), vertex jitter on distant geometry only. Landmarks readable from the air; compass + objective marker + HOME marker always visible. Out-of-bounds: "RETURN TO COMBAT ZONE" 10-second countdown.

WEAPONS (hull 500 HP shown as %): Cannon 600 RPM, 6 damage/hit, 450 m effective, 1,200 rounds, overheats after 4 s continuous, yellow tracers, weak vs tank armor (2/hit). Unguided rockets 38, salvo 4/s, 90 center damage, 14 m splash, 700 m range, smoke trails. Lock-on missiles 8, 1.2 s lock in 15° cone at 80-650 m, 180 damage, 50°/s turn, lock tone slow beep acquiring / solid tone locked. Flares 12 in 4 bursts, 70% break SAM lock if popped >60 m out. Weapon swap 0.35 s, never auto-swap. Damage states: smoke below 70%, thick smoke + warnings below 40%, fire + alarm + 20% power loss below 15%, at 0 engine dies and I autorotate down — gentle forced landing keeps half score, crash fails. Hard landing 4-8 m/s descent = damage, over 8 m/s = destruction, rotor strike = heavy damage. Helipad service: land fully in 12 m radius, repair 35 HP/s, rockets +6/s, missiles +1 per 1.2 s, ~13 s full turnaround.

ENEMIES (need line of sight + reaction time, visible tracers, accuracy halves when I move >15 m/s — hovering still is what gets me killed): infantry 15 HP chip damage; technicals 40 HP; AA guns 90 HP, 7 damage/hit, 420 m, 3 s bursts, 1.8 s reaction; tanks 300 HP, slow dodgeable shell 55 damage every 5 s, killed by 2 missiles or 4 direct rockets; SAM sites 140 HP (kill the 50 HP radar to disable lock), 1.6 s lock, missile 110 damage, 7 s reload; enemy helicopter 220 HP, orbits/strafes 120-200 m, cannon + missiles, flares decoy first missile 35%, retreats under 40% HP; patrol boats 40 HP; radar tower 200 HP buffing nearby AA/SAM; fuel depot 160 HP chain explosions; bridge segments 450 HP. AI states idle/suspicious/alert/evasive/destroyed, alert spreads 200 m after 1 s, turret turn limits so fast flybys outrun aim, terrain blocks detection and lock, no respawns, reinforcements only as announced waves spawning >600 m away. Hit feedback: white hit-marker X, red X on kill, enemy white flash, smoke at 50% HP, fire at 25%, floating score popups, sprite smoke + chunky debris, translation-only shake.

MISSIONS (briefing card with map -> loadout choice -> mission -> debrief with score/rank/medals; theatres/missions unlock in order, replayable):
Mission 1 "First Flight" (morning, tutorial): harbour boats x2, town technicals x3 + infantry x2 (civilian buildings -500 pts each, 3 destroyed = fail), AAA + technical by water tower, return and land. Optional fuel barrels +500. Loadout 800 cannon / 19 rockets / 4 missiles. Par 8:00, limit 12:00, enemies inaccurate.
Mission 2 "River Ambush" (midday): fuel depot guard + 4 fuel tanks, convoy 3 tanks + 4 technicals driving west — stop them before town, SAM + AAA on north ridge (flares loaded), harbour reinforcement boats, return and land. Par 10:00, limit 15:00.
Mission 3 "Dawn Hammer" (dawn): 2 forward SAM sites, radar dish, HQ + hangar, enemy helicopter duel, mop up base, gauntlet SAM on flight home, only 1 rearm trip. Par 12:00, limit 18:00.
Free Flight "Kestrel Range": same map, no fail state, target range with 12 respawning silhouettes, 10-ring flight course with timer, 4 landing pads, time-of-day picker.
Score: kills, chain bonus, accuracy/hull/time bonuses, civilian penalty, ranks D/C/B/A/S, debrief screen PS1 monospace typewriter style, unlocks (missions, night-ops variants at rank A, gold skin at S on all).

AUDIO (all original synthesized, no samples): rotor chop + turbine whine tied to RPM/collective, wind rising with airspeed, cannon clack/blast at 600 RPM, rocket/missile launch roar with Doppler, lock tones (searching 880 Hz slow beep, acquiring faster rising, locked solid 1,560 Hz; enemy lock different alternating tone), near/far explosions with distance delay, tracer flybys, hull hit clangs, prioritized alarms (missile inbound first), radio voices (Command/Wingman/Ground, compressed narrow-band, subtitles) for briefing/objectives/warnings, objective sting, PS1 synth music: menu 92 BPM D minor, mission 128 BPM with dynamic intensity layers (flight/contact/combat/critical) changing on bar boundaries. Volume sliders per category, mono option, limiter so nothing hurts in headphones.

MENUS: title screen, mission select with briefing map (primaries red, friendlies blue), loadout screen with recommended button, pause, settings (comfort/difficulty/audio), how-to-play controls card per platform, credits. First launch: sit/recentre prompt + 30-second hover tutorial.

PERFORMANCE: Quest 3 is the budget — low-poly budgets (tank ~400 tris, building 100-300, tree 60), capped smoke sprites (~60) and debris, reused projectiles/effects, no shadow maps, dynamic resolution before frame-rate drops. Smoothness beats detail every time.

Build all of it working together, then tell me: how to enter VR, the full controls, and what you tested. Do not remove or weaken VR, cockpit view, or comfort caps for any reason.
```

**Master-prompt gate:** Stage 0 checklist + weapons fire/damage + one enemy fights back + Mission 1 completable start→debrief + VR entry twice. Then score it (Section 5) before Prompt 2.


---

## 3. Follow-up prompt sequence (post in order, one at a time)

Each is paste-ready and self-contained. Test + smoke test after each. If a stage's gate fails, use Section 7 fix prompts — don't advance.

### Prompt 2 — Weapons feel + juice
```text
Upgrade ONLY weapon feel and hit feedback. Keep flight, cockpit, HUD layout, controls, enemies, and missions exactly as-is.
Cannon: 600 RPM, every 4th round a glowing tracer quad (warm white core, orange halo), muzzle flash sprite, impact dirt/spark burst, slight cockpit vibration, heat bar fills over 4 seconds of continuous fire then locks out 1.8 seconds. Rockets: pairs from alternating pods, ignition crack, thick white smoke trail, CCIP impact pipper on the ground showing where they'll land, 14 m splash with dust column and scorch decal. Missiles: lock ring fills over 1.2 seconds (0.8 s vs aircraft), diamond shrinks and turns solid red, lock tones slow beep acquiring / solid tone locked, launch rail clunk + corkscrew smoke, proximity fuse. Hit feedback: white X hit-marker per hit, red X + thunk on kill, enemy white flash, smoke at 50% HP, flames at 25%, floating score popup. Flares: bright burst of 3, hiss, visible decoy effect on incoming SAMs.
Test I will run: shoot ground, a truck, and a tank with each weapon; verify tracers, impacts, splash, lock tone, and kill feedback. Tell me what you changed in 3 lines.
```
Gate: each weapon visibly fires, travels, impacts, damages; tank needs missiles/rockets (cannon-only is slow); lock tone learnable in one try.

### Prompt 3 — Enemies fight back (AI pass)
```text
Upgrade ONLY enemy AI and threat readability. Keep flight, weapons, cockpit, HUD, controls, and mission structure exactly as-is.
Every enemy: idle patrol, suspicious (turns toward me, no fire), alert after reaction time with line of sight, evasive under 40% HP, destroyed permanently. Alert spreads to allies within 200 m after 1 second. Terrain and buildings block detection, fire, and SAM lock — flying low behind a ridge breaks contact after 3 seconds hidden. Turret turn limits: AA 35°/s, tank 20°/s, SAM 30°/s, so fast flybys outrun aim. Accuracy: full vs hovering, half above 15 m/s, 30% above 25 m/s with altitude changes. AA: 3 s tracer bursts, 1.5 s pause, red-orange tracers. SAM: radar sweep, LOCK amber tracking / red locked warning with beeping, missile smoke plume, one missile in flight, 7 s reload, killing its radar disables lock. Tanks stop to fire a big slow glowing shell I can dodge. Enemy helicopter orbits and strafes at 120-200 m, missile lock warning before firing, retreats under 40% HP. Convoys drive roads, scatter when lead vehicle dies. Soldiers bail out of wrecked vehicles and run.
Test I will run: hover in front of AA (must take damage in steps, not die in 2 s), break line of sight behind a hill (fire must stop), kill radar first (SAM must go harmless). Tell me what you changed in 3 lines.
```
Gate: enemies detect/fire/damage/killable; cover works; hovering punished, moving survivable; no shooting through walls.

### Prompt 4 — Missions 2 + 3 + campaign flow
```text
Add Mission 2, Mission 3, and full campaign flow. Keep flight, weapons, enemies, cockpit, HUD, and controls exactly as-is. Same Kestrel Valley map.
Mission 2 "River Ambush" (midday): briefing "12:30 HRS — An enemy convoy rolls west at noon: tanks, fuel, the works. It crosses the Red Bridge, then the town. Stop it cold. A SAM battery guards the north ridge — mind the lock-on tone. Flares are loaded. DON'T LET THEM REACH THE TOWN." Objectives: destroy depot guard (2 technicals, 1 AAA, 1 infantry), destroy 4 fuel tanks, destroy convoy (3 tanks, 4 technicals) before any tank reaches town, destroy north-ridge SAM + AAA, destroy harbour reinforcements (3 boats, 2 technicals), return and land. Optionals: dam guard post +500, convoy killed before bridge +500. Loadout 1,000 cannon / 38 rockets / 6 missiles / 12 flares, max 2 rearm trips, par 10:00, limit 15:00.
Mission 3 "Dawn Hammer" (dawn orange sky): briefing "05:40 HRS — This is the big one. Camp Viper, east hills. Radar, HQ, the lot — level it before reinforcements land at 06:00. Expect SAMs. Expect AAA. Expect company. One rearm trip. Make every missile count. BRING THE HAMMER DOWN." Objectives: 2 forward SAM sites with guards, radar dish, HQ + hangar, enemy helicopter duel, mop up base defences, fly home past a reactivated bridge SAM, land. Loadout 1,200 / 38 / 8 / 20 flares, 1 rearm trip, par 12:00, limit 18:00, enemy accuracy and damage up, SAM lock 2.5 s.
Campaign: mission select, briefing card with map (primaries red, friendlies blue, boundary dotted), loadout screen with recommended button, debrief (time, kills, accuracy, hull, score, rank D-S, best score, unlocks), fail screen with cause, night-ops variant unlock at rank A, gold skin at S on all three, mission replay for score. Free Flight "Kestrel Range" with target range, 10-ring course, landing pads, time-of-day picker, no fail state.
Test I will run: play Mission 2 start to debrief; fail Mission 3 on purpose; check unlocks and replay. Tell me what you changed in 3 lines.
```
Gate: both missions completable + failable with clear reasons; counters exact; debrief/unlocks/replay work; no soft-locks.

### Prompt 5 — VR pass (Quest 3)
```text
Upgrade ONLY the VR experience. Keep gameplay, flight model, weapons, enemies, missions, and flat controls exactly as-is.
Quest 3 via Quest Browser: goggles/Enter VR button on first screen, WebXR, seated cockpit, 1:1 head tracking with zero smoothing on the camera, cockpit panel 0.65 m from eyes occupying lower 25-30% of view, HUD projected at 3 m inside central 60x40 degrees, no HUD text under 0.8 degrees cap-height, dark outlines readable against sky/sand/night. Full Touch controller mapping: right stick cyclic, left stick collective/yaw, right trigger cannon head-aimed, left trigger ordnance, right grip lock, left grip brake, A cycle ordnance, B flares, X hover assist, Y objective/pause, stick-click recentre/optics inset, both grips panic recover. Comfort: yaw cap 45°/s, bank cap 25°, camera roll 70% of bank, dynamic vignette to 70% in fast turns, snap-yaw option, no head bob/shake/full-screen zoom, locked 90 fps (locked 72 fallback), dynamic resolution, auto-pause + auto-hover on controller disconnect or headset removal. Comfort settings menu usable inside headset. Exit and re-enter VR must work repeatedly; if VR cannot start, show a readable error, never a black screen.
Test I will run in headset: enter VR twice, take off/fly/turn/land on controllers only, fire cannon + rocket + locked missile, read hull/ammo/objective out loud, 60 s of turns for comfort, busiest area for frame rate. Tell me what you changed in 3 lines.
```
Gate: Section 6 Stage 5 checklist passes twice; 5-minute VR session comfortable; HUD readable at a glance.

### Prompt 6 — Audio pass
```text
Upgrade ONLY audio. Keep everything else exactly as-is. All sounds original and synthesized, no samples, no copyrighted music.
Rotor chop + turbine whine tied to RPM and collective (droop on hard pull, sputter when damaged, spool-down on engine failure), wind rising with airspeed, cannon clack/blast/thump at 600 RPM, rocket ignition + Doppler whoosh, missile launch roar, lock tones (searching 880 Hz slow beep, acquiring 1,100-1,400 Hz faster rising, locked solid 1,560 Hz; enemy lock alternating 740/980 Hz, missile inbound faster), near/mid/far explosions with distance delay and debris, tracer flybys with stereo movement, hull hit clangs panned by hit location, prioritized alarms (missile inbound > engine fire > low RPM > critical hull > enemy lock > low fuel), objective complete sting, menu blips. Radio voices Command/Wingman/Ground, compressed narrow-band with squelch clicks and subtitles, lines for briefing, objectives, SAM launch, damage, RTB, mission complete/failed. Music: original PS1 synth, menu 92 BPM D minor, mission 128 BPM dynamic layers (flight/contact/combat/critical) switching on bar boundaries, ducking under radio and alarms. Spatial audio for world sounds, head-locked cockpit/radio/warnings, per-category volume sliders, mono option, limiter.
Test I will run: takeoff, fire each weapon, get locked by SAM, take damage, complete objective — every sound present, distinct, none looping forever. Tell me what you changed in 3 lines.
```
Gate: rotor/wind/weapons/lock/alarms/radio/music all present and prioritized; lock vs enemy-lock unmistakable; nothing painful.

### Prompt 7 — Menus, tutorial, publish polish
```text
Upgrade ONLY menus, onboarding, and publish presentation. Keep gameplay exactly as-is.
Title screen with game name and animated PS1 sky, mission select, briefing, loadout, pause, settings (comfort/difficulty/audio), how-to-play card per platform (Quest/PC/phone), credits, first-launch sit/recentre prompt + 30-second hover tutorial (hover, gentle pitch, gentle yaw, land), objective toasts, debrief/fail screens, best scores and ranks saved, unlocks saved. Publish-ready: clear game title "Attack Hawk VR", cover art direction (cockpit view over coastal valley, red bridge, tracers, chunky PS1 logo text), short description with controls and VR instructions, no dead buttons anywhere.
Test I will run: fresh start through tutorial into Mission 1, every menu button, pause/resume/quit/restart, settings persist after reload. Tell me what you changed in 3 lines.
```
Gate: new player reaches Mission 1 unaided; every button works; settings/scores persist.

### Prompt 8 — Performance pass (Quest budget)
```text
Upgrade ONLY performance. The game must play exactly the same, just smoother. Keep gameplay, controls, cockpit, HUD, missions unchanged.
Target locked 90 fps on Quest 3 in VR (locked 72 minimum), smooth on phone. Reduce texture sizes, poly counts (tank ~400 tris, buildings 100-300, trees 60), cap smoke sprites ~60 and debris, reuse projectiles/tracers/explosions instead of creating new ones per shot, blob shadows only, one directional light + hemisphere, LOD swaps at 300/800 m, cull beyond fog, dynamic resolution 0.85-1.0 before any frame-rate drop. Explosions, enemy spawns, and head turns must not hitch or judder.
Test I will run: busiest area (enemy base, all enemies firing) in VR, fast head turns, rocket salvos into fuel depot. Tell me what quality you reduced and what frame rate you expect on Quest 3.
```
Gate: no judder in headset busy area; phone smooth; visuals still read PS1-cohesive.

### Prompt 9 — S-tier juice pass (use a Lock In day)
```text
/lock-in Final quality pass on Attack Hawk VR. Do not settle for playable — make it feel like a finished PS1 classic rebuilt for VR. Keep controls, mission structure, and balance numbers unchanged; upgrade feel, cohesion, and polish everywhere:
Cockpit: gauge needles alive, warning lamps correct, MFD map/target cam updating, hands/controls animated, damage smoke/flames visible. Flight: weight, inertia, ground-effect cushion under 15 m, rotor wash dust below 15 m AGL, blob shadow as landing aid. Weapons: recoil/vibration, tracer density, explosion sprite timing, chain explosions, soldiers bailing from wrecks, persistent wrecks/scorch/smoke columns as landmarks. Enemies: tracers readable, SAM smoke plumes, heli duel behaviour, convoy scatter. World: landmark silhouettes, day/dusk/night variants (fog colors, sky bands, lit windows, searchlights, red night cockpit), water highlight bands, windsock, flags. Audio: mix priorities, dynamic music layers, radio timing. Menus: transitions, debrief typewriter, medal/ribbon presentation. Then self-test: play Mission 1 start to debrief, enter VR, and report frame rate, what you polished, and any remaining weakness you know about. Be honest — list flaws instead of hiding them.
```
Gate: rubric Section 5 clears S-tier. If not, loop upgrade prompts per weakest line.

---

## 4. Controls spec (full)

**Quest 3:** head look (decoupled, aims chin turret ±60°/±35°, amber clamp at limit) · right stick cyclic pitch/roll · left stick Y collective (neutral = altitude hold), X yaw pedals · RT cannon · LT ordnance · right grip hold lock-on (1.2 s, 15° cone) · left grip hold precision brake · A cycle rockets/missiles · B flares · X hover assist · Y tap objective inset, hold pause · left stick click hold recentre · right stick click optics inset 1×/2.5×/5×, hold toggles head-aim/nose-forward · both grips hold panic recover. Options: hand swap, invert pitch, deadzone/sensitivity, hold/toggle lock, snap yaw 15/30/45°, vignette strength, comfort presets Comfort/Standard/Expert (yaw 45/60/90°/s, bank 25/35/50°, roll reduction 70/85/100%). Meta/Menu system buttons never bound. Disconnect/headset-off = auto-pause + auto-hover.

**Keyboard/mouse:** W/S pitch, A/D roll, Q/E yaw, Shift/Ctrl (or R/F) collective, Space brake, mouse turret aim, LMB cannon, RMB hold lock, F ordnance, 1/2 rockets/missiles, X flares, H hover, M map, C recentre, P/Esc pause, R restart. Arrows mirror WASD. FOV slider 70–100°.

**Phone:** landscape, left stick collective/yaw, right stick cyclic, drag upper screen look/aim, FIRE/ORDNANCE/LOCK/BRAKE/FLARE buttons ≥56dp, sticks ~120dp, gyro off default, stronger hover/aim assist, max yaw 40°/s.

**Flight numbers:** max 55 m/s, cruise 35, reverse 12, strafe 18, climb 12, descend 10 (warning >8 low), accel caps 6/4/3.5 m/s² jerk-limited, expo sticks, attitude smoothing ~0.35 s, soft ceiling 300 m, boundary warning + 10 s, low flight <25 m AGL slows enemy radar lock 50%.

---

## 5. AAA S-TIER QUALITY BAR + LOOP (frito's order: "Don't stop until its triple aaa s tier quality loop until then")

**The rule, told to Savi and to ourselves: a first playable draft is a failure state, not a finish line.** Every stage ends with scoring. The build loops **build → test → score → upgrade weakest line → re-test** until it clears S-tier. No publishing as "done," no moving on, while any line is under threshold.

### Scoring rubric — 10 lines × 10 points = 100

Score honestly from actual play (headset for VR lines), not from Savi's claims. Screenshot/record evidence where possible.

| # | Line | 10/10 looks like | Common 5/10 draft |
|---|---|---|---|
| 1 | Cockpit/HUD polish | Gauges/lamps/MFDs alive and correct, HUD readable at a glance in VR, warnings say what to do | Static dashboard picture, tiny text, decorative gauges |
| 2 | Flight feel | Weight + inertia, hover stable, bank-to-turn satisfying, landing forgiving, panic recover works | Floaty drone, instant stops, falls when hands off |
| 3 | PS1 art cohesion | One palette, flat shading, fog, banded sky, silhouettes readable at 800 m, day/dusk/night variants | Mixed realistic/cartoon assets, smooth shading, pop-in |
| 4 | Weapon juice | Tracers, smoke, recoil, lock tone, hit/kill feedback, chain explosions | Silent hitscan, no feedback, targets vanish |
| 5 | Enemy AI fighting back | Detection/reaction/cover/accuracy model, SAM radar game, heli duel, convoys move | Statues that shoot through walls or never fire |
| 6 | Mission loop depth | Briefing→loadout→objectives→debrief, 3 missions + free flight, ranks/unlocks, replay value | One arena, kill counter, no end screen |
| 7 | Audio | Rotor/turbine/wind dynamic, weapons, lock/alarm priority, radio, dynamic music | One engine loop + beeps, music drowns warnings |
| 8 | Menus/tutorial | New player flying in 2 min unaided, every button works, settings persist | Dead buttons, no tutorial, settings reset |
| 9 | VR | Goggles entry reliable, comfort caps, vignette, readable HUD, 5+ min comfortable | Black screen, judder, instant nausea, unreadable HUD |
| 10 | Performance | Locked 90 (min locked 72) Quest, smooth phone, no spawn/explosion hitches | 11–30 fps heavy-scene slideshow |

### Pass thresholds per stage

| Stage | Minimum to advance |
|---|---|
| Prompt 0 preflight | Lines 2, 9, 10 each ≥6; zero blockers (Section 6 Stage 0/5 gates) |
| Prompt 1 master | Total ≥55, no line <4, Mission 1 completable, VR entry twice |
| Prompts 2–4 | Total ≥70, lines 4/5/6 each ≥7 |
| Prompts 5–8 | Total ≥82, lines 7/8/9/10 each ≥8 |
| **S-TIER (publish as finished)** | **Total ≥90, every line ≥8, zero blockers, full 3-mission playthrough + 10-min VR session clean** |

Below threshold = loop, don't advance. Two loops on the same line with no score gain = change approach: smaller prompt, reference picture, `/debug` format (did/happened/expected), or revert + half-scope re-ask.

### Upgrade prompts per rubric line (send the weakest line's prompt, re-score after)

1. **Cockpit/HUD:** `Upgrade ONLY cockpit/HUD polish to finished quality. Keep gameplay/controls/missions unchanged. Gauges must read true values with moving needles, warning lamps must match actual states, MFD map shows me/enemies/objectives updating, target camera shows locked target, hands and stick/collective/pedals animate with my inputs, damage smoke/flames visible from cockpit. HUD: every element readable in VR at a glance, dark outlines, warning line says what to do. Test: I will damage myself, lock a target, and check every gauge against the HUD. Report what you changed and any gauge that is still decorative — be honest.`
2. **Flight feel:** `Upgrade ONLY flight feel. Keep controls mapping and caps unchanged. Add weight and inertia: acceleration ramps, nose dips accelerating and rises braking, ground-effect cushion under 15 m, rotor-wash dust under 15 m AGL, blob shadow landing aid, coordinated turns, hover that holds hands-off, panic recover to stable hover. It should feel like a heavy attack helicopter with assists, not a drone and not a simulator. Test: takeoff, hover, full-speed banked turn, precision landing on pad and on dam top. Report changes.`
3. **PS1 art:** `Upgrade ONLY art cohesion. Keep gameplay unchanged. One muted dusty palette, flat shading everywhere, faceted terrain, 64x64/128x128 nearest-neighbor textures, banded sky with dithered edges, fog matched to horizon, blob shadows, silhouette-first enemies readable at 800 m, day/dusk/night variants with correct fog/sky/HUD brightness. Remove any smooth-shaded or realistic-looking asset that breaks the style. Vertex jitter on distant geometry only, cockpit/HUD stable. Test: I will fly a full map lap at day, dusk, night and screenshot. Report changes.`
4. **Weapon juice:** `Upgrade ONLY weapon juice and feedback. Keep damage/ammo numbers unchanged. Cannon tracers + muzzle flash + impact bursts + heat, rocket smoke + CCIP pipper + splash scorch, missile lock ring/tone/launch corkscrew, hit-marker X, kill thunk + score popup, enemy flash/smoke/fire damage stages, chain explosions, soldiers bailing from wrecks, persistent smoking wrecks. Test: kill truck, AA, tank, fuel depot with each weapon. Report changes.`
5. **Enemy AI:** `Upgrade ONLY enemy AI. Keep counts/placement/damage unchanged. Detection needs line of sight + reaction time, alert spreads 200 m, cover breaks contact, turret turn limits, accuracy model punishes hovering not moving, SAM radar/lock/flare game, tank shell dodgeable, convoy scatter, enemy heli orbit/strafe/retreat. Enemies must feel like they fight back fairly — telegraphed, never hitscan death. Test: hover in AA range, hide behind ridge, kill SAM radar first, duel the heli. Report changes.`
6. **Mission depth:** `Upgrade ONLY mission loop depth. Keep flight/weapons/enemies unchanged. Briefing with map, loadout choice that matters, objective toasts + markers with distance, optional objectives, debrief with score/rank/medals/best, fail causes, unlocks, replay, free flight with rings/targets/landing pads. Every mission completable and failable, counters exact, no soft-locks. Test: full playthrough of all 3 missions + one deliberate fail. Report changes.`
7. **Audio:** `Upgrade ONLY audio. Keep gameplay unchanged. Dynamic rotor/turbine/wind, weapon sounds with Doppler, distinct lock vs enemy-lock tones, prioritized alarms, radio lines with subtitles at the right moments, dynamic music layers on bar boundaries, ducking under radio/alarms, spatial world sounds, volume sliders, limiter. Nothing loops forever, nothing hurts. Test: takeoff, combat, SAM lock, damage, objective complete, debrief. Report changes.`
8. **Menus/tutorial:** `Upgrade ONLY menus and onboarding. Keep gameplay unchanged. Title, mission select, briefing, loadout, pause, settings, how-to-play per platform, credits, first-launch recentre + 30-second hover tutorial, saved scores/settings/unlocks. Zero dead buttons. A brand-new player must be flying Mission 1 within 2 minutes without asking anyone. Test: fresh profile to Mission 1, every button, reload persistence. Report changes.`
9. **VR:** `Upgrade ONLY VR quality. Keep flat gameplay unchanged. Reliable goggles entry every time, seated cockpit anchor, decoupled head-look, comfort caps and vignette working, HUD readable, controllers complete, auto-pause on disconnect, readable error instead of black screen, 10-minute comfortable session. Test: enter VR twice, full Mission 1 in headset. Report changes and expected Quest frame rate.`
10. **Performance:** `Upgrade ONLY performance, gameplay identical. Locked 90 fps Quest 3 target, locked 72 floor, smooth phone. Cut poly/texture/particles/shadows, reuse effects, LOD and fog culling, dynamic resolution first. Busiest scene (base assault, all firing, explosions) must not judder in VR or hitch on spawn. Report what you cut and expected frame rates per platform.`

**Loop log:** keep a table in your notes — date, prompt sent, scores per line, total, weakest line, next upgrade. The log is proof of the loop; "feels better" without scores doesn't count.

---

## 6. Acceptance checklists + smoke test

**Blocker** = can't fly/shoot/finish/enter VR. Stop adding features, fix first. **Gate** = all blocker tests pass twice in a row.

- **Stage 1 Flight/cockpit:** cockpit spawn <3s · takeoff <1s lift · hands-off hover 5s · W/S/A/D directions correct · 360° turn 4–10s · mouse/head look doesn't steer · controlled descent + gentle landing · terrain solid · restart <3s.
- **Stage 2 Weapons:** cannon tracers + impacts · aim matches crosshair · rocket smoke + explosion · fire-rate/ammo sane · light target dies <5s cannon · no instant self-kill on pad · HUD ammo/hull correct.
- **Stage 3 Enemies:** present and placed sensibly · react <3s in range · visible incoming fire · damage in steps with indicator, not dead <2s to one basic enemy · killable by gun and rockets · cover blocks fire · death screen + restart resets · 1-min fight winnable careful, punishing hovering.
- **Stage 4 Mission:** objective readable <5s · marker + distance updates · counter updates <2s per kill · complete screen <5s after last target · fail screen with reason · restart resets everything · next/menu buttons work · full playthrough no soft-lock.
- **Stage 5 VR:** goggles button first screen · VR starts <5s in cockpit · head tracking all directions, dashboard below · controllers-only takeoff/fly/land · weapons fire in VR · hull/ammo/objective readable aloud · 60s turns comfortable · busy area smooth, no judder · exit + re-enter works · objective loop readable in VR.
- **Stage 6 Polish:** all sounds present, none stuck · hit/kill feedback without staring at numbers · menus/settings work · full map lap no floating/buried/stretched assets · busy area smooth PC/phone · 5-min session no crash/soft-lock.

**3-minute Smoke Test after EVERY Savi change:** spawn in cockpit (10s) → takeoff/hover/forward/360°/land (45s) → cannon + rocket at ground (20s) → enemy shoots me, I kill it, counter updates (60s) → restart resets (15s) → if VR/camera/HUD/performance touched: enter VR, look around, takeoff, fire once, exit (60s). Any fail = fix prompt next, naming what broke. Never stack features on a failed smoke test.

**Bug report template for Savi (`/debug` format):** `I did: ___. It happened: ___. I expected: ___. Platform: Quest 3 VR / PC / phone. This worked before your last change: yes/no.`

---

## 7. Fix prompts for likely failures (paste as-is, fill brackets)

**Can't take off:** `FIX ONLY TAKEOFF. Do not change cockpit, camera, weapons, enemies, HUD, missions, or control mapping. Problem: holding collective up [does nothing / lifts slightly and settles / shakes on pad] on [Quest/PC]. Lift must clearly beat gravity and ground contact: leave pad within 1 second, keep rising while held, neutral collective holds altitude in hover, collective down descends controlled to a gentle landing. Controls stay: right stick cyclic, left stick collective/yaw (W/S/A/D/Q/E + Shift/Ctrl flat). Tell me in 2-3 lines what you changed.`

**Third-person instead of cockpit:** `FIX ONLY CAMERA/COCKPIT. Do not change flight, weapons, enemies, HUD, missions. Problem: camera is third-person behind the helicopter / no dashboard visible. This game is first-person inside the cockpit at all times, PC and VR: pilot head position, dashboard + frame + nose visible, never see my own helicopter body, look left/right/up/down at instruments, cockpit moves as one piece with the aircraft, looking never steers. Tell me in 2-3 lines what you changed.`

**Inverted controls:** `FIX ONLY CONTROL DIRECTIONS. Do not change cockpit, camera, weapons, enemies, HUD, missions. Problem: [pitch reversed / roll swapped / yaw reversed / collective swapped] on [Quest/PC/both]. Correct: stick forward = nose down + accelerate forward, back = brake/reverse, left/right = bank/strafe that way, left stick up = climb, down = descend, left stick left/right = yaw that way. Flat: W forward, S back, A left, D right, Q yaw left, E yaw right, Shift climb, Ctrl descend. Movement relative to nose, not world — after 180° turn, forward is still forward. Tell me in 2-3 lines what you changed.`

**Shooting does nothing:** `FIX ONLY WEAPONS FIRING/DAMAGE. Do not change flight, cockpit, camera, enemy behaviour, HUD layout, missions. Problem: firing [does nothing / tracers but no damage / rockets never explode] on [Quest/PC]. Right trigger/LMB cannon: visible tracers to crosshair, impacts, damage, light target dies <5 s sustained. Left trigger/F ordnance: rockets with smoke + splash explosion, missiles with 1.2 s lock + homing. Projectiles spawn clear of my helicopter. Sane fire rates. Tell me in 2-3 lines what you changed.`

**Enemies don't shoot back:** `FIX ONLY ENEMY COMBAT. Do not change flight, cockpit, camera, my weapons, HUD, missions, enemy count/placement/health. Problem: enemies [ignore me point-blank / face me but never fire / fire but I take no damage]. Within clear range they must detect me <3 s, turn, fire visible tracers, damage me in steps with hit indicator — one basic enemy must not kill me <2 s, hovering in open ~10 s must be dangerous. Stop firing when destroyed. Cover blocks fire. Tell me in 2-3 lines what you changed.`

**No VR button / black screen:** `FIX ONLY VR ENTRY. Do not change gameplay, cockpit, weapons, enemies, HUD, missions, flat version. Problem on Quest 3: [no goggles button / button does nothing / black screen / crash to browser]. Game works on PC. WebXR must be enabled with visible Enter VR/goggles button on first screen in Quest Browser; tapping it puts me in the cockpit <5 s with head tracking and controllers; exit + re-enter works; flat version unchanged; if VR cannot start show a readable error, never black screen. Tell me in 2-3 lines what you changed.`

**Performance stutter:** `FIX ONLY PERFORMANCE, gameplay identical. Do not change controls, cockpit, weapons, enemies, HUD, missions. Problem: stutter [constantly / head turns in VR / explosions / spawns] on [Quest/PC/phone]. Reduce texture sizes, poly counts, shadows (blob only), particle counts; reuse projectiles/tracers/explosions; LOD + fog culling; dynamic resolution before frame-rate drops. Target locked 90 fps Quest 3, locked 72 floor, no head-turn judder. Smoothness beats detail. Tell me what quality you reduced.`

**HUD unreadable in VR:** `FIX ONLY VR HUD. Do not change gameplay or PC HUD. Problem: VR HUD [too small / cut off / blurry / glued to face]. Show hull, ammo, objective as large high-contrast text in cockpit area at 3 m, central 60x40 degrees, readable at a glance, steady relative to cockpit, counter updates instantly. Nothing critical at view edges. Tell me in 2-3 lines what you changed.`

**Mission won't complete:** `FIX ONLY MISSION COMPLETION. Do not change flight, cockpit, weapons, enemies, HUD layout. Problem: [counter stuck at __ after destroying everything / counter zero but no complete screen / completes instantly]. Counter must exactly match real visible destroyable objective targets, each kill -1 immediately with feedback, zero shows Mission Complete with working Restart/Menu, restart resets counter/enemies/hull/ammo. Tell me in 2-3 lines what you changed.`

**Falls through terrain:** `FIX ONLY COLLISION. Do not change flight feel, cockpit, camera, weapons, enemies, HUD, missions. Problem: helicopter falls through [ground on landing / hills/buildings / spawn]. Ground, hills, buildings solid; land on ground/rooftops/pads and stay; flying into terrain stops me or crash-damages, never through/under world; spawn resting on pad; gentle landing safe; safety catch returns me above terrain if ever below it. Tell me in 2-3 lines what you changed.`

**Lock In vs normal vs revert:** Normal prompt = one small system/fix, build passing smoke test. Lock In (1/day) = stage gate passed, risky/wide change next (VR pass, juice pass), or save-point before boss fight. Revert = same bug survives 2 fixes, fix broke ≥2 passing tests, Savi redesigned instead of patching, or VR entry regressed. After revert: smoke test, re-ask at half scope with fences spelled out.

---

## 8. Honest limits — Spawn/Savi + true Quest VR

- **VR is per-game, not a platform guarantee.** No official Spawn page promises VR; shipped games (Aftershock, FISH SLOPPER, Russia/Aero Haven VR) do it via Quest Browser → goggles button → WebXR + Touch controllers. It works when built for it — which is why Prompt 0 tests it before Lock In. Fallback wording if Savi says VR isn't supported: *"Other Spawn games run in VR through the Quest Browser goggles button with WebXR and Touch controllers. Build mine the same way: seated first-person cockpit, WebXR session, controller mapping as specified, and a visible Enter VR button. If a true VR session is impossible in your engine, say so plainly and instead build the best first-person flat version with the exact same cockpit/controls, plus a VR-ready camera rig — do not fake VR with a flat screen in a headset."*
- **Performance is the binding constraint.** Spawn 7 is WebGPU; heavy user games run 11–30 fps on phone-class hardware, and Quest Browser is phone-class. Low-poly, fog, capped effects, dynamic resolution are not style choices — they're survival. A dense realistic battlefield will not hold 90 fps; a PS1 valley will.
- **No native Quest APK output.** Deliverable lives at a spawn.co link (web + Spawn apps). Git clone-out exists as insurance, but Savi may not be used to port/prototype for Unity/Steam/Roblox. If a native APK is ever wanted, that's a separate build outside Spawn.
- **Lock In scarcity + daily fuel.** One Lock In/day; building a lot without publishing reduces daily fuel. Publish early, spend Lock In on core/juice, normal prompts for the rest.
- **Savi one-shots fun unreliably.** Her own platform guidance is iterate in 5–10 minute loops. The staged sequence + rubric loop exists because the master prompt alone will ship a draft, not S-tier.
- **Multiplayer, payouts, spoins sales** exist (50/50 sales, Creator Fund via Stripe) but are out of scope until S-tier solo. **Crypto is banned** — no token/wallet/NFT tie-in, account-ban risk.
- **Unattended automation of Savi is banned.** `/agent` keys (one use, 10 minutes) let a coding agent help while frito is present; the loop above is attended by design.

## 9. Publish checklist (when rubric ≥90)

- [ ] Title "Attack Hawk VR", cover art, description with controls + Quest VR steps (open link in Quest Browser → goggles button).
- [ ] All 3 missions + free flight completable, ranks/unlocks save, settings persist.
- [ ] Smoke test + Stage 1–6 gates pass; 10-min VR session clean; phone + PC smooth.
- [ ] No crypto, no copied assets/music/names, no excessive gore, no custom login/payments.
- [ ] Publish, then keep looping: player notes → score → upgrade weakest line → republish. S-tier is a floor to defend, not a finish line.

---
*Swarm-built plan: 8 lanes (PS1 research, Spawn/Savi capabilities, VR comfort/controls, cockpit/HUD/art, world/missions, weapons/enemies/AI, audio, QA/iteration), integrated with reconciled numbers (hull 500 = 100%, comfort-lane control contract frozen, mission-lane map/missions, weapons-lane balance). Full cockpit spec: ~/workspace/attack-hawk-vr/cockpit-hud-ps1-spec.md*
