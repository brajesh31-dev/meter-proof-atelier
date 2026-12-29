import {plates,fields,tasks,valid,receipt,progress,defaults} from "./model.mjs";
const $=id=>document.getElementById(id);
let applied={...defaults},history=[];
const preset=new URL(location.href).searchParams.get("study");
if(Object.hasOwn(plates,preset))applied={...applied,...plates[preset],plate:preset};
function read(){
  const s={plate:$("plate").value,mask:0,unknown:$("unknown").checked};
  fields.forEach(k=>s[k]=Number($("draft-"+k).value));
  tasks.forEach((_,i)=>{if($("task-"+i).checked)s.mask|=1<<i;});
  return s;
}
function update(){
  const s=read(),ok=valid(s)&&fields.every(k=>$("draft-"+k).value!=="");
  $("apply").disabled=!ok;
  $("draft-status").textContent=!ok?
    "Invalid: require min < max, min ≤ low ≤ high ≤ max, all values within bounds.":
    [...fields,"plate","mask","unknown"].every(k=>s[k]===applied[k])?"Applied settings":"Draft not yet applied";
}
function sync(){
  $("plate").value=applied.plate;
  fields.forEach(k=>$("draft-"+k).value=applied[k]);
  tasks.forEach((_,i)=>$("task-"+i).checked=Boolean(applied.mask&(1<<i)));
  $("unknown").checked=applied.unknown;
  update();
}
function render(){
  const r=receipt(applied),p=progress(applied.mask,applied.unknown);
  const m=$("native-meter");
  fields.forEach(k=>m[k]=applied[k]);
  m.textContent=applied.value+" in range "+applied.min+" to "+applied.max;
  $("value").textContent=applied.value+" / ["+applied.min+", "+applied.max+"]";
  $("region").textContent=r.region;
  $("category").textContent=r.category;
  $("fraction").textContent=(r.fraction*100).toFixed(1)+"%";
  const bar=$("native-progress");
  bar.max=p.max;
  if(applied.unknown)bar.removeAttribute("value");
  else bar.value=p.completed;
  bar.textContent=applied.unknown?"Indeterminate":p.completed+" of "+p.max;
  $("done").textContent=p.completed+" / "+p.max;
  $("position").textContent=applied.unknown?"Indeterminate":(p.position*100)+"%";
  $("undo").disabled=history.length===0;
  sync();
}
$("plate").addEventListener("change",()=>{
  const s=plates[$("plate").value];
  for(const k of fields)$("draft-"+k).value=s[k];
  update();
});
for(const k of fields)$("draft-"+k).addEventListener("input",update);
for(const [i] of tasks.entries())$("task-"+i).addEventListener("input",update);
$("unknown").addEventListener("input",update);
$("apply").addEventListener("click",()=>{
  const next=read();
  if(!valid(next))return;
  if([...fields,"plate","mask","unknown"].some(k=>next[k]!==applied[k])){
    history.push({...applied});applied=next;
  }
  render();
});
$("undo").addEventListener("click",()=>{if(history.length)applied=history.pop();render()});
$("reset").addEventListener("click",()=>{history=[];applied={...defaults};render()});
render();
