/* Rift Radio. Decode on demand and keep sound preferences across upgrades. */
(function(){
 const bank=
{"hit": [0.0, 0.599], "guard": [0.699, 0.999], "summon": [1.798, 1.759], "rare": [3.657, 1.359], "stamp": [5.116, 0.599], "flip": [5.815, 0.479], "raid_ram": [6.394, 0.999], "raid_roar": [7.493, 1.679], "raid_claw": [9.272, 0.999], "splash": [10.371, 0.999], "win": [11.47, 2.559], "coin": [14.129, 0.799]} ;
 const seals={"seal": [0.0, 0.67], "overflow": [0.77, 1.5], "kevin": [2.37, 1], "nyx": [3.47, 1.55], "crab": [5.12, 1.6], "mouth": [6.82, 1.6], "angel": [8.52, 1.5], "legend": [10.12, 1.55], "epic": [11.77, 1.1], "tag": [12.97, 0.65], "ready": [13.72, 0.85], "ko": [14.67, 0.95], "page": [15.72, 0.5], "relic": [16.32, 1.35], "boss": [17.77, 1.9], "defeat": [19.77, 1.5]};
 const cues={click:[780,1040],tab:[520,780,1040],back:[680,450],confirm:[660,988],haul:[520,780,1040,1318],lock:[220,160],dig:[100,65],levelup:[440,660,880,1108,1320],toast:[740,988],deny:[230,174],raid_rise:[220,330,494,659,988],raid_ko:[196,147,98,65],raid_volley:[990,740,494],raid_bossdie:[165,98,82,55],defeat:[330,294,247,196],ready:[660,988,1320]};
 const layers={crate:['coin',.8],raid_ko:['hit',.64],raid_rise:['summon',1.36],raid_volley:['raid_claw',1.48],raid_bossdie:['raid_roar',.64],haul:['coin',1.14],levelup:['rare',1.18],defeat:['splash',.76]};
 const names={home:'The Great Misprint',vault:'Midnight Market',rift:'Break the Rift',boss:'Crown of Ash',moonlit:'Moonlit Archive',voyager:'The Voyager’s Map',storm:'Storm of Worlds'};
 const playlists={home:['home','moonlit','voyager','vault'],vault:['vault','voyager','moonlit','home'],rift:['rift','storm','boss'],boss:['boss','storm','rift']};
 Object.assign(names,{"score415": "The Night Shift", "score416": "Feathers in the Inkwell", "score417": "Gold Leaf", "score418": "Under the Glass", "score419": "Borrowed Time", "score420": "Redline Orbit", "score421": "The River Remembers", "score422": "Final Review"});
 for(const [family,tracks] of Object.entries({"home": ["score415", "score416"], "vault": ["score417", "score418"], "rift": ["score419", "score420"], "boss": ["score421", "score422"]}))playlists[family].push(...tracks);
 const clips={"smudge.09.starter":["smudge",0.1,3.57971],"smudge.13.overflow":["smudge",3.79971,3.38858],"smudge.17.legendary":["smudge",7.30829,2.43267],"smudge.21.unhinged":["smudge",9.86096,3.13192],"smudge.24.collection":["smudge",13.11288,4.44025],"smudge.31.boss":["smudge",17.67312,3.63775],"smudge.32.brenda":["smudge",21.43088,4.02],"smudge.34.loss":["smudge",25.57088,3.78621],"kevin.intro":["voices0",0.1,1.94887],"kevin.specialA":["voices0",2.16887,1.31754],"kevin.specialB":["voices0",3.60642,1.62921],"kevin.win":["voices0",5.35562,1.27012],"kevin.loss":["voices0",6.74575,1.30533],"cleocatra.intro":["voices0",8.17108,1.30963],"cleocatra.specialA":["voices0",9.60071,1.11358],"cleocatra.specialB":["voices0",10.83429,1.22562],"cleocatra.win":["voices0",12.17992,1.04042],"cleocatra.loss":["voices0",13.34033,1.4275],"marco.intro":["voices0",14.88783,1.31392],"marco.specialA":["voices0",16.32175,0.93204],"marco.specialB":["voices0",17.37379,1.09579],"marco.win":["voices0",18.58958,0.96742],"marco.loss":["voices0",19.677,1.73812],"maya.intro":["voices0",21.53513,2.24008],"maya.specialA":["voices0",23.89521,0.69917],"maya.specialB":["voices0",24.71438,1.04713],"maya.win":["voices0",25.8815,1.13013],"maya.loss":["voices0",27.13162,1.42896],"napoleon.intro":["voices0",28.68058,1.59262],"napoleon.specialA":["voices0",30.39321,1.16917],"napoleon.specialB":["voices0",31.68238,1.54067],"napoleon.win":["voices0",33.34304,1.34875],"napoleon.loss":["voices0",34.81179,1.70529],"kevin.move":["moves0",0.1,0.69883],"cleocatra.move":["moves0",0.91883,1.2],"marco.move":["moves0",2.23883,1.2],"maya.move":["moves0",3.55883,1.2],"napoleon.move":["moves0",4.87883,0.76892],"emu.move":["moves0",5.76775,1.07342],"quack.move":["moves0",6.96117,1.2],"florida.move":["moves0",8.28117,0.75579],"kenji.move":["moves0",9.15696,1.01546],"mona.move":["moves0",10.29242,1.12996],"blackbear.move":["moves0",11.54237,0.934],"edith.move":["moves0",12.59638,0.82008],"zorp.move":["moves0",13.53646,1.2],"pam.move":["moves0",14.85646,1.145],"gaius.move":["moves0",16.12146,1.09013],"dolly.move":["moves0",17.33158,1.2],"tut.move":["moves0",18.65158,1.09696],"hootsworth.move":["moves0",19.86854,0.96392],"bjorn.move":["moves0",20.95246,0.51712],"stella.move":["moves0",21.58958,1.05529],"raspawtin.move":["moves0",22.76487,1.019],"gladius.move":["moves0",23.90387,1.18467],"selene.move":["moves0",25.20854,0.97371],"doug.move":["moves0",26.30225,1.11479],"beep.move":["moves0",27.53704,1.2],"emu.intro":["voices1",0.1,2.26812],"emu.specialA":["voices1",2.48813,1.11563],"emu.specialB":["voices1",3.72375,0.81046],"emu.win":["voices1",4.65421,1.53575],"emu.loss":["voices1",6.30996,1.502],"quack.intro":["voices1",7.93196,2.17154],"quack.specialA":["voices1",10.2235,1.26121],"quack.specialB":["voices1",11.60471,1.16867],"quack.win":["voices1",12.89338,2.73429],"quack.loss":["voices1",15.74767,1.40325],"florida.intro":["voices1",17.27092,1.70508],"florida.specialA":["voices1",19.096,0.70204],"florida.specialB":["voices1",19.91804,1.03038],"florida.win":["voices1",21.06842,1.0205],"florida.loss":["voices1",22.20892,1.20854],"kenji.intro":["voices1",23.53746,1.39258],"kenji.specialA":["voices1",25.05004,0.8495],"kenji.specialB":["voices1",26.01954,0.69229],"kenji.win":["voices1",26.83183,1.34529],"kenji.loss":["voices1",28.29713,1.40629],"mona.intro":["voices1",29.82342,2.372],"mona.specialA":["voices1",32.31542,0.72283],"mona.specialB":["voices1",33.15825,1.28046],"mona.win":["voices1",34.55871,1.68813],"mona.loss":["voices1",36.36683,1.17208],"blackbear.intro":["voices2",0.1,1.71396],"blackbear.specialA":["voices2",1.93396,1.00583],"blackbear.specialB":["voices2",3.05979,0.92904],"blackbear.win":["voices2",4.10883,1.47158],"blackbear.loss":["voices2",5.70042,1.07792],"edith.intro":["voices2",6.89833,1.95338],"edith.specialA":["voices2",8.97171,1.07292],"edith.specialB":["voices2",10.16462,1.2625],"edith.win":["voices2",11.54712,1.32008],"edith.loss":["voices2",12.98721,1.59742],"zorp.intro":["voices2",14.70463,3.13671],"zorp.specialA":["voices2",17.96133,0.94217],"zorp.specialB":["voices2",19.0235,1.10563],"zorp.win":["voices2",20.24912,1.41225],"zorp.loss":["voices2",21.78138,0.95088],"pam.intro":["voices2",22.85225,1.94179],"pam.specialA":["voices2",24.91404,1.21029],"pam.specialB":["voices2",26.24433,1.15362],"pam.win":["voices2",27.51796,1.27254],"pam.loss":["voices2",28.9105,0.73654],"gaius.intro":["voices2",29.76704,2.46046],"gaius.specialA":["voices2",32.3475,0.81012],"gaius.specialB":["voices2",33.27763,1.18821],"gaius.win":["voices2",34.58583,1.14062],"gaius.loss":["voices2",35.84646,1.28129],"dolly.intro":["voices3",0.1,1.91525],"dolly.specialA":["voices3",2.13525,0.93288],"dolly.specialB":["voices3",3.18812,1.48479],"dolly.win":["voices3",4.79292,1.17108],"dolly.loss":["voices3",6.084,1.44592],"tut.intro":["voices3",7.64992,1.56242],"tut.specialA":["voices3",9.33233,1.41025],"tut.specialB":["voices3",10.86258,0.90008],"tut.win":["voices3",11.88267,1.11417],"tut.loss":["voices3",13.11683,1.50792],"hootsworth.intro":["voices3",14.74475,2.37896],"hootsworth.specialA":["voices3",17.24371,0.72662],"hootsworth.specialB":["voices3",18.09033,0.99446],"hootsworth.win":["voices3",19.20479,1.16362],"hootsworth.loss":["voices3",20.48842,1.438],"bjorn.intro":["voices3",22.04642,1.29979],"bjorn.specialA":["voices3",23.46621,1.07096],"bjorn.specialB":["voices3",24.65717,1.18833],"bjorn.win":["voices3",25.9655,1.22129],"bjorn.loss":["voices3",27.30679,1.10329],"stella.intro":["voices3",28.53008,1.90346],"stella.specialA":["voices3",30.55354,1.34817],"stella.specialB":["voices3",32.02171,0.96829],"stella.win":["voices3",33.11,1.34008],"stella.loss":["voices3",34.57008,1.19312],"raspawtin.intro":["voices4",0.1,1.89083],"raspawtin.specialA":["voices4",2.11083,1.26233],"raspawtin.specialB":["voices4",3.49317,1.02867],"raspawtin.win":["voices4",4.64183,1.29933],"raspawtin.loss":["voices4",6.06117,1.32137],"gladius.intro":["voices4",7.50254,1.90821],"gladius.specialA":["voices4",9.53075,1.49717],"gladius.specialB":["voices4",11.14792,1.12104],"gladius.win":["voices4",12.38896,1.63042],"gladius.loss":["voices4",14.13937,1.10429],"selene.intro":["voices4",15.36367,2.84833],"selene.specialA":["voices4",18.332,0.98025],"selene.specialB":["voices4",19.43225,0.94912],"selene.win":["voices4",20.50137,1.26042],"selene.loss":["voices4",21.88179,1.2825],"doug.intro":["voices4",23.28429,1.80763],"doug.specialA":["voices4",25.21192,0.79287],"doug.specialB":["voices4",26.12479,1.26442],"doug.win":["voices4",27.50921,1.333],"doug.loss":["voices4",28.96221,0.88838],"beep.intro":["voices4",29.97058,2.1035],"beep.specialA":["voices4",32.19408,0.94925],"beep.specialB":["voices4",33.26333,1.18779],"beep.win":["voices4",34.57113,0.94663],"beep.loss":["voices4",35.63775,1.52854],"rift0.intro":["voices5",0.1,1.69863],"rift0.specialA":["voices5",1.91863,1.1235],"rift0.specialB":["voices5",3.16213,1.43925],"rift0.win":["voices5",4.72138,1.258],"rift0.loss":["voices5",6.09938,1.33008],"rift1.intro":["voices5",7.54946,1.50633],"rift1.specialA":["voices5",9.17579,1.03683],"rift1.specialB":["voices5",10.33263,1.05233],"rift1.win":["voices5",11.50496,1.41254],"rift1.loss":["voices5",13.0375,1.17896],"rift2.intro":["voices5",14.33646,1.53604],"rift2.specialA":["voices5",15.9925,0.91671],"rift2.specialB":["voices5",17.02921,1.07496],"rift2.win":["voices5",18.22417,1.14242],"rift2.loss":["voices5",19.48658,1.44813],"rift3.intro":["voices5",21.05471,2.26063],"rift3.specialA":["voices5",23.43533,1.15621],"rift3.specialB":["voices5",24.71154,0.9775],"rift3.win":["voices5",25.80904,1.36292],"rift3.loss":["voices5",27.29196,1.40229],"rift4.intro":["voices5",28.81425,1.86008],"rift4.specialA":["voices5",30.79433,1.15642],"rift4.specialB":["voices5",32.07075,0.918],"rift4.win":["voices5",33.10875,0.98288],"rift4.loss":["voices5",34.21162,0.85658],"rift0.move":["moves1",0.1,1.2],"rift1.move":["moves1",1.42,1.2],"rift2.move":["moves1",2.74,1.2],"rift3.move":["moves1",4.06,0.95642],"rift4.move":["moves1",5.13642,1.08187],"rift5.move":["moves1",6.33829,1.17263],"rift6.move":["moves1",7.63092,0.84625],"rift7.move":["moves1",8.59717,1.2],"rift8.move":["moves1",9.91717,1.2],"rift9.move":["moves1",11.23717,1.07971],"rift10.move":["moves1",12.43688,1.12967],"rift11.move":["moves1",13.68654,1.2],"nyx-belladonna.move":["moves1",15.00654,0.53838],"marshal-stardust.move":["moves1",15.66492,1.09642],"sir-crabbington.move":["moves1",16.88133,0.9775],"ninth-mouth.move":["moves1",17.97883,0.96],"duchess-hexa.move":["moves1",19.05883,1.2],"bao-unbothered.move":["moves1",20.37883,1.03208],"asha-vane.move":["moves1",21.53092,0.97725],"404-saint.move":["moves1",22.62817,1.2],"archangel-malakai.move":["moves1",23.94817,1.03871],"mothmother.move":["moves1",25.10687,1.2],"ollie-oozeborn.move":["moves1",26.42687,0.60367],"yuki-zero.move":["moves1",27.15054,1.2],"professor-timewell.move":["moves1",28.47054,1.2],"rift5.intro":["voices6",0.1,2.29796],"rift5.specialA":["voices6",2.51796,1.02188],"rift5.specialB":["voices6",3.65983,1.14392],"rift5.win":["voices6",4.92375,1.48825],"rift5.loss":["voices6",6.532,1.435],"rift6.intro":["voices6",8.087,1.6245],"rift6.specialA":["voices6",9.8315,1.00925],"rift6.specialB":["voices6",10.96075,1.43887],"rift6.win":["voices6",12.51962,1.23908],"rift6.loss":["voices6",13.87871,1.09246],"rift7.intro":["voices6",15.09117,1.34862],"rift7.specialA":["voices6",16.55979,1.16875],"rift7.specialB":["voices6",17.84854,1.29963],"rift7.win":["voices6",19.26817,0.95846],"rift7.loss":["voices6",20.34662,0.85358],"rift8.intro":["voices6",21.32021,1.70775],"rift8.specialA":["voices6",23.14796,0.81537],"rift8.specialB":["voices6",24.08333,1.13292],"rift8.win":["voices6",25.33625,0.98462],"rift8.loss":["voices6",26.44087,1.13862],"rift9.intro":["voices6",27.6995,1.55721],"rift9.specialA":["voices6",29.37671,1.22037],"rift9.specialB":["voices6",30.71708,0.90933],"rift9.win":["voices6",31.74642,1.28292],"rift9.loss":["voices6",33.14933,1.10083],"rift10.intro":["voices7",0.1,2.10754],"rift10.specialA":["voices7",2.32754,0.58679],"rift10.specialB":["voices7",3.03433,0.85062],"rift10.win":["voices7",4.00496,1.00696],"rift10.loss":["voices7",5.13192,1.07458],"rift11.intro":["voices7",6.3265,1.83121],"rift11.specialA":["voices7",8.27771,1.22079],"rift11.specialB":["voices7",9.6185,1.05817],"rift11.win":["voices7",10.79667,1.31671],"rift11.loss":["voices7",12.23338,1.19729],"nyx-belladonna.intro":["voices7",13.55067,1.79258],"nyx-belladonna.specialA":["voices7",15.46325,1.21308],"nyx-belladonna.specialB":["voices7",16.79633,1.51737],"nyx-belladonna.win":["voices7",18.43371,1.23933],"nyx-belladonna.loss":["voices7",19.79304,1.36304],"marshal-stardust.intro":["voices7",21.27608,1.85442],"marshal-stardust.specialA":["voices7",23.2505,0.68654],"marshal-stardust.specialB":["voices7",24.05704,0.97296],"marshal-stardust.win":["voices7",25.15,1.08758],"marshal-stardust.loss":["voices7",26.35758,0.99013],"sir-crabbington.intro":["voices7",27.46771,2.298],"sir-crabbington.specialA":["voices7",29.88571,0.87417],"sir-crabbington.specialB":["voices7",30.87987,1.82325],"sir-crabbington.win":["voices7",32.82312,1.05283],"sir-crabbington.loss":["voices7",33.99596,1.46846],"ninth-mouth.intro":["voices8",0.1,1.62938],"ninth-mouth.specialA":["voices8",1.84937,0.67171],"ninth-mouth.specialB":["voices8",2.64108,1.34804],"ninth-mouth.win":["voices8",4.10912,1.62963],"ninth-mouth.loss":["voices8",5.85875,1.29596],"duchess-hexa.intro":["voices8",7.27471,2.4565],"duchess-hexa.specialA":["voices8",9.85121,1.27554],"duchess-hexa.specialB":["voices8",11.24675,1.4425],"duchess-hexa.win":["voices8",12.80925,0.80754],"duchess-hexa.loss":["voices8",13.73679,0.99933],"bao-unbothered.intro":["voices8",14.85613,1.62283],"bao-unbothered.specialA":["voices8",16.59896,0.96279],"bao-unbothered.specialB":["voices8",17.68175,0.65242],"bao-unbothered.win":["voices8",18.45417,1.39429],"bao-unbothered.loss":["voices8",19.96846,1.21158],"asha-vane.intro":["voices8",21.30004,2.10092],"asha-vane.specialA":["voices8",23.52096,1.65367],"asha-vane.specialB":["voices8",25.29462,1.25683],"asha-vane.win":["voices8",26.67146,1.23842],"asha-vane.loss":["voices8",28.02988,1.06992],"404-saint.intro":["voices8",29.21979,1.5305],"404-saint.specialA":["voices8",30.87029,1.41267],"404-saint.specialB":["voices8",32.40296,1.22796],"404-saint.win":["voices8",33.75092,1.21075],"404-saint.loss":["voices8",35.08167,1.11304],"archangel-malakai.intro":["voices9",0.1,2.21037],"archangel-malakai.specialA":["voices9",2.43038,1.201],"archangel-malakai.specialB":["voices9",3.75137,1.50821],"archangel-malakai.win":["voices9",5.37958,1.48962],"archangel-malakai.loss":["voices9",6.98921,1.269],"mothmother.intro":["voices9",8.37821,2.09183],"mothmother.specialA":["voices9",10.59004,1.13854],"mothmother.specialB":["voices9",11.84858,1.23442],"mothmother.win":["voices9",13.203,1.21408],"mothmother.loss":["voices9",14.53708,1.16833],"ollie-oozeborn.intro":["voices9",15.82542,2.79754],"ollie-oozeborn.specialA":["voices9",18.74296,0.70058],"ollie-oozeborn.specialB":["voices9",19.56354,1.00063],"ollie-oozeborn.win":["voices9",20.68417,1.47121],"ollie-oozeborn.loss":["voices9",22.27538,1.02242],"yuki-zero.intro":["voices9",23.41779,2.60529],"yuki-zero.specialA":["voices9",26.14308,0.70208],"yuki-zero.specialB":["voices9",26.96517,1.19837],"yuki-zero.win":["voices9",28.28354,1.51683],"yuki-zero.loss":["voices9",29.92037,1.48729],"professor-timewell.intro":["voices9",31.52767,1.94388],"professor-timewell.specialA":["voices9",33.59154,0.78671],"professor-timewell.specialB":["voices9",34.49825,0.92508],"professor-timewell.win":["voices9",35.54333,1.224],"professor-timewell.loss":["voices9",36.88733,1.12667],"summon.01":["events0",0.1,0.765],"summon.02":["events0",0.985,1.16417],"summon.03":["events0",2.26917,0.60846],"summon.04":["events0",2.99763,1.03904],"summon.05":["events0",4.15667,0.90038],"summon.06":["events0",5.17704,1.17829],"summon.07":["events0",6.47533,0.92642],"summon.08":["events0",7.52175,1.2],"summon.09":["events0",8.84175,1.0355],"summon.10":["events0",9.99725,1.10112],"summon.11":["events0",11.21837,1.16542],"summon.12":["events0",12.50379,0.61342],"summon.13":["events0",13.23721,0.82554],"summon.14":["events0",14.18275,0.85071],"summon.15":["events0",15.15346,1.2],"summon.16":["events0",16.47346,0.4975],"summon.17":["events0",17.09096,0.43458],"summon.18":["events0",17.64554,0.82017],"summon.19":["events0",18.58571,0.79429],"summon.20":["events0",19.5,0.98979],"summon.21":["events0",20.60979,0.75933],"summon.22":["events0",21.48913,0.63904],"summon.23":["events0",22.24817,1.2],"summon.24":["events0",23.56817,0.72508],"summon.25":["events0",24.41325,1.19704],"battle.01":["events1",0.1,0.59979],"battle.02":["events1",0.81979,0.69592],"battle.03":["events1",1.63571,0.27254],"battle.04":["events1",2.02825,1.2],"battle.05":["events1",3.34825,0.83558],"battle.06":["events1",4.30383,0.72379],"battle.07":["events1",5.14762,1.08746],"battle.08":["events1",6.35508,1.04283],"battle.09":["events1",7.51792,1.08112],"battle.10":["events1",8.71904,1.2],"battle.11":["events1",10.03904,0.88871],"battle.12":["events1",11.04775,0.89871],"battle.13":["events1",12.06646,0.77504],"battle.14":["events1",12.9615,1.03808],"battle.15":["events1",14.11958,0.52996],"battle.18":["events1",14.76954,0.47283],"ui.06":["events2",0.1,0.50308],"ui.07":["events2",0.72308,0.64],"ui.08":["events2",1.48308,0.36125],"ui.09":["events2",1.96433,0.55088],"ui.10":["events2",2.63521,0.46621],"ui.11":["events2",3.22142,0.64],"ui.12":["events2",3.98142,0.64],"ui.13":["events2",4.74142,0.64],"ui.14":["events2",5.50142,0.62192],"ui.15":["events2",6.24333,0.64],"ui.16":["events2",7.00333,0.47183],"ui.17":["events2",7.59517,0.58725],"ui.18":["events2",8.30242,0.60675],"ui.19":["events2",9.02917,0.64],"ui.20":["events2",9.78917,0.55237]};
 const options={voices:true,banter:true,sfx:true,music:true,vol:.8,mvol:.35};
 try{Object.assign(options,JSON.parse(localStorage.getItem('os_sound')))}catch{}
 let ctx,fx,mix,playing,pending,want='home',selected=null;
 const cache={},last={};
 function load(file){
  return cache[file]??=fetch('/v2/'+file+'.mp3').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(a=>ctx.decodeAudioData(a)).catch(()=>{delete cache[file];return null})
 }
 function unlock(event){
  if(!ctx){
   const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
   ctx=new AC();
   let compressor=ctx.createDynamicsCompressor();compressor.threshold.value=-6;compressor.ratio.value=6;compressor.connect(ctx.destination);
   fx=ctx.createGain();fx.gain.value=options.sfx?options.vol:0;fx.connect(compressor);
   mix=ctx.createGain();mix.gain.value=options.mvol;mix.connect(compressor);
  }
  if(ctx.state!=='running'&&!document.hidden)ctx.resume().catch(()=>{});
  if(options.sfx){load('foley');load('seals');if(clips['summon.01'])bankLoad('events0')}
  // A radio tap explicitly chooses its own track in the click handler.
  if(!playing&&!pending&&options.music&&!event?.target?.closest?.('[data-op="radio"],[data-op="radioNext"]'))startTrack(selected||playlists[want][0]);
 }
 function notes(seq,rate,gain,slow){
  seq.forEach((pitch,i)=>{
   let start=ctx.currentTime+i*(slow?.105:.034),o=ctx.createOscillator(),g=ctx.createGain();
   o.type=i%2?'sine':'triangle';o.frequency.value=pitch*rate;
   g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(.105*gain,start+.006);g.gain.exponentialRampToValueAtTime(.0001,start+(slow?.6:.16));
   o.connect(g);g.connect(fx);o.start(start);o.stop(start+.65)
  })
 }
 // Keep only the most recently used short audio banks decoded on phones.
 const recent=new Map();
 let speaking=null,speechTicket=0,lastAside=-Infinity,lastLine='',lastTalk=-Infinity;
 function bankLoad(id){
  if(!recent.has(id))recent.set(id,load(id).then(b=>{if(!b)recent.delete(id);return b}));
  const p=recent.get(id);recent.delete(id);recent.set(id,p);
  while(recent.size>4){let oldest=recent.keys().next().value;recent.delete(oldest);delete cache[oldest]}
  return p
 }
 function stopSpeech(){
  speechTicket++;
  if(speaking){
   try{speaking.stop()}catch{}
   speaking=null;
   mix.gain.cancelScheduledValues(ctx.currentTime);
   mix.gain.setTargetAtTime(options.mvol,ctx.currentTime,.08)
  }
 }
 function sample(key,voice=false,vol=1,fallback){
  if(!ctx||!options.sfx||document.hidden)return;
  let clip=clips[key];if(!clip){if(fallback)play(fallback,{raw:true,vol});return}
  let [id,off,duration]=clip,t=ctx.currentTime,ticket=speechTicket;
  if(voice){
   if(!options.voices||speaking||t-lastTalk<2.5)return;
   ticket=++speechTicket
  }
  bankLoad(id).then(b=>{
   if(document.hidden||!options.sfx||ctx.currentTime-t>(voice?1.5:.45))return;
   if(!b){if(fallback)play(fallback,{raw:true,vol});return}
   if(voice&&(!options.voices||ticket!==speechTicket||speaking))return;
   const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.connect(g);g.connect(fx);g.gain.value=voice?.96:.57*vol;
   if(voice){
    speaking=s;lastTalk=ctx.currentTime;
    s.onended=()=>{if(speaking===s)speaking=null};
    const gain=mix.gain;gain.cancelScheduledValues(lastTalk);gain.setTargetAtTime(options.mvol*.32,lastTalk,.04);gain.setTargetAtTime(options.mvol,lastTalk+duration,.18)
   }
   s.start(ctx.currentTime,off,duration)
  })
 }
 function say(id,event,aside){
  if(!ctx||!options.voices||!options.sfx||document.hidden||speaking||ctx.currentTime-lastTalk<2.5)return;
  const key=aside&&options.banter&&ctx.currentTime-lastAside>75&&lastLine!==aside&&clips[aside]&&Math.random()<.32?aside:null;
  if(key){lastAside=ctx.currentTime;lastLine=key;sample(key,true);return}
  if(id)sample(id+'.'+event,true)
 }
 const eventKeys={stamp:'summon.07',crate:'ui.27',haul:'ui.06',splash:'battle.13',seal:'summon.01',overflow:'summon.02',flip:'summon.03',summon:'summon.05',epic:'summon.13',legend:'summon.14',hit:'battle.01',guard:'battle.02',tag:'battle.03',ready:'battle.04',ko:'battle.05',relic:'battle.06',boss:'battle.07',defeat:'battle.08',win:'battle.09',page:'ui.01',tab:'ui.02',back:'ui.03',confirm:'ui.04',lock:'ui.05',coin:'ui.06',levelup:'ui.09',toast:'ui.30'};
 function play(key,opt={}){
  if(!ctx||!options.sfx||document.hidden)return;
  if(!opt.raw&&clips[eventKeys[key]]){
   if(ctx.currentTime-(last[key]??-1)<.09)return;
   last[key]=ctx.currentTime;return sample(eventKeys[key],false,opt.vol??1,key)
  }
  let time=ctx.currentTime;if(!opt.raw&&time-(last[key]??-1)<(bank[key]?.12:.04))return;last[key]=time;
  const gain=opt.vol??1,rate=opt.rate||1;
  if(!seals[key]&&cues[key])notes(cues[key],rate,gain,cues[key].length>3);
  const special=seals[key];
  let [file,speed]=(!special&&layers[key])||[key,1];if(!special&&!bank[file])return;
  if(['summon','raid_ram','win','defeat','raid_roar'].includes(key)){
   mix.gain.cancelScheduledValues(time);mix.gain.setTargetAtTime(options.mvol*.46,time,.035);mix.gain.setTargetAtTime(options.mvol,time+.42,.26)
  }
  load(special?'seals':'foley').then(buf=>{
   if(!buf||!options.sfx||document.hidden||ctx.currentTime-time>.65)return;
   let [at,length]=special||bank[file],src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=buf;
   const pitch=rate*speed*(['hit','stamp','flip','raid_claw'].includes(file)?.94+Math.random()*.12:1);
   src.playbackRate.value=pitch;const now=ctx.currentTime;
   g.gain.value=(special?.56:layers[key]?.4:file==='win'?.78:.63)*gain;
   g.gain.setValueAtTime(g.gain.value,now+Math.max(0,length/pitch-.045));g.gain.linearRampToValueAtTime(0,now+length/pitch);
   src.connect(g);g.connect(fx);src.start(now,at,length)
  })
 }
 // Play each recording once, and rotate by game context rather than looping.
 const fade=1.25;
 const broadcast=()=>window.dispatchEvent(new Event('os-track'));
 function nextTrack(from,excluded=new Set()){
  const pool=playlists[want],at=pool.indexOf(from);
  return Array.from({length:pool.length},(_,i)=>pool[(at+1+i)%pool.length]).find(id=>id!==from&&!excluded.has(id))||
   pool.find(id=>!excluded.has(id));
 }
 function retire(token){
  if(!token)return;
  clearTimeout(token.timer);
  if(token.ended)return;
  const t=ctx.currentTime;
  try{token.g.gain.cancelScheduledValues(t);token.g.gain.setTargetAtTime(0,t,.22);token.src.stop(t+fade)}catch{}
 }
 function planNext(token){
  clearTimeout(token.timer);
  if(playing!==token||pending||!options.music)return;
  const wait=Math.max(0,token.endAt-ctx.currentTime-fade);
  token.timer=setTimeout(()=>{
   if(playing!==token||pending||!options.music)return;
   // Audio time pauses in the background; don't change the song on a wall-clock timer.
   if(document.hidden||ctx.state!=='running')return;
   if(token.endAt-ctx.currentTime>fade+.15)return planNext(token);
   startTrack(nextTrack(token.track)||token.track);
  },wait*1000);
 }
 function trimCache(keep){
  for(const id of Object.keys(cache))if(!recent.has(id)&&id!=='foley'&&id!=='seals'&&!keep.includes(id))delete cache[id];
 }
 function startTrack(id,tried=new Set()){
  if(!ctx||!options.music||!names[id])return;
  if(pending?.track===id)return;
  const request=pending={track:id};
  load(id).then(buf=>{
   if(pending!==request||!options.music)return;
   pending=null;
   if(!buf){
    tried.add(id);
    const alternative=nextTrack(id,new Set([...tried,playing?.track]));
    // Offline PWA may only have the original soundtrack cached.
    if(alternative&&alternative!==playing?.track)return startTrack(alternative,tried);
    if(playing?.ended)playing=null;
    broadcast();return
   }
   const old=playing,src=ctx.createBufferSource(),g=ctx.createGain(),t=ctx.currentTime;
   const duration=Number.isFinite(buf.duration)&&buf.duration>0?buf.duration:32;
   const token=playing={track:id,src,g,endAt:t+duration,ended:false,timer:null};
   src.buffer=buf;src.loop=false;g.gain.value=0;g.gain.linearRampToValueAtTime(1,t+Math.min(fade,duration/3));
   src.connect(g);g.connect(mix);
   src.onended=()=>{
    token.ended=true;clearTimeout(token.timer);
    if(playing!==token)return;
    playing=null;
    if(!pending&&options.music)startTrack(nextTrack(token.track)||token.track);
    broadcast()
   };
   src.start(t);retire(old);
   const upcoming=nextTrack(id);
   trimCache([id,upcoming]);
   if(upcoming&&upcoming!==id)load(upcoming); // warm the next decoded buffer without downloading the whole radio.
   planNext(token);broadcast()
  })
 }
 function music(track){
  if(Array.isArray(track))track=track[0];
  if(!playlists[track])track=/^b_|raid/.test(track||'')?'boss':/^d_|battle/.test(track||'')?'rift':'vault';
  const changed=want!==track;want=track;
  if(changed)selected=null;
  if(changed&&track==='boss')play('boss');
  if(!ctx||!options.music)return;
  // Same screen family or a shared recording: don't restart playback.
  if(!changed&&(playing||pending))return;
  if(playing&&!playing.ended&&playlists[want].includes(playing.track)&&(want!=='boss'||['boss','storm'].includes(playing.track))){
   pending=null;planNext(playing);return
  }
  startTrack(selected||playlists[want][0])
 }
 function choose(id){
  if(!names[id])return;
  if(options.music&&playing?.track===id){config({music:false});return}
  selected=id;
  if(!options.music)config({music:true});
  else startTrack(id)
 }
 function next(){
  const id=nextTrack(pending?.track||playing?.track||selected);
  if(!id)return;
  selected=id;
  if(!options.music)config({music:true});
  else startTrack(id)
 }
 function config(patch){
  if(patch){
   const wasMusic=options.music;
   Object.assign(options,patch);if(!options.voices||!options.sfx||patch.banter===false)stopSpeech();
   try{localStorage.setItem('os_sound',JSON.stringify(options))}catch{}
   if(ctx){
    fx.gain.setTargetAtTime(options.sfx?options.vol:0,ctx.currentTime,.01);
    mix.gain.cancelScheduledValues(ctx.currentTime);mix.gain.setTargetAtTime(options.mvol,ctx.currentTime,.02);
    if(wasMusic&&!options.music){pending=null;retire(playing);playing=null;broadcast()}
    else if(!wasMusic&&options.music&&!playing&&!pending)startTrack(selected||playlists[want][0])
   }
  }
  return {...options}
 }
 for(let type of ['pointerdown','keydown','touchend','click'])addEventListener(type,unlock,{capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden){stopSpeech();clearTimeout(playing?.timer);ctx.suspend().catch(()=>{})}else ctx.resume().then(()=>{if(playing)planNext(playing);else if(!pending&&options.music)startTrack(selected||playlists[want][0])}).catch(()=>{})});
 addEventListener('click',e=>{
  const b=e.target.closest('button,a,[data-snd]');if(!b||b.disabled)return;
  let op=b.dataset.op;
  const pick={fav:13,filter:14,lead:15,swap:15,invite:17,join:18,feedback:19,crew:20,captain:21,storyChoose:22,storyExit:23,shareSeason:24,themePreview:25,scrollContracts:26,try:28,radio:29,radioNext:29}[op];
  if(pick&&clips['ui.'+pick])return sample('ui.'+pick,false,.68);
  if(['gift','pull','starter','pack','inspect','flip','collect','move','audio','radio','radioNext'].includes(op))return;
  play(b.dataset.snd||({go:'tab',close:'back',start:'raid_rise',filter:'tab',swap:'confirm',lead:'confirm',wear:'levelup'}[op]||'click'))
 },true);
 function signature(hero){
  return ({kevin:'kevin','nyx-belladonna':'nyx','sir-crabbington':'crab','ninth-mouth':'mouth','archangel-malakai':'angel'})[hero?.id]
 }
 const api={say,sample,stopSpeech,signature,play,music,choose,next,config,unlock,names,current:()=>playing?.track||null};
 window.OSSound=api;(typeof OS!=='undefined'?OS:(window.OS=window.OS||{})).Sound=api;
})();
