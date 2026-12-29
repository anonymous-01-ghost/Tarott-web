import { suits, ranks, meanings } from "./data.js";

const $ = id => document.getElementById(id);
const cards = suits.flatMap(s => ranks.map(([rank,num],i)=>({suit:s,rank,num,meaning:meanings[s.name][i],key:s.name+"-"+num})));
let mode="personal", chosen=[], pack=[], cutDone=false, laid=false;
const cardLabel = c => c.rank+" de "+c.suit.name;
function personCards(){return cards.filter(c=>[10,11,12].includes(c.num))}
function renderPersonChoices(){
 const figures=personCards();
 for(const [id,selectedId] of [["selfChoices","fullSelf"],["otherChoices","fullOther"]]){
  const host=$(id); host.innerHTML="";
  figures.forEach(c=>{
   const button=document.createElement("button"); button.type="button"; button.className="person-card-option"; button.dataset.cardKey=c.key;
   const img=document.createElement("img"); img.src=cardImage(c); img.alt=cardLabel(c);
   const label=document.createElement("span"); label.textContent=cardLabel(c);
   button.append(img,label);
   const active=$(selectedId).value===c.key; button.classList.toggle("selected",active); button.setAttribute("aria-pressed",String(active));
   button.addEventListener("click",()=>{
    $(selectedId).value=c.key;
    host.querySelectorAll(".person-card-option").forEach(x=>{const on=x.dataset.cardKey===c.key;x.classList.toggle("selected",on);x.setAttribute("aria-pressed",String(on));});
    updatePreview(selectedId); reset();
   });
   host.append(button);
  });
 }
}
function cardImage(c){
 const suit={Oros:"oros",Copas:"copas",Espadas:"espadas",Bastos:"bastos"}[c.suit.name];
 return "./assets/cards/"+suit+"_"+String(c.num).padStart(2,"0")+(c.suit.name==="Bastos"&&c.num===1?".svg":".webp");
}
function updatePreview(id){
 const c=cards.find(x=>x.key===$(id).value); if(!c)return;
 const prefix=id==="fullSelf"?"self":"other";
 const img=$(prefix+"PreviewImage"); img.src=cardImage(c); img.alt=cardLabel(c);
 $(prefix+"PreviewName").textContent=cardLabel(c);
}

