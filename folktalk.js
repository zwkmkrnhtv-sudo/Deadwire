// What people say. One line at a time, short enough to read while you walk.

const HEARD_ALL={};                      // kind -> lines. A group or a role can have its own, under "kind:group" or "kind:role".
const lines=(kind,...all)=>{ HEARD_ALL[kind]=all; };
// ---------- Friends ----------
lines("first","You're breathing. That's a good start.","A new face. Come in, keep your hands where I can see them.","You walked here? Alone?","Sit down if you like. Nobody bites. Not in here.");
lines("first:landing","You smell of pine. You're from across the woods, aren't you?","The river keeps most of them off. Most of them.");
lines("first:yard","Anything you've got that's broken, we'll look at it.","Mind the cables. And the dog. We don't have a dog, but mind it anyway.");
lines("first:fold","You look thin. Everybody looks thin. Come and sit.","Walk between the beds, not on them.");
lines("hello","Back again. Good.","Still in one piece, I see.","There you are. We were wondering.","How's the cabin? Roof still on?","You again. That's twice I'm glad today.");
lines("guard","That's close enough. All right. You can come in.","Weapon stays down in there.","Hold on. Let me see your eyes. Fine. Go on.");
lines("guardKnown","It's you. Go on in.","Quiet so far. Keep it that way.","Nothing on the road since noon.");
lines("beasts","Keep those things outside the fence. Please.","They're... with you? They listen to you?","I've seen a lot this year. I hadn't seen that.","One step closer with those and I shoot. Sorry. I mean it.");
lines("shy","We don't want trouble. We don't want company either.","You can rest here. Don't tell anyone where it is.","Whatever it is, we haven't got it.");
lines("fear","They're coming!","Behind me! Behind me!","Not again. Not here.","Run!");
lines("fight","Left side! I've got it!","Stay behind the fence!","Hold the line!","Don't let them touch the fence!");
lines("raid","Crows! On your feet!","They're here for the stores!","Get down! They have bows!");
lines("up","I'm up. I'm all right. Give me a moment.","Help me up. Thanks.","That was too close.");
lines("saved","You came. I had stopped counting on anybody.","I thought that was it. I really did. Here, take this. Please.","Nobody stops any more. You stopped.","We owe you one. We don't forget that sort of thing.");
lines("needhelp","Over here! Help!","There are too many of them!","Somebody! Anybody!");
lines("walk","Long way still. Long way behind us, too.","Saw smoke from your side. Was that you?","Keep off the big road after dark.","We're going home. It's a good word, isn't it?");
// ---------- Raiders ----------
lines("stop","Stop right there. This road costs something.","That's far enough. Let's see what you're carrying.","Easy. Nobody gets hurt if you pay.","You're on our road, friend. That'll be a toll.");
lines("poor","Turn out your pockets. Nothing? Go on, then. You look worse off than us.","You've got nothing. Get moving before I feel sorry for you.");
lines("paid","Smart. Nobody will touch you until tomorrow night.","Pleasure. Walk on.","See? That wasn't hard.");
lines("letgo","Yeah, walk away!","We'll see you again!","Let them run. They'll be back this way.");
lines("attack","Wrong answer!","Then we'll take all of it!","Get them!","You had your chance!");
lines("scared","They listen to... Back! Everybody back!","Those things are on a leash? I'm not paid for this. Run!");
lines("trap","Surprise. Nobody is hurt. Yet.","You should have kept walking.","You came to help. That's sweet. Empty your pack.");
lines("bait","Please, my leg. I can't get up!","Help me! They left me here!");
lines("cover","Behind something! Move!","Head down!","Keep low. Keep low.");
lines("flank","Around the back!","Keep them busy!","Get behind them!");
lines("loads","Loading!","I'm out! Cover me!","Give me a second!");
lines("bossdown","They got the boss!","Who's in charge now?","Forget the toll! Let's go!");
lines("yield","Stop! Take it. Take all of it.","I give up. Please. Here, it's all yours.","Enough! I never wanted this.");
lines("runs","Not worth it! Not worth it!","I'm done! I'm done!","Fall back!");
// ---------- When you talk ----------
lines("talk","What do you need?","I've got a minute.","Talk to me. It's a long day.");
lines("talk:trader","Look around. Everything has a price, and none of it is money.");
lines("talk:guard","Make it short. I'm supposed to be looking that way.");
lines("talk:medic","Show me where it hurts. If it's a bite, tell me now.");
lines("talk:elder","My legs are done, but my ears still work. Ask.");
lines("talk:cook","Don't ask what's in it. Ask if there's enough. There's enough.");
lines("thanks","You didn't have to do that. Thank you.","That's tonight sorted. Thank you.","I won't forget it.");
lines("full","Keep it. You've done enough for today.","We're fine today. Eat it yourself.");
lines("healed","There. Keep it clean. Try not to come back tomorrow.","Done. You heal fast. You must be stubborn.");
lines("nothing","That's all I know today. Ask me again tomorrow.","I've told you what I know. Come back another day.");
lines("toll","So? I haven't got all day.","You know how this works. Pay and walk.");
lines("deal","Done. Good trade.","Pleasure. Count it if you like.","Fair is fair.","I'll pretend that didn't hurt.","Come back in a few days. There'll be more.");
// What they have to say about themselves and the world. One after the other.
lines("story:landing","The bridge held eleven carts a day, before. Now it holds us.","The smith from Thornby wanted to go back over the river for his father's book. I said no. He hasn't spoken to me since.","They don't swim. They just walk in, and then they're gone. I still don't drink from it.","Three nights it takes them to gather. You can hear it on the second. It sounds like a train that never arrives.");
lines("story:yard","The van made it from the coast to this field. Then the last drop of fuel was gone, so this field is home.","Foundry Road was the best way north. Now the Tollhouse sits on it. We send nobody that way.","Everybody throws away the small things. Screws, switches, springs. The small things are what's missing at the end.","Somebody is sending from up on the heights. Numbers, mostly. Then one day it answered me by name.");
lines("story:fold","First spring we ate the seed potatoes. Second spring we didn't. That's the whole secret.","Dr. Amari walked here from Kesterfield with one bag. She has never told us who was in the other bed.","The wheat down in Barrow is still standing. Nobody dares to go in. You can't see what's standing in there with it.","On horde nights we put out every light and lie flat between the beds. They walk right past cabbages.");
lines("story:quiet","We left before the sirens. People called us mad. Then there were no people.","No walls, no lights, no noise. Walls only tell them there's something inside.","I had a brother at Halden. He said they'd found a way to make them obey. He said it as if it were good news.");
// What a rumor sounds like. NAME, WAY and FAR are filled in.
lines("rumor:town","There's a town WAY of here, NAME. FAR on foot. Plenty left in it, and plenty of them, too.","NAME. WAY from here, FAR. We got out with two bags and left the rest.");
lines("rumor:house","A house, WAY, about FAR. NAME, they called it. Smoke used to come from it. Not any more.","Try NAME. WAY, FAR. Nobody I know has been inside.");
lines("rumor:spot","Somebody camped WAY of here, FAR. We call it NAME. They left in a hurry.","There's an old camp, NAME. WAY, FAR. I saw a crate there and didn't stop.");
lines("rumor:camp","There are others. NAME, WAY, FAR. Tell them we're still here.","You're not the only ones we trade with. NAME is WAY of here, FAR.");
lines("rumor:raider","Stay away from NAME. It's WAY, FAR. They take a toll, and then they take the rest.","The ones who robbed us sit at NAME, WAY, FAR. If you go, don't go alone.");

