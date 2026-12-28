// fun: optional lane 2-3 detours, [x,z,turn] rings/supply and [x,z]
// rescue, placed just off each route. Never objectives, never rank.
export const missions=[{},
 {name:'First Flight',site:'WEST COAST',brief:['Lift off and hold a stable hover.','Sink both patrol boats at the harbour.','Hunt three technicals on the town roads.','Protect civilians. Land at FOB Kestrel.'],route:[[0,0],[-360,-530],[-315,-590],[170,-650],[0,0]],par:230,rank:[3600,4100,4500],fun:{rings:[[-180,-300,-2.48],[-40,-610,1.79]],rescue:[60,-500],supply:[-120,-380,.31]}},
 {name:'River Ambush',site:'TRUSS CROSSING',brief:['Race the convoy to the red bridge.','Stop all four before they reach town.','Silence ridge SAM and ignite the depot.','Intercept harbour relief. Return home.'],route:[[0,0],[650,-930],[900,-1300],[275,-1280],[-340,-570],[0,0]],par:360,rank:[6400,7100,7800],fun:{rings:[[420,-620,2.5],[520,-1120,-2.32]],rescue:[560,-980],supply:[430,-700,-.55]}},
 {name:'Dawn Hammer',site:'CAMP VIPER',brief:['Kill radar to blind both SAM sites.','Level HQ and hangar. Win the air duel.','Fight through the gauntlet back home.','One service cycle. Conserve missiles.'],route:[[0,0],[650,-930],[1250,-1550],[1310,-1460],[440,-440],[0,0]],par:520,rank:[6200,6900,7500],fun:{rings:[[820,-1180,2.28],[1080,-1400,2.09]],rescue:[1020,-1280],supply:[700,-900,-.66]}},
 {name:'Free Flight',site:'KESTREL RANGE',brief:['Follow the orange gates at any pace.','Shoot range targets. No return fire.','Two satellite pads offer full service.','Land at home to log your flight.'],route:[[0,0],[0,-230],[150,-405],[420,-460],[650,-660],[650,-930],[850,-1060],[1060,-1060],[0,0]],par:0,rank:[1400,2200,3000]}]
export const presets=['Balanced','Gunner','Strike']
export const grades=['—','D','C','B','A','S']
export const medals=['Clean skies','Iron hull','Against the clock']
