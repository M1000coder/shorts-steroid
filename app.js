"use strict";
const $=id=>document.getElementById(id);let plan=null,caps=[],qcRes=null;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function download(name,text,type){const a=document.createElement("a");
 a.href=URL.createObjectURL(new Blob([text],{type:type||"text/plain"}));a.download=name;a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),2000);$("exportMsg").textContent="Downloaded "+name;}
function genHooks(){const hooks=ShortsCore.generateHooks($("topic").value,$("audience").value,$("pain").value);
 $("hooks").innerHTML=hooks.map((h,i)=>'<li><button data-hook="'+i+'">'+h.score+"/100</button> "+esc(h.hook)+"</li>").join("");
 document.querySelectorAll("[data-hook]").forEach(b=>b.onclick=()=>{$("hook").value=hooks[+b.dataset.hook].hook;build();});
 if(!$("hook").value)$("hook").value=hooks[0].hook;}
function build(){if(!$("hook").value.trim())genHooks();
 plan=ShortsCore.buildPlan({topic:$("topic").value,hook:$("hook").value,points:$("points").value,
  cta:$("cta").value,duration:+$("duration").value,wpm:+$("wpm").value});
 caps=ShortsCore.captions(plan.script,{wpm:+$("wpm").value});
 const checks={safeZones:$("chk-safeZones").checked,proofFirst:$("chk-proofFirst").checked,
  audioClean:$("chk-audioClean").checked,noWatermark:$("chk-noWatermark").checked};
 qcRes=ShortsCore.qc(plan,caps,checks);
 $("stHook").textContent=qcRes.hookScore;$("stWords").textContent=plan.totalWords+" / "+plan.wordBudget;
 $("stTime").textContent=plan.estimatedSec+"s / "+plan.duration+"s";$("stQc").textContent=qcRes.score+"/100";
 $("verdict").textContent=qcRes.verdict+" — "+(qcRes.score>=85?"post it after a muted watch-through.":
  qcRes.score>=65?"apply the fixes below, rebuild, then post.":"rework the hook/script before filming.");
 $("fixes").innerHTML=(qcRes.fixes.length?qcRes.fixes:["No blocking fix. Watch once muted, once with sound, then post."])
  .map(f=>"<li>"+esc(f)+"</li>").join("");
 $("scriptOut").textContent=plan.script;
 $("shots").innerHTML=plan.shots.map(s=>"<tr><td>"+s.n+"</td><td>"+s.startSec+"–"+s.endSec+"s</td><td>"+
  esc(s.text)+"</td><td>"+esc(s.visual)+"</td><td>"+esc(s.sfx)+"</td></tr>").join("");
 $("caps").innerHTML=caps.map(c=>"<li>["+c.startSec+"s–"+c.endSec+"s] "+esc(c.text)+"</li>").join("");
 try{localStorage.setItem("shorts-steroid",JSON.stringify({topic:$("topic").value,hook:$("hook").value,points:$("points").value,cta:$("cta").value}));}catch(e){}
 return plan;}
$("hooksBtn").onclick=()=>{genHooks();build();};
$("buildBtn").onclick=build;
["topic","audience","pain","hook","points","cta","duration","wpm",
 "chk-safeZones","chk-proofFirst","chk-audioClean","chk-noWatermark"]
 .forEach(id=>$(id).addEventListener("input",build));
try{const s=JSON.parse(localStorage.getItem("shorts-steroid")||"null");
 if(s){$("topic").value=s.topic||$("topic").value;$("hook").value=s.hook||"";$("points").value=s.points||$("points").value;$("cta").value=s.cta||$("cta").value;}}catch(e){}
document.querySelectorAll("[data-export]").forEach(b=>b.onclick=()=>{build();const k=b.dataset.export;
 if(k==="md")download("short-plan.md",ShortsCore.toMarkdown(plan,caps,qcRes),"text/markdown");
 if(k==="srt")download("short-captions.srt",ShortsCore.toSRT(caps));
 if(k==="vtt")download("short-captions.vtt",ShortsCore.toVTT(caps));
 if(k==="json")download("short-plan.json",JSON.stringify({plan,captions:caps,qc:qcRes},null,2),"application/json");});
$("copyBtn").onclick=async()=>{build();
 try{await navigator.clipboard.writeText(ShortsCore.toMarkdown(plan,caps,qcRes));$("exportMsg").textContent="Plan copied.";}
 catch(e){$("exportMsg").textContent="Copy blocked by browser — use Markdown export instead.";}};
genHooks();build();