const FAR_WORDS=far=>far<140?"two minutes":far<280?"five minutes":far<480?"ten minutes":"a long walk";
const WAY_WORDS=(dx,dz)=>["north","northeast","east","southeast","south","southwest","west","northwest"][Math.round(Math.atan2(dx,-dz)/(Math.PI/4)+8)%8];
// Picks a line that fits who they are. The same one never comes twice in a row.
const lastLine=new Map();
function lineFor(p,kind) {
  const own=[HEARD_ALL[kind+":"+p.group],HEARD_ALL[kind+":"+p.role]].filter(Boolean), all=own.length && (kind!=="first" || p.look%3)?own.flat():HEARD_ALL[kind]||[];
  if (!all.length) return "";
  let i=Math.floor(Math.abs(Math.sin(p.look+(game?.played||0)*.37))*9973)%all.length;
  if (all.length>1 && lastLine.get(kind)===all[i]) i=(i+1)%all.length;
  lastLine.set(kind,all[i]);
  return all[i];
}
const rumorText=(p,r)=>lineFor({...p,group:"",role:""},"rumor:"+r.risk).replace("NAME",r.name).replace("WAY",WAY_WORDS(r.x-p.x,r.z-p.z)).replace("FAR",FAR_WORDS(Math.hypot(r.x-p.x,r.z-p.z))).replace(/^./,c=>c.toUpperCase());
lines("where","THING? There is a WORD WAY, FAR. Nobody has been through it yet, as far as I know.","Try the WORD WAY. NAME, they called it. FAR.","I saw THING in a WORD once. WAY, FAR. I didn't stay to count.","THING, you say. Then you want NAME. WAY, FAR.");
const whereText=(p,r)=>lineFor({...p,group:"",role:""},"where").replace("THING",ITEMS[r.key].name.toLowerCase()).replace("WORD",r.word).replace("NAME",r.name).replace("WAY",WAY_WORDS(r.x-p.x,r.z-p.z)).replace("FAR",FAR_WORDS(Math.hypot(r.x-p.x,r.z-p.z))).replace(/(^|[.?] )(.)/g,(a,b,c)=>b+c.toUpperCase());
// They tell you one thing after the other, a new one each time you ask.
const toldTo=new Map();
function storyOf(p) { const all=HEARD_ALL["story:"+p.group]; if (!all) return ""; const n=toldTo.get(p.id)??p.look; toldTo.set(p.id,n+1); return all[n%all.length]; }
