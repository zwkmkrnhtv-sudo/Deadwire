// The list at the right edge that shows what you just picked up, found or made, with its picture and how many you have now.

const GAIN_LASTS=3.6, GAINS_SHOWN=6;
let gains=[];
function gained(goods,word="") {
  for (const [key,n] of Object.entries(goods||{})) {
    if (!n || !(ITEMS[key]||SETTINGS.pieces[key])) continue;
    let line=gains.find(g=>g.key===key && g.word===word && g.left>.4);
    if (line) line.n+=n;
    else {
      line={key,n,word,node:document.createElement("div")};
      line.node.className="gain r"+(ITEMS[key]?.rare||0);
      line.node.innerHTML=itemIcon(key)+"<span><b></b> <small></small></span>";
      el("gains").append(line.node);
      gains.push(line);
    }
    line.left=GAIN_LASTS+gains.length*.15;
    const have=carried(key);
    line.node.querySelector("b").textContent=(word?word+" ":"+")+line.n+" "+itemName(key);
    line.node.querySelector("small").textContent=have>line.n?have+" in all":"";
  }
  while (gains.length>GAINS_SHOWN) gains.shift().node.remove();
}
function fadeGains(dt) {
  if (!gains.length) return;
  for (const line of gains) { line.left-=dt; line.node.classList.toggle("gone",line.left<.4); }
  gains=gains.filter(line=>line.left>0 || line.node.remove());
}

// ---------- The morning after a horde: what came of it ----------

let tally=null, reportLeft=0;
function countHorde(type) {
  if (type==="night") tally=hordeDay()?{down:0,broken:0,knocked:0,hp:baseHp()}:null;
  if (!tally) return;
  if (type==="pop") tally.down++;
  if (type==="break") tally.broken++;
  if (type==="down") tally.knocked++;
}
// Says so and returns true when a horde just ended.
function hordeReport() {
  if (game.day<2 || !hordeDay(game.day-1)) return false;
  const t=tally, many=(n,one,more)=>n+" "+(n===1?one:more);
  tally=null;
  const lines=t?[many(t.down,"zombie","zombies")+" down",t.broken?many(t.broken,"piece","pieces")+" broken":"Nothing broken",...(t.knocked?["Knocked out "+many(t.knocked,"time","times")]:[])]:[];
  const hurt=t && Math.round((t.hp-baseHp())*100);
  el("report").innerHTML=`<b>You held the line</b><p>${lines.join(" · ")||"The horde is gone"}</p>${hurt>0?`<p>Your home lost ${hurt}% of its strength</p>`:""}<p class="fine">Day ${game.day} · Repair and rest. ${hordeEvery()===1?"The next one comes tonight":hordeEvery()+" days until the next one"}</p>`;
  el("report").hidden=false; el("report").classList.remove("gone");
  reportLeft=9;
  return true;
}
function fadeReport(dt) {
  if (reportLeft<=0) return;
  reportLeft-=dt;
  el("report").classList.toggle("gone",reportLeft<.6);
  if (reportLeft<=0) el("report").hidden=true;
}
