import { suits, ranks, positions, meanings } from "./data.js";

let n=3,deck=[],picked=[],ready=false;
const $=id=>document.getElementById(id);
const slug=s=>({Oros:"oros",Copas:"copas",Espadas:"espadas",Bastos:"bastos"}[s]||"");
function imageFor(c){const base=slug(c.suit.name)+"_"+String(c.num).padStart(2,"0");return "./assets/cards/"+base+(c.suit.name==="Bastos"&&c.num===1?".svg":".webp")}
function cardKey(c){return c.suit.name+"-"+c.num}
function makeDeck(){return suits.flatMap(s=>ranks.map(([name,num],ri)=>({suit:s,rank:name,num,icon:s.icon,domain:s.domain,tone:s.tone,meaning:meanings[s.name][ri]})))}
function shuffle(a){let b=[...a];for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function update(){$('progress').textContent='Escoge '+n+' '+(n===1?'carta':'cartas')+': '+picked.length+' / '+n;$('reveal').disabled=picked.length!==n;$('status').textContent=picked.length===n?'Tirada lista para abrir':'Escoge tus cartas';$('hint').textContent=picked.length===n?'Pulsa una carta o Abrir todas para ver la lectura.':'Toca las cartas boca abajo para seleccionarlas.'}
function drawDeck(){$('deck').innerHTML='';deck.forEach((c,i)=>{let b=document.createElement('button');const selected=picked.some(p=>cardKey(p)===cardKey(c));b.className='back'+(selected?' selected':'');b.disabled=!ready||picked.length>=n||selected;b.setAttribute('aria-label',selected?'Carta '+(i+1)+' seleccionada':'Seleccionar carta '+(i+1));b.setAttribute('aria-pressed',String(selected));let img=document.createElement('img');img.src='./assets/cards/reverso.webp';img.alt='Reverso de la baraja española';b.append(img);if(selected){let mark=document.createElement('span');mark.className='selection-mark';mark.textContent='✓';b.append(mark)}b.onclick=()=>select(c);$('deck').append(b)})}
function select(c){if(!ready||picked.length>=n||picked.some(p=>cardKey(p)===cardKey(c)))return;picked.push({...c,reversed:$('reversed').checked&&Math.random()<.35,opened:false,position:positions[n][picked.length]});drawDeck();renderTable();update()}
function renderTable(){$('tablePanel').classList.remove('hidden');$('table').innerHTML='';picked.forEach((c,i)=>{let b=document.createElement('button');b.className='playing';if(c.opened){let pos=document.createElement('span');pos.className='card-position';pos.textContent=c.position;let img=document.createElement('img');img.className='card-face';img.src=imageFor(c);img.alt=c.rank+' de '+c.suit.name;let label=document.createElement('div');label.className='card-label';let h=document.createElement('h3');h.textContent=c.rank+' de '+c.suit.name;let p=document.createElement('p');p.textContent=c.reversed?'Invertida':'Al derecho';label.append(h,p);b.append(pos,img,label)}else{let img=document.createElement('img');img.className='card-back-face';img.src='./assets/cards/reverso.webp';img.alt='Carta boca abajo';let h=document.createElement('h3');h.textContent=c.position;let p=document.createElement('p');p.textContent='Toca para revelar';b.append(img,h,p)}b.onclick=()=>openCard(i);$('table').append(b)})}
function openCard(i){if(picked[i].opened)return;picked[i].opened=true;renderTable();renderReading()}
function openAll(){picked.forEach(c=>c.opened=true);renderTable();renderReading()}
function positionReading(c,i){
 const base=c.meaning;
 const pos=c.position.toLowerCase();
 if(c.reversed){
  const reversed={
   Oros:'En esta posición invertida, el asunto material puede estar frenado por inseguridad, desorden o una expectativa poco realista. Revisa números y compromisos antes de decidir.',
   Copas:'Invertida, habla de emociones guardadas, expectativas desiguales o dificultad para expresar lo que se siente. Conviene buscar claridad en vez de suponer.',
   Espadas:'Invertida, advierte de confusión, tensión acumulada o una verdad que todavía no se quiere afrontar. Evita actuar desde el enojo.',
   Bastos:'Invertida, señala retrasos, cansancio o falta de dirección. Recupera el plan y avanza por partes.'
  }[c.suit.name];
  return base+' '+reversed;
 }
 if(i===0&&n>1)return base+' Al ocupar la posición de '+pos+', esta carta describe el punto de partida de la consulta.';
 if(i===n-1&&n>1)return base+' En la posición de '+pos+', muestra hacia dónde podría encaminarse la situación si se mantienen las condiciones actuales.';
 return base+' En la posición de '+pos+', señala cómo influye este aspecto en el asunto consultado.';
}
function buildSynthesis(){
 const counts={};picked.forEach(c=>counts[c.suit.name]=(counts[c.suit.name]||0)+1);
 const ordered=Object.entries(counts).sort((a,b)=>b[1]-a[1]);
 const dominant=ordered[0][0],second=ordered[1];
 const court=picked.filter(c=>c.num>=10).length;
 const aces=picked.filter(c=>c.num===1).length;
 const reversed=picked.filter(c=>c.reversed).length;
 let narrative={
 Oros:'El peso de la tirada está en lo práctico: trabajo, dinero, estabilidad y decisiones que necesitan resultados concretos.',
 Copas:'La lectura se concentra en los vínculos y las emociones. Importan los sentimientos, pero también la reciprocidad y la manera de comunicarse.',
 Espadas:'Predominan las tensiones, las dudas o las decisiones pendientes. La claridad llegará al separar hechos de temores y hablar con franqueza.',
 Bastos:'La situación pide movimiento, iniciativa y constancia. Hay energía para actuar, pero hace falta ordenar los pasos y no precipitarse.'
 }[dominant];
 if(second&&second[1]===ordered[0][1]) narrative+=' También aparece con la misma fuerza el tema de '+suits.find(s=>s.name===second[0]).domain+', por lo que ambos asuntos están relacionados.';
 const has=s=>picked.some(c=>c.suit.name===s);
 if(has('Copas')&&has('Espadas')) narrative+=' La combinación de Copas y Espadas une sentimientos con tensión o dudas: hay algo emocional que necesita una conversación sincera y límites claros.';
 if(has('Oros')&&has('Bastos')) narrative+=' Oros junto a Bastos relaciona el esfuerzo con resultados materiales: un proyecto puede avanzar si se organiza y se sostiene con trabajo realista.';
 if(has('Copas')&&has('Oros')) narrative+=' Copas y Oros acercan la vida afectiva a la seguridad y los compromisos: los gestos deben acompañarse de hechos y responsabilidad.';
 if(has('Espadas')&&has('Bastos')) narrative+=' Espadas con Bastos habla de decisiones bajo presión: conviene pensar antes de actuar y evitar discusiones impulsivas.';
 if(has('Oros')&&has('Espadas')) narrative+=' Oros y Espadas señalan que una decisión práctica exige revisar información, acuerdos o cuentas con cuidado.';
 if(has('Copas')&&has('Bastos')) narrative+=' Copas y Bastos combinan emoción e iniciativa: un acercamiento puede darse, pero necesita acciones coherentes y no solo palabras.';
 if(aces) narrative+=' La presencia de '+aces+(aces===1?' As':' Ases')+' marca un inicio, una noticia o una decisión que puede abrir una etapa distinta.';
 if(court) narrative+=' Las figuras indican que una o varias personas pueden tener un papel importante, o que será necesario actuar con madurez y responsabilidad.';
 if(reversed) narrative+=' Las cartas invertidas muestran aspectos trabados o poco claros; antes de sacar conclusiones, conviene revisar qué falta hablar o resolver.';
 if(n===3){
  narrative+=' El recorrido de la tirada va desde '+picked[0].suit.name.toLowerCase()+' hacia '+picked[1].suit.name.toLowerCase()+' y termina en '+picked[2].suit.name.toLowerCase()+'. La carta final no fija el futuro: representa la tendencia simbólica que surge de las cartas anteriores.';
 } else {
  narrative+=' La carta de consejo es '+picked[n===5?3:5].rank+' de '+picked[n===5?3:5].suit.name+'. Su mensaje debe leerse junto con el obstáculo y el desenlace, no de forma aislada.';
 }
 return narrative;
}
function renderReading(){
 let opened=picked.filter(c=>c.opened);if(!opened.length)return;
 $('readingPanel').classList.remove('hidden');$('reading').innerHTML='';
 opened.forEach((c,i)=>{
  let article=document.createElement('article');
  let h=document.createElement('h3');h.textContent=c.position+' · '+c.rank+' de '+c.suit.name;
  let p=document.createElement('p');p.textContent=positionReading(c,i);
  article.append(h,p);$('reading').append(article);
 });
 if(opened.length===n){
  $('summary').innerHTML='';
  let h=document.createElement('h3');h.className='gold';h.style.font='600 18px Cinzel,serif';h.textContent='Interpretación de conjunto';
  let p=document.createElement('p');p.textContent=buildSynthesis();
  let note=document.createElement('p');note.textContent='Esta es una interpretación simbólica basada en la tradición de la cartomancia española. No confirma hechos ocultos ni garantiza acontecimientos futuros; úsala como reflexión y contrasta las decisiones importantes con la realidad.';
  $('summary').append(h,p,note);
 }
}
function reset(){ready=false;picked=[];deck=makeDeck();$('tablePanel').classList.add('hidden');$('readingPanel').classList.add('hidden');$('table').innerHTML='';$('reading').innerHTML='';$('summary').innerHTML='';$('deck').innerHTML='';$('shuffle').disabled=false;$('reveal').disabled=true;$('status').textContent='Listo para barajar';$('hint').textContent='Pulsa Barajar mazo para mezclar las 40 cartas.';$('progress').textContent='Escoge '+n+' cartas: 0 / '+n}
document.querySelectorAll('.choice').forEach(b=>b.onclick=()=>{n=Number(b.dataset.n);document.querySelectorAll('.choice').forEach(x=>x.classList.toggle('active',x===b));reset()});
$('shuffle').onclick=()=>{deck=shuffle(makeDeck());ready=true;drawDeck();$('status').textContent='Mazo barajado';$('hint').textContent='Selecciona '+n+' cartas del mazo.';$('shuffle').disabled=true;update()};
$('reveal').onclick=openAll;$('reset').onclick=reset;reset();
