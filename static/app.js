"use strict";
const $ = id => document.getElementById(id);
const node = (tag, cls, txt) => {const el=document.createElement(tag); if(cls)el.className=cls;if(txt!==undefined)el.textContent=String(txt);return el;};
let cfg, latest, busy=false;
function button(label, fn){ const b=node("button","secondary",label); b.type="button"; b.addEventListener("click",fn);return b;}
function download(text,name){const url=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));const a=node("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function showError(msg){$("error").textContent=msg;$("error").hidden=!msg;}
function setModeHint(){const ai=$("mode").value==="ai";$("modeHint").textContent=ai?(cfg.ai_available?"Sends your input and extracted analysis to Gemini. Remove secrets and private data before continuing.":"Gemini needs a server-side API key in .env. Use Local mode until configured."):"Runs on your computer. No API calls or uploads to an external service.";}
function build(){
 document.title=cfg.name+" | Workbench";$("brand").textContent=cfg.name;$("logo").textContent=cfg.mark;
 $("category").textContent=cfg.category;$("headline").textContent=cfg.headline;$("description").textContent=cfg.description;
 $("inputTitle").textContent=cfg.input_title;$("footerModel").textContent=cfg.ai_available?"Gemini configured: "+cfg.model:"Offline mode available";
 $("status").textContent=cfg.ai_available?"Local + Gemini":"Local mode";
 $("run").firstChild.textContent=cfg.action+" ";
 for(const feature of cfg.features)$("features").append(node("span","chip",feature));
 for(const f of cfg.fields){
   const wrap=node("div","field"), label=node("label",null,f.label); label.htmlFor="field-"+f.id;
   if(!f.required)label.append(node("span","optional"," (optional)"));
   let el;
   if(f.type==="textarea"){el=node("textarea",f.code?"code":"");el.rows=f.rows||5;el.maxLength=60000;el.spellcheck=!f.code;}
   else if(f.type==="select"){el=node("select");for(const opt of f.options){const o=node("option",null,opt);o.value=opt;el.append(o);}}
   else{el=node("input");el.type=f.type==="file"?"file":"text";if(f.type==="file")el.accept=f.accept;else el.maxLength=60000;}
   el.id=label.htmlFor;el.required=!!f.required; if(f.placeholder)el.placeholder=f.placeholder;
   if(f.default!==undefined&&f.type!=="file")el.value=f.default;wrap.append(label,el);if(f.hint)wrap.append(node("p","hint",f.hint));$("fields").append(wrap);
 }
 setModeHint();
}
function loadExample(){for(const f of cfg.fields){const e=$("field-"+f.id);if(f.type==="file")e.value="";else if(f.example!==undefined)e.value=f.example;}showError("");}
function empty(){const wrap=node("div","empty");wrap.append(node("span","empty-icon","↳"),node("h3",null,"Ready when you are"),node("p",null,"Enter your details or load a sample, then run the analysis to see results here."));$("result").replaceChildren(wrap);$("report").hidden=true;latest=null;}
function section(el,title){const s=node("section","result-section");s.append(node("h3",null,title));el.append(s);return s;}
function render(result){
 latest=result;const root=$("result");root.replaceChildren(node("span","badge",result.mode==="ai"?"LOCAL + GEMINI":"LOCAL ANALYSIS"),node("div","result-summary",result.summary));
 if(result.metrics.length){const metrics=node("div","metrics");for(const m of result.metrics){const item=node("div","metric");item.append(node("small",null,m.label),node("strong",null,m.value));metrics.append(item);}root.append(metrics);}
 if(result.chart&&result.chart.items.length){const s=section(root,result.chart.title);const max=Math.max(...result.chart.items.map(i=>Math.abs(i.value)),1);for(const item of result.chart.items){const row=node("div","barrow");const track=node("div","track");const fill=node("div","fill");fill.style.width=(Math.abs(item.value)/max*100)+"%";track.append(fill);row.append(node("span",null,item.label),track,node("span",null,Number(item.value.toFixed(2)).toLocaleString()));s.append(row);}if(result.chart.items.some(i=>i.value<0))s.append(node("p","hint","Bar length shows absolute magnitude; labels retain the sign."));}
 if(result.table&&result.table.rows.length){const s=section(root,result.table.title);const wrap=node("div","table-wrap"),table=node("table"),head=node("thead"),tr=node("tr");for(const h of result.table.headers)tr.append(node("th",null,h));head.append(tr);const tb=node("tbody");for(const r of result.table.rows){const rr=node("tr");for(const v of r)rr.append(node("td",null,v));tb.append(rr);}table.append(head,tb);wrap.append(table);s.append(wrap);}
 for(const item of result.sections){const s=section(root,item.title);s.append(node("p","prose",item.body));}
 if(result.artifacts.length){const s=section(root,"Generated files");for(const a of result.artifacts){const box=node("div","artifact"),top=node("div","artifact-top");const copy=button("Copy",async()=>{try{await navigator.clipboard.writeText(a.content);copy.textContent="Copied";setTimeout(()=>copy.textContent="Copy",1500);}catch{showError("Clipboard unavailable. Use Download instead.");}});top.append(node("strong",null,a.filename),copy,button("Download",()=>download(a.content,a.filename)));box.append(top,node("pre",null,a.content));s.append(box);}}
 $("report").hidden=false;
}
function report(){if(!latest)return;const r=latest;let text=cfg.name+" • "+r.mode+"\n\n"+r.summary+"\n\n";text+=r.metrics.map(m=>m.label+": "+m.value).join("\n");if(r.chart)text+="\n\n"+r.chart.title+"\n"+r.chart.items.map(i=>i.label+": "+i.value).join("\n");if(r.table)text+="\n\n"+r.table.title+"\n"+[r.table.headers,...r.table.rows].map(row=>row.join(" | ")).join("\n");for(const s of r.sections)text+="\n\n"+s.title+"\n"+s.body;for(const a of r.artifacts)text+="\n\n--- "+a.filename+" ---\n"+a.content;download(text,cfg.name+"-report.txt");}
$("theme").addEventListener("click",()=>{const root=document.documentElement;const theme=root.dataset.theme==="dark"?"light":"dark";root.dataset.theme=theme;$("theme").textContent=theme==="dark"?"☀":"☾";try{localStorage.setItem("agent-theme",theme);}catch{}});
try{if(localStorage.getItem("agent-theme")==="light"){document.documentElement.dataset.theme="light";$("theme").textContent="☾";}}catch{}
$("mode").addEventListener("change",setModeHint);$("example").addEventListener("click",loadExample);$("report").addEventListener("click",report);
$("reset").addEventListener("click",()=>{$("form").reset();showError("");setModeHint();empty();});
$("form").addEventListener("submit",async e=>{
 e.preventDefault();if(!cfg||busy)return;showError("");
 if($("mode").value==="ai"&&!cfg.ai_available){showError("Configure GEMINI_API_KEY in .env and restart first.");return;}
 if($("mode").value==="ai"&&!window.confirm("Send input and any extracted document text or data analysis to Google Gemini? Do not send confidential information."))return;
 const fd=new FormData(),fields={};for(const f of cfg.fields){const el=$("field-"+f.id);if(f.type==="file"){if(el.files[0])fd.append("file",el.files[0]);}else fields[f.id]=el.value;}
 fd.append("fields",JSON.stringify(fields));fd.append("mode",$("mode").value);busy=true;$("run").disabled=true;$("example").disabled=true;$("reset").disabled=true;$("run").firstChild.textContent="Working… ";$("report").hidden=true;latest=null;$("result").replaceChildren(node("div","empty","Analyzing your input…"));
 try{const response=await fetch("/api/analyze",{method:"POST",body:fd});const data=await response.json();if(!response.ok)throw new Error(typeof data.detail==="string"?data.detail:"Check your input and try again.");render(data);}catch(err){empty();showError(err.message||"Request failed.");}
 finally{busy=false;$("run").disabled=false;$("example").disabled=false;$("reset").disabled=false;$("run").firstChild.textContent=cfg.action+" ";}
});
$("run").disabled=true;$("example").disabled=true;$("reset").disabled=true;
fetch("/api/config").then(r=>{if(!r.ok)throw new Error("Unable to load project.");return r.json();}).then(data=>{cfg=data;build();$("run").disabled=false;$("example").disabled=false;$("reset").disabled=false;}).catch(e=>showError(e.message));
