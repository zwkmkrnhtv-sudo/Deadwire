// The speed display (F). It counts every picture the browser really shows, by the browser's own clock, so a slow
// moment counts for as long as it lasted. The game's own time leaves long gaps out and must not be used for this.

const meter={at:0, gaps:[], work:0, worst:0, since:0, fps:0, calls:0, triangles:0, slow:0};
// At the start of each picture, with the browser's time in milliseconds.
function meterFrame(now) {
  const gap=now-meter.at;
  meter.at=now;
  const away=meter.away || gap>60000;                                       // another tab, another app, or the lid was closed
  meter.away=false;
  if (gap<=0 || away || document.hidden) { meterReset(); return; }          // a freeze with the page in front counts, however long

  meter.gaps.push(gap);
  meter.since+=gap;
}
if (typeof document!=="undefined") document.addEventListener?.("visibilitychange",()=>{ meter.away=true; });
function meterReset() { meter.gaps.length=0; meter.since=meter.work=0; }
// Everything that was drawn for one picture, shadows and every pass included.
function meterDraws() {
  const r=renderer?.info?.render;
  if (!r) return;
  meter.calls=drawCount=r.calls; meter.triangles=triangleCount=r.triangles;
}
// At the end of each picture. Once a second it gives the numbers: how many pictures, how long the usual one and the
// slowest ones took, and how much of that was the game itself. Returns true when a second is full.
function meterEnd(started) {
  meter.work+=performance.now()-started;
  if (meter.since<1000) return false;
  const list=meter.gaps.slice().sort((a,b)=>a-b), n=list.length, at=share=>list[Math.min(n-1,Math.floor(n*share))];
  meter.fps=n/meter.since*1000; meter.usual=at(.5); meter.worst=at(.95); meter.each=meter.work/n;
  meterReset();
  return true;
}
function meterText() {
  const memory=performance.memory?.usedJSHeapSize, info=renderer?.info?.memory;
  return `${Math.round(meter.fps)} fps · ${meter.usual.toFixed(0)} ms, slow ${meter.worst.toFixed(0)} ms · game ${meter.each.toFixed(1)} ms\n${meter.calls} draws · ${Math.round(meter.triangles/1000)}k triangles`+
    (info?` · ${info.geometries} shapes, ${info.textures} pictures`:"")+(memory?` · ${Math.round(memory/1048576)} MB`:"");
}
