// Reasons to travel. Every region beyond the heartland has one thing nobody else has: somebody's knowledge, written down.
// It unlocks a technology. None of them is needed for the basics. A radio signal or a letter tells you roughly where it is.

// where: building, floor, square. tech: what it unlocks (techs.js). radio: who calls, and what they say.
// letter: a note in another building of the region that tells you the same.
const TRAILS={
  runner:{ region:"downs", tech:"Distance", where:["Roadside Motel",0,2,0], place:"Route 7 Services",
    name:"Courier's logbook", model:"bookBlue", about:"She ran the mail to every town when the cars stood still. How to breathe, when to walk, what to eat.",
    radio:["Route 7, a recording",["This is a recording from Route 7 Services. We are out of fuel, out of food and out of rooms.","If the courier comes by: you left your logbook in room six. Nobody has touched it. Nobody here could run that far."]],
    letter:["Shepherd's Hut",0,1,0,"Letter under a stone","She came past again today, forty kilometers, not even out of breath. She writes everything down. She sleeps at the motel on Route 7, always the same room. I should ask her how she does it."] },
  smith:{ region:"sillmoor", tech:"Tempering", where:["Smithy",0,1,3], place:"Thornby",
    name:"Smith's pattern book", model:"bookBrown", about:"Three generations of hardening steel, and one page that only says: slower.",
    radio:["Thornby, by hand",["(Knocking. Somebody sends one letter at a time.)","T-H-O-R-N-B-Y. Everyone crossed the river. My hammer is in the smithy and so is my father's book. An axe he made lasted a lifetime. Take it. Don't let it burn."]],
    letter:["Ferryman's House",0,1,2,"Ferryman's tally","Brought eleven across on the last day. The smith from Thornby came last and wanted to go back for his book. I said no. He didn't speak to me the whole way over."] },
  boats:{ region:"arden", tech:"Joinery", where:["Boathouse",0,1,2], place:"Arden Quay",
    name:"Boatbuilder's plans", model:"planRoll", about:"Joints that hold against a storm without a single nail. They hold against shoulders, too.",
    radio:["Arden Quay",["Arden Quay to anyone. The boats are gone and the harbor is theirs now.","They broke every door on Ferry Road. They never got into the boathouse. Old Arden built it himself. His plans should still hang there."]],
    letter:["The Anchor",0,1,2,"Note behind the bar","Whoever reads this: lock yourself in the boathouse and not in here. I counted nineteen of them against that wall for one whole night, and in the morning it was still standing."] },
  medic:{ region:"kester", tech:"Surgery", where:["Kesterfield Clinic",1,6,1], place:"Kesterfield",
    name:"Field surgeon's manual", model:"bookGreen", about:"Written on a folding table with the lamp going out. Every bandage where it does the most good.",
    radio:["Kesterfield Clinic",["Day nine. This is the clinic in Kesterfield, upper floor. I have six patients and two bandages.","Day eleven. I learned to do more with less and I wrote it all down. Day twelve. I am going to stop sending now."]],
    letter:["Books",0,1,1,"Returned book","Slip inside: Dr. Amsel, Kesterfield Clinic, second floor. Overdue by 41 days. Below it, in another hand: she says she is writing her own now."] },
  seeds:{ region:"barrow", tech:"Seedcraft", where:["Seed Store",0,1,0], place:"Barrowby",
    name:"Seed ledger", model:"bookRed", about:"Forty harvests of Barrowby. Which seed, which field, and what came of it.",
    radio:["Barrowby",["Barrowby here. The wheat is ripe and there is nobody left to bring it in.","My grandmother wrote down every harvest she ever had. It's in the seed store behind the counter. Somebody should eat well again."]],
    letter:["Pond House",0,1,2,"Shopping list","Flour. Matches. Ask at the seed store in Barrowby which beans. She looks it up in the ledger and she is always right, so don't argue."] },
  forest:{ region:"tallpine", tech:"Forestry", where:["Saw Shed",0,2,3], place:"the logging camp",
    name:"Feller's handbook", model:"bookBrown", about:"Where to cut so that nothing splits, and what to do with the crown everyone leaves behind.",
    radio:["Logging camp, channel 4",["Camp to station. Camp to station. The ranger doesn't answer and the crew won't go out again.","We leave the saws. The handbook is in the saw shed. If you're cutting alone now, read it first. You're wasting a third of every tree."]],
    letter:["Ridge Cabin",0,1,1,"Ranger's memo","To the camp: you fell in a day what I count in a year. I read your handbook and I take it back, nothing of a tree goes to waste with you. Now please keep the noise down. Something is listening."] },
  hunter:{ region:"broadwood", tech:"Tracking", where:["Foresters' Hall",1,1,1], place:"the Foresters' Hall in Broadwood",
    name:"Hunter's journal", model:"bookGreen", about:"How to put a foot down. How long to stand still. Longer than you think.",
    radio:["Broadwood, whispering",["(Very quietly.) Broadwood. Foresters' Hall, upstairs. There are about thirty of them under my window.","I'm going to walk out between them. I've done it with deer all my life. The journal stays here, in case I'm wrong."]],
    letter:["Deep Wood House",0,2,1,"Child's drawing","A person between trees, and tall gray figures that look the other way. On the back: Grandpa at the hall, they did not hear him."] },
  voltage:{ region:"graywater", tech:"Highvoltage", where:["Motor Works",0,2,3], place:"Graywater Works",
    name:"Lineman's handbook", model:"bookGreen", about:"How they kept the big works lit, and how they kept people away from what lit it.",
    radio:["Substation Four",["Substation Four, automatic. Fence one is live. Fence two is live. Visitors since the last check: two hundred and six. Visitors inside: none.","Maintenance is overdue. The handbook is in the motor works. Please send somebody who can read."]],
    letter:["Scrap Hall",0,1,2,"Chalk on a door, copied down","They don't climb a fence that bites. The lineman showed us before he left. He put his book back in the motor works, like he always did, as if anybody would come and check."] },
  survey:{ region:"halden", tech:"Drilling", where:["North Shaft",0,1,2], place:"Halden's north shaft",
    name:"Geologist's survey", model:"planRoll", about:"Every layer under the hills, in seven colors. What lies where, and how deep.",
    radio:["Shaft Two",["Shaft two. The pumps have stopped. The survey is finished, for whoever still cares what is under these hills.","It hangs in the shaft house. Take a good drill and a lot of patience. The best rock is where nothing grows."]],
    letter:["Tarn Hut",0,1,2,"Page from a field book","Day 40. Dr. Lessing says the whole hill is ore below nine meters. Nobody is coming to dig it. I leave the survey in the north shaft and walk home."] },
  stock:{ region:"kester", tech:"Stocknet", where:["Market Hall",0,1,2], place:"Kesterfield",
    name:"Warehouse system", model:"bookBlue", about:"How one tired clerk ran four warehouses from a single desk. It all comes down to knowing what is where.",
    radio:["Kesterfield freight",["Kesterfield freight, automatic. Aisle nine is out of lamp oil. Aisle nine has been out of lamp oil for two hundred and eleven days.","Ask for the system at the market hall. It still works. It is the only thing here that does."]],
    letter:["Signal House",0,1,2,"Delivery note","One folder, for the office in the market hall. Contents: the whole warehouse system, by hand. Please do not lose it, she says she will not write it twice."] },
  works:{ region:"graywater", tech:"Tuning", where:["Works Office",1,1,2], place:"Graywater Works",
    name:"Machine drawings", model:"planRoll", about:"The foundry's own machines, with every mistake crossed out and corrected by hand.",
    radio:["Graywater Works",["Automatic message. Graywater Works. Line two has been idle for three hundred shifts. Target not met.","Improved drawings are ready for collection in the works office, upper floor. Please acknowledge. Please acknowledge. Please..."]],
    letter:["Canteen",0,1,2,"Note on a tray","Told them for years the presses could run a third faster. Nobody listens to the night shift. Put my drawings in the office upstairs. Let them find out themselves."] },
  halden:{ region:"halden", tech:"Resonance", where:["Halden Laboratory",0,5,0], place:"Halden Station",
    name:"Halden protocols", model:"archive12", about:"They weren't trying to control one. They were trying to control all of them at once. It nearly worked.",
    radio:["Unknown",["I didn't want to send you there. But you lead them now, so you should know who tried it first.","Halden Station, in the northwest, up on the heights. They had nine of them walking in step. Then the doctor slept one hour too long. The protocols are in the laboratory."]],
    letter:["Halden Outpost",0,1,1,"Guard's diary","They walked past my window again, nine in a row, left, right, left. The doctor walks in front and doesn't turn around. I asked her if she is never afraid. She said: only of falling asleep."] },
};
const LETTER="letter:";
for (const [key,t] of Object.entries(TRAILS)) {
  const [house,level,i,j,name,about]=t.letter;
  FINDS[key]={name:t.name,model:t.model,about:t.about,where:t.place,...spotIn(...t.where)};
  FINDS[LETTER+key]={name,model:"letter",about,where:house,...spotIn(house,level,i,j)};
}
const letters=()=>["log12","memo12","notes","tape",CALLOW_ORDER,...Object.keys(TRAILS).map(key=>LETTER+key)].filter(found);
const isLetter=key=>key.startsWith(LETTER);

// ---------- Who calls ----------

// The strong radio picks them up, one or two at a time, so there is always somewhere to go and never a pile of it.
const OPEN_TRAILS=2;
const trailOpen=key=>!found(key) && (heard("trail:"+key) || found(LETTER+key));
function trailCalls(key) {
  if (!game.radio.amp || game.day<=hordeEvery() || found(key)) return false;
  if (key==="halden" && !knows("Teams")) return false;
  return Object.keys(TRAILS).filter(k=>heard("trail:"+k) && !found(k)).length<OPEN_TRAILS;
}
for (const [key,t] of Object.entries(TRAILS)) SIGNALS.push({id:"trail:"+key,from:t.radio[0],text:t.radio[1],when:()=>trailCalls(key)});
// For the map and the radio: a rough area, and what is there.
const trailLeads=()=>Object.keys(TRAILS).filter(trailOpen).map(key=>({id:"trail:"+key,name:TRAILS[key].place.replace(/^the /,"").replace(/^./,c=>c.toUpperCase()),x:flatX(FINDS[key].x)+9*Math.sin(key.length*7),z:FINDS[key].z+9*Math.cos(key.length*5),size:34,what:TRAILS[key].name}));