function init(){
 $("fullSelf").innerHTML=personCards().map(c=>"<option value=\""+c.key+"\">"+cardLabel(c)+"</option>").join("");
 $("fullOther").innerHTML=personCards().map(c=>"<option value=\""+c.key+"\">"+cardLabel(c)+"</option>").join("");
 $("fullSelf").value="Copas-1"; $("fullOther").value="Copas-12";
 document.querySelectorAll("[data-full-mode]").forEach(b=>b.addEventListener("click",()=>{
   mode=b.dataset.fullMode;
   document.querySelectorAll("[data-full-mode]").forEach(x=>x.classList.toggle("active",x===b));
   $("otherPicker").classList.toggle("hidden",mode!=="relationship");
   $("fullTopic").value=mode==="relationship"?"relacion":"general";
   renderPersonChoices(); reset();
 }));
 $("fullTopic").value="general";
 updatePreview("fullSelf"); updatePreview("fullOther"); renderPersonChoices();
 $("fullShuffle").onclick=shufflePack;
 $("fullCut").onclick=cutPack;
 $("fullLay").onclick=layPack;
 $("fullReset").onclick=reset;

}
function reset(){pack=[];chosen=[];cutDone=false;laid=false;$("fullCut").disabled=true;$("fullLay").disabled=true;$("fullShuffle").disabled=false;$("fullSpread").innerHTML="";$("fullReading").innerHTML="";$("fullStatus").textContent="Elige las cartas que representan a las personas y baraja."}
function shufflePack(){
 const self=$("fullSelf").value, other=$("fullOther").value;
 if(mode==="relationship"&&self===other){$("fullStatus").textContent="Selecciona dos cartas diferentes para representar a cada persona.";return}
 chosen=[self];if(mode==="relationship")chosen.push(other);
 pack=[...cards];
 for(let i=pack.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[pack[i],pack[k]]=[pack[k],pack[i]];}
 // Keep selected significators in the shuffled pack; their positions are revealed after the cut.
 $("fullShuffle").disabled=true;$("fullCut").disabled=false;$("fullStatus").textContent="Mazo mezclado. Ahora realiza el corte.";
}
function cutPack(){
 if(!pack.length)return;
 const middle=Math.floor(pack.length/2);
 const first=pack.slice(0,middle), second=pack.slice(middle);
 // Recombine the two halves in reversed order to represent gathering the cut.
 pack=[...second,...first];cutDone=true;$("fullCut").disabled=true;$("fullLay").disabled=false;
 $("fullStatus").textContent="Corte realizado. Extiende ahora las 40 cartas sobre la mesa.";
}
function layPack(){
 if(!cutDone)return;
 laid=true;
 const columns=Math.max(5,Math.min(10,Math.floor(($("fullSpread").clientWidth||900)/92)));
 $("fullSpread").style.setProperty("--spread-cols",columns);
 $("fullSpread").innerHTML="";
 pack.forEach((c,i)=>{
  const el=document.createElement("article");el.className="full-card";
  if(chosen.includes(c.key))el.classList.add(c.key===chosen[0]?"sign-self":"sign-other");
  const img=document.createElement("img");img.src=cardImage(c);img.alt=cardLabel(c);
  const cap=document.createElement("span");cap.textContent=cardLabel(c);
  const mark=document.createElement("small");mark.textContent=c.key===chosen[0]?"Consultante":(chosen.includes(c.key)?"Otra persona":"");
  el.append(img,cap,mark);$("fullSpread").append(el);
 });
 $("fullLay").disabled=true;$("fullStatus").textContent="Las 40 cartas están extendidas. Consulta la interpretación por zonas.";
 readSpread();
}
function readSpread(){
 const idx=chosen.map(k=>pack.findIndex(c=>c.key===k));
 const nearby=i=>pack.slice(Math.max(0,i-2),Math.min(pack.length,i+3));
 const describe=(title,i)=>{
  const c=pack[i], around=nearby(i), names=around.filter(x=>x.key!==c.key).map(cardLabel).join(", ");
  return "<article><h3>"+title+" · "+cardLabel(c)+"</h3><p>"+c.meaning+"</p><p><b>Cartas cercanas:</b> "+(names||"No hay cartas a ambos lados en este extremo")+". La lectura tradicional considera estas cartas como matices del asunto principal; no son pruebas de pensamientos secretos ni de intenciones reales.</p></article>";
 };
 let html="";
 html+=describe("Carta del consultante",idx[0]);
 if(mode==="relationship"){
  html+=describe("Carta de la otra persona",idx[1]);
  const distance=Math.abs(idx[0]-idx[1]);
  html+="<article><h3>Vínculo entre ambas cartas</h3><p>"+(distance<=3?"Las cartas aparecen próximas en la mesa: simbólicamente, el vínculo ocupa un lugar central en la consulta y conviene leer en conjunto sus cartas vecinas.":distance>=12?"Las cartas aparecen separadas: la lectura puede representar ritmos, prioridades o circunstancias distintas entre ambas personas.":"La distancia es intermedia: hay elementos compartidos y otros que necesitan aclararse.")+"</p><p>Para preguntas sobre amor, terceras personas o intenciones, esta lectura ofrece temas para reflexionar y conversar; no puede confirmar infidelidad, sentimientos ni deseos de causar daño.</p></article>";
 }
 const suitsCount={};pack.forEach(c=>suitsCount[c.suit.name]=(suitsCount[c.suit.name]||0)+1);
 const dominant=Object.entries(suitsCount).sort((a,b)=>b[1]-a[1])[0][0];
 const topics={Oros:"dinero, trabajo, bienes y estabilidad",Copas:"amor, familia, vínculos y emociones",Espadas:"preocupaciones, desacuerdos, decisiones y límites",Bastos:"esfuerzo, proyectos, actividad y cambios"};
 const focus=$("fullTopic").value;
 const focusText={
 general:"La lectura general observa cómo se conectan los asuntos afectivos, materiales, laborales y personales.",
 relacion:"En el plano afectivo, las cartas invitan a observar reciprocidad, comunicación, confianza y límites. No permiten afirmar si la pareja piensa en otra persona ni conocer sus intenciones privadas.",
 dinero:"En dinero y trabajo, revisa oportunidades, estabilidad, compromisos y decisiones prácticas. Las cartas sirven como reflexión, no como garantía económica.",
 problemas:"Para los problemas, identifica qué situación necesita atención, qué apoyo está disponible y qué paso concreto podría ayudar a resolverla.",
 entorno:"En el entorno, las figuras y cartas próximas pueden representar distintos papeles sociales. No identifican enemigos ni prueban envidia o malas intenciones.",
 futuro:"Como tendencia futura, la lectura sugiere escenarios simbólicos condicionados por las decisiones y circunstancias actuales; no es un destino fijo."
 }[focus]||"";
 html+="<article><h3>Panorama general de las 40 cartas</h3><p>El palo más repetido es "+dominant+": "+topics[dominant]+". "+focusText+" Observa también las cartas que rodean a la carta del consultante para explorar apoyos, dificultades y posibles caminos de solución.</p></article>";
 html+="<p class='full-note'>Lectura simbólica inspirada en la cartomancia tradicional española. No predice hechos con certeza ni permite identificar enemigos, confirmar envidias o conocer pensamientos privados. Contrasta cualquier preocupación con hechos y conversaciones reales.</p>";
 $("fullReading").innerHTML=html;
}
init();
