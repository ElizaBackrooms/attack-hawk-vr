# Attack Hawk VR — Fun Swarm Spec (v224, tier-1 ~72)
Frito: "It looks so bland launch a swarm to make it more fun and appealing"
Status: 6 lanes specced. Integration/publish GATED on frito explicit repo go-ahead for fun round (repo safety check). Meshy spend planned 0.

## Lane 1 Visual appeal
PS2 arcade 70% saturated / 20% cream / 10% hot accent. Palette table day/dusk/night in lane report (sky #1677D2, grass #3FA34D/#7ED957, sea #0077B6 river #00B4A6, red #D7261E yellow #FFC400). Fog=horizon color 650-2600m day. GLB tint harmonize, blob shadows. Sky 4-stop, sun disc+halo, moon/stars, puff clouds 28-40 + cirrus. Terrain height/slope/noise ramp, patchwork fields+hedges, road edge/center lines sidewalks crosswalks, lots grass not dirt. Landmarks: red bridge+pennants, red/white lighthouse+beam, harbour crane/container palette, town striped awnings/signs/bunting/lamps, hangar door colors, windsack. Birds 3 flocks, searchlights dusk/night, chimney smoke, buoys. Weapon/explosion saturated layers. Budget ≤18 draw calls, 2 small atlases. Files look.js valley.js coast.js hostile.js.

## Lane 2 Juice
Pooled caps ≤7 draw calls, CPU ≤1.2ms GPU ≤0.8ms/eye, adaptive tiers, distance LOD. Explosions 3 tiers fire/smoke/sparks/debris/shockwave/light/scorch numbers in lane report. Tracer glow player amber enemy red wider. World popups hit/kill coalesced atlas. Chain ×1-5 window 4s. Near-miss whoosh+streaks +10 CLOSE. Damage arc/vignette/shake ≤0.5° comfort scalable, persistent smoke. Landing dust + rotor wash water/vegetation. Files salvo.js ordnance.js instruments.js.

## Lane 3 Fun gameplay
One score ledger award() prerequisite. Chains 6s +50/75/100 cap750, style tags LONG SHOT/LOW PASS/etc cap300. Mission stunt rings 2-3/mission 150+center/turbo. Supply drops scarcity-triggered fly-through. Rescue hover pickup +500 decay. Convoy ambushes during fight telegraphed. Viper Ace heli phases/weakpoints/cameo. Gust fronts counterplay. Daily modifier no FOMO separate best. Event director one at a time. Files mission.js ordnance.js sortie.js operations.js flightlog.js.

## Lane 4 Audio personality
P0 master limiter -1dBTP, solid lock tone, capture listen. Cast Overwatch/Mako/Bishop, 30 banter lines written, priority queue/cooldowns/subtitles. Kill confirm thunk-chime pitch ladder + multi-kill pentatonic. Objective stings D minor. Music 5 stems intensity score hysteresis. Spatial/Doppler/ambience. Budget <1.5MB, subtitle-first if no voice. Files sound/mix.js radio.js stings.js music.js spatial.js.

## Lane 5 Menus/title
Title progress strip TOUR/MEDALS/GATES/NEXT, row subtitles, version stamp. Mission cards photo art/medal ribbons/NEW/lock. Briefing medal conditions + rank thresholds. Trophy shelf 6 visible. Title entry anim + flyby heli bigger. Files console.js flightlog.js flyby.js.

## Lane 6 Free flight toys
Home landing 3s hold not instant end. Rings timer/splits/next-gate pulse/lap2, pars Gold1:05 Silver1:25 Bronze1:50 calibrate. Target range chain score + respawn waves. Landing pad tour 3 pads grades GREASED/FIRM/HARD. Separate toy bests pilot.gateTime/rangeBest/padTime additive save fields verify migration.

## Integration order after approval
Group A visual palette/landmarks + juice pools/explosions/tracers. Group B chains/rings/supply/rescue + popups. Group C menus/freeflight toys + audio system subtitle-first. Group D ambush/ace/gust/daily + birds/searchlights. Preview/dev screenshots before-after each, publish groups, honest fun rescore. Fetch Savi rebase preserve.
