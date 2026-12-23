/* Shorts Steroid core — pure, dependency-free, offline. MIT. */
(function (root) {
  "use strict";
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const wordsOf=t=>String(t||"").trim().match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu)||[];
  const CURIOSITY=["stop","never","secret","mistake","wrong","nobody","why","how","before","after","free","exact","truth","avoid","arrête","jamais","secret","erreur","pourquoi","comment","avant","évite"];
  function scoreHook(hook){
    const w=wordsOf(hook),low=String(hook||"").toLowerCase(),reasons=[];let score=40;
    if(w.length>=3&&w.length<=12){score+=20;reasons.push("Readable in one glance (3–12 words).");}
    else reasons.push(w.length<3?"Too vague — add a specific promise.":"Too long for frame 1 — cut to ≤12 words.");
    if(/\d/.test(hook)){score+=12;reasons.push("Concrete number adds specificity.");}
    if(/\?/.test(hook)){score+=8;reasons.push("Question opens a loop.");}
    if(CURIOSITY.some(c=>low.includes(c))){score+=14;reasons.push("Curiosity / tension word present.");}
    else reasons.push("Add tension: a mistake, secret, contrast or deadline.");
    if(/\b(you|your|tu|ton|ta|tes|vous)\b/i.test(hook)){score+=6;reasons.push("Speaks directly to the viewer.");}
    if(/^(hey|hi|hello|welcome|bonjour|salut)\b/i.test(hook.trim())){score-=18;reasons.push("Greeting first wastes frame 1 — start with the hook.");}
    if(w.length&&!/[\d?]/.test(hook)&&!CURIOSITY.some(c=>low.includes(c)))score-=8;
    return {score:Math.round(clamp(score,0,100)),words:w.length,reasons};
  }
  function generateHooks(topic,audience,pain){
    topic=(topic||"this").trim();audience=(audience||"beginners").trim();pain=(pain||"wasting time").trim();
    const t=[`Stop doing ${topic} the hard way`,`3 ${topic} mistakes ${audience} make`,`Nobody tells ${audience} this about ${topic}`,
    `Why your ${topic} is not working`,`Do this before you try ${topic} again`,`I tested ${topic} for 7 days — here is the truth`,
    `${topic}: the free way nobody shows you`,`Avoid this ${topic} trap (it costs you hours)`,
    `How ${audience} can fix ${pain} fast`,`Your ${topic} is wrong — here is the fix`,
    `5 seconds that change your ${topic}`,`Never start ${topic} without this check`];
    return t.map(h=>({hook:h,...scoreHook(h)})).sort((a,b)=>b.score-a.score);
  }
  function buildPlan(opts){
    opts=opts||{};const duration=clamp(+opts.duration||30,10,180),wpm=clamp(+opts.wpm||160,90,240);
    const hook=(opts.hook||generateHooks(opts.topic)[0].hook).trim();
    const points=(Array.isArray(opts.points)?opts.points:String(opts.points||"").split(/\n+/)).map(s=>s.trim()).filter(Boolean);
    const cta=(opts.cta||"Follow for part 2 — and save this for later.").trim();
    const hookSec=clamp(wordsOf(hook).length/wpm*60,1.5,4),ctaSec=clamp(wordsOf(cta).length/wpm*60,2,5);
    const bodySec=Math.max(2,duration-hookSec-ctaSec),per=points.length?bodySec/points.length:bodySec;
    let t=0;const shots=[];
    const add=(kind,text,sec,visual,sfx)=>{shots.push({n:shots.length+1,kind,startSec:+t.toFixed(1),endSec:+(t+sec).toFixed(1),
      text,words:wordsOf(text).length,wordBudget:Math.round(sec/60*wpm),visual,sfx});t+=sec;};
    add("hook",hook,hookSec,"Big hook text on frame 1 + face/product proof, no logo intro","soft pop on landing word");
    if(points.length)points.forEach((p,i)=>add("point",p,per,"One idea per shot; show, do not just tell (step "+(i+1)+")","whoosh on cut, click on proof"));
    else add("point","Show the result, then the exact steps.",bodySec,"Result first, then steps on screen","whoosh on cut");
    add("cta",cta,ctaSec,"End card: one action only, readable 1s after speech ends","gentle ding, no loud sting");
    const script=shots.map(s=>s.text).join(" ");
    return {topic:opts.topic||"",duration,wpm,hook,cta,shots,script,
      totalWords:wordsOf(script).length,wordBudget:Math.round(duration/60*wpm),
      estimatedSec:+(wordsOf(script).length/wpm*60).toFixed(1)};
  }
  function captions(text,opts){
    opts=opts||{};const wpm=clamp(+opts.wpm||160,90,240),maxWords=opts.maxWords||6,maxChars=opts.maxChars||42;
    const words=String(text||"").trim().split(/\s+/).filter(Boolean),chunks=[];let buf=[];
    for(const w of words){if(buf.length&&(buf.length>=maxWords||(buf.join(" ")+" "+w).length>maxChars)){chunks.push(buf.join(" "));buf=[];}buf.push(w);}
    if(buf.length)chunks.push(buf.join(" "));
    let t=0;return chunks.map((c,i)=>{const d=Math.max(0.7,wordsOf(c).length/wpm*60);
      const row={n:i+1,startSec:+t.toFixed(2),endSec:+(t+d).toFixed(2),text:c,chars:c.length,cps:+(c.length/d).toFixed(1)};t+=d;return row;});
  }
  const stamp=(s,vtt)=>{const h=String(Math.floor(s/3600)).padStart(2,"0"),m=String(Math.floor(s%3600/60)).padStart(2,"0"),
    sec=(s%60).toFixed(3).padStart(6,"0");return h+":"+m+":"+sec.replace(".",vtt?".":",");};
  const toSRT=c=>c.map(x=>x.n+"\n"+stamp(x.startSec)+" --> "+stamp(x.endSec)+"\n"+x.text+"\n").join("\n");
  const toVTT=c=>"WEBVTT\n\n"+c.map(x=>stamp(x.startSec,true)+" --> "+stamp(x.endSec,true)+"\n"+x.text+"\n").join("\n");
  function qc(plan,caps,checks){
    checks=checks||{};const hook=scoreHook(plan.hook),fixes=[];let score=0;
    score+=hook.score*0.3; if(hook.score<70)fixes.push("Hook under 70: shorten, add a number/tension word.");
    const durFit=plan.estimatedSec<=plan.duration*1.1&&plan.estimatedSec>=plan.duration*0.6;
    score+=durFit?25:10; if(!durFit)fixes.push("Script is "+plan.estimatedSec+"s for a "+plan.duration+"s target (budget ~"+plan.wordBudget+" words).");
    const fast=caps.filter(c=>c.cps>20).length;
    score+=caps.length&&!fast?20:caps.length?12:0; if(fast)fixes.push(fast+" caption(s) over 20 chars/sec — fewer words per caption or slower delivery.");
    if(!caps.length)fixes.push("No captions — most viewers start muted.");
    const hasCta=!!plan.cta.trim();score+=hasCta?10:0;if(!hasCta)fixes.push("Add exactly one call to action.");
    const manual=["safeZones","proofFirst","audioClean","noWatermark"].filter(k=>checks[k]);
    score+=manual.length/4*15;
    ["safeZones: keep text out of top/bottom UI zones","proofFirst: result/proof visible in first 3s",
     "audioClean: voice clear, music ducked, no clipping","noWatermark: export clean, no third-party watermark"]
     .forEach((m,i)=>{if(!checks[["safeZones","proofFirst","audioClean","noWatermark"][i]])fixes.push("Check: "+m+".");});
    score=Math.round(clamp(score,0,100));
    return {score,verdict:score>=85?"READY":score>=65?"FIX THEN POST":"REWORK",hookScore:hook.score,fixes};
  }
  function toMarkdown(plan,caps,q){
    return "# Short plan — "+(plan.topic||"untitled")+"\n\n- Target: "+plan.duration+"s · ~"+plan.wordBudget+" words · estimated "+plan.estimatedSec+"s\n"+
    "- QC: "+q.score+"/100 ("+q.verdict+") · Hook: "+q.hookScore+"/100\n\n## Script\n\n"+plan.script+
    "\n\n## Storyboard\n\n| # | Time | Kind | Say | Show | SFX |\n|---|---|---|---|---|---|\n"+
    plan.shots.map(s=>"| "+s.n+" | "+s.startSec+"–"+s.endSec+"s | "+s.kind+" | "+s.text.replace(/\|/g,"/")+" | "+s.visual+" | "+s.sfx+" |").join("\n")+
    "\n\n## Captions\n\n"+caps.map(c=>"- ["+c.startSec+"s] "+c.text).join("\n")+
    (q.fixes.length?"\n\n## Fixes before posting\n\n"+q.fixes.map(f=>"- "+f).join("\n"):"")+"\n";
  }
  const api={wordsOf,scoreHook,generateHooks,buildPlan,captions,toSRT,toVTT,qc,toMarkdown};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;root.ShortsCore=api;
})(typeof window!=="undefined"?window:globalThis);
