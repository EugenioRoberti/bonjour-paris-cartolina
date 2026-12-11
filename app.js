const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)];
const avatars=["Camille","Inès","Lina","Louis","Noé","Jules"];
const places=[
  {id:"eiffel",name:"Tour Eiffel",file:"eiffel.webp"},{id:"louvre",name:"Le Louvre",file:"louvre.webp"},
  {id:"montmartre",name:"Montmartre",file:"montmartre.webp"},{id:"versailles",name:"Versailles",file:"versailles.webp"},
  {id:"arc",name:"Arc de Triomphe",file:"arc.webp"}
];
const state={name:"",avatar:0,place:"eiffel",phrase:"Bonjour de Paris!",color:"#ed2d5a",sticker:"🥐",stars:0};
let audio=null,musicOn=false,melodyTimer=null,wordOrder=[];

function show(name){
  $$(".screen").forEach(s=>s.classList.toggle("active",s.dataset.screen===name));
  scrollTo({top:0,behavior:"smooth"});
  if(name==="decorate") updatePreview();
  if(name==="final") renderFinal();
}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2100)}
function asset(path){return new URL(path,location.href).href}

function buildChoices(){
  $("#avatars").innerHTML=avatars.map((n,i)=>`<button class="avatar-card" data-i="${i}" role="radio" aria-checked="false"><img src="assets/avatars/avatar-${i+1}.webp" alt="Avatar ${n}"><span>${n}</span></button>`).join("");
  $("#places").innerHTML=places.map(p=>`<button class="place-card" data-id="${p.id}" role="radio" aria-checked="false"><img src="assets/paris/${p.file}" alt="${p.name}"><span>${p.name}</span></button>`).join("");
  $$(".avatar-card").forEach(b=>b.onclick=()=>{$$(".avatar-card").forEach(x=>{x.classList.remove("selected");x.setAttribute("aria-checked","false")});b.classList.add("selected");b.setAttribute("aria-checked","true");state.avatar=+b.dataset.i;$("#avatarNext").disabled=false});
  $$(".place-card").forEach(b=>b.onclick=()=>{$$(".place-card").forEach(x=>{x.classList.remove("selected");x.setAttribute("aria-checked","false")});b.classList.add("selected");b.setAttribute("aria-checked","true");state.place=b.dataset.id;$("#placeNext").disabled=false});
}

function startMusic(){
  if(!audio){
    audio=new (window.AudioContext||window.webkitAudioContext)();
    const master=audio.createGain(),filter=audio.createBiquadFilter();filter.type="lowpass";filter.frequency.value=3100;master.gain.value=+$("#volume").value/100*.24;filter.connect(master).connect(audio.destination);audio.master=master;audio.filter=filter;
  }
  audio.resume();musicOn=true;$("#musicBtn").classList.add("on");$("#musicBtn").innerHTML="♫ <span>Musica on</span>";scheduleBar();
}
function stopMusic(){musicOn=false;clearTimeout(melodyTimer);if(audio)audio.suspend();$("#musicBtn").classList.remove("on");$("#musicBtn").innerHTML="♫ <span>Musica</span>"}
function note(freq,at,dur,gain=.08,type="triangle"){
  const o=audio.createOscillator(),g=audio.createGain(),v=audio.createOscillator(),vg=audio.createGain();
  o.type=type;o.frequency.value=freq;v.frequency.value=5.2;vg.gain.value=2.8;v.connect(vg).connect(o.frequency);g.gain.setValueAtTime(.001,at);g.gain.exponentialRampToValueAtTime(gain,at+.035);g.gain.exponentialRampToValueAtTime(.001,at+dur);o.connect(g).connect(audio.filter);o.start(at);v.start(at);o.stop(at+dur+.03);v.stop(at+dur+.03);
}
function scheduleBar(){
  if(!musicOn)return;const t=audio.currentTime+.06,beat=.36;
  const melody=[659,740,784,880,784,740,659,587,659];
  melody.forEach((f,i)=>note(f,t+i*beat,beat*.86,.06,i%3?"triangle":"sawtooth"));
  [0,3,6].forEach(i=>{note(131,t+i*beat,beat*2.7,.07,"sine");note(196,t+i*beat+.03,beat*2.6,.035,"triangle")});
  for(let i=0;i<9;i++) note(i%3===0?262:392,t+i*beat,beat*.35,.018,"square");
  melodyTimer=setTimeout(scheduleBar,beat*9*1000-100);
}

function setupChallenges(){
  $$(".answers button").forEach(b=>b.onclick=()=>{
    const wrap=b.parentElement,correct=wrap.dataset.correct,fb=wrap.nextElementSibling;if(wrap.dataset.done)return;
    if(b.textContent.trim()===correct){wrap.dataset.done="1";b.classList.add("correct");fb.textContent="Bravo! Bonjour = Buongiorno 👏";state.stars++;syncStars();setTimeout(()=>show("challenge2"),1050)}
    else{b.classList.add("wrong");fb.textContent="Quasi! Prova ancora.";setTimeout(()=>b.classList.remove("wrong"),650)}
  });
  $("#resetWords").onclick=resetWords;
  $$("#words button").forEach(b=>b.onclick=()=>{wordOrder.push(b.textContent);b.disabled=true;renderWords();if(wordOrder.length===3)checkWords()});
  $$("#phrases button").forEach(b=>b.onclick=()=>{state.phrase=b.dataset.phrase;state.stars=Math.max(3,state.stars+1);syncStars();b.classList.add("correct");setTimeout(()=>show("decorate"),500)});
}
function renderWords(){const s=$("#sentence");s.innerHTML=wordOrder.length?wordOrder.map(w=>`<b>${escapeHtml(w)}</b>`).join(""):`<span>La frase apparirà qui</span>`}
function resetWords(){wordOrder=[];renderWords();$$("#words button").forEach(b=>b.disabled=false);$("[data-screen=challenge2] .feedback").textContent=""}
function checkWords(){const fb=$("[data-screen=challenge2] .feedback");if(wordOrder.join("|")===`Je|m’appelle|${state.name}`){fb.textContent="Parfait! Je m’appelle = Mi chiamo ⭐";state.stars++;syncStars();setTimeout(()=>show("challenge3"),1050)}else{fb.textContent="L’ordine giusto comincia con “Je”. Riprova!";setTimeout(resetWords,900)}}
function syncStars(){$("#stars").textContent=state.stars;$$(".starsCopy").forEach(e=>e.textContent=state.stars)}
function escapeHtml(v){const d=document.createElement("div");d.textContent=v;return d.innerHTML}

function updatePreview(){
  const p=places.find(x=>x.id===state.place)||places[0];$("#previewBg").src=`assets/paris/${p.file}`;$("#previewAvatar").src=`assets/avatars/avatar-${state.avatar+1}.webp`;$("#previewPhrase").textContent=state.phrase;$("#previewName").textContent=`de ${state.name} · ⭐ ${state.stars}/3`;$("#previewSticker").textContent=state.sticker;document.documentElement.style.setProperty("--accent",state.color)
}
function loadImage(src){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src})}
async function renderFinal(){
  const c=$("#finalCanvas"),x=c.getContext("2d"),p=places.find(v=>v.id===state.place)||places[0];
  const [bg,av]=await Promise.all([loadImage(`assets/paris/${p.file}`),loadImage(`assets/avatars/avatar-${state.avatar+1}.webp`)]);
  x.clearRect(0,0,c.width,c.height);x.drawImage(bg,0,0,1200,675);const g=x.createLinearGradient(0,0,800,0);g.addColorStop(0,"rgba(10,25,55,.88)");g.addColorStop(.58,"rgba(10,25,55,.3)");g.addColorStop(1,"rgba(10,25,55,0)");x.fillStyle=g;x.fillRect(0,0,850,675);
  x.save();x.beginPath();x.ellipse(975,430,210,270,0,0,Math.PI*2);x.clip();x.drawImage(av,730,155,490,490);x.restore();
  x.fillStyle="#fff";x.font="700 21px DM Sans, sans-serif";x.fillText("CARTE POSTALE · PARIS",65,145);x.fillStyle=state.color;x.font="italic 700 74px Playfair Display, serif";wrapText(x,state.phrase,65,255,620,80);x.fillStyle="#fff";x.font="700 30px DM Sans, sans-serif";x.fillText(`de ${state.name}  ·  ⭐ ${state.stars}/3`,65,510);x.font="70px sans-serif";x.fillText(state.sticker,1080,110);x.strokeStyle="#fff";x.lineWidth=14;x.strokeRect(7,7,1186,661);
  updateShare();
}
function wrapText(x,text,left,top,max,line){let words=text.split(" "),row="",y=top;for(const w of words){const test=row+w+" ";if(x.measureText(test).width>max&&row){x.fillText(row,left,y);row=w+" ";y+=line}else row=test}x.fillText(row,left,y)}
function encodedState(){return btoa(unescape(encodeURIComponent(JSON.stringify(state)))).replaceAll("+","-").replaceAll("/","_").replaceAll("=","")}
function updateShare(){const url=`${location.origin}${location.pathname}?card=${encodedState()}`;$("#qrImage").src=`https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=${encodeURIComponent(url)}`;history.replaceState(null,"",`?card=${encodedState()}`)}
function restore(){try{const q=new URLSearchParams(location.search).get("card");if(!q)return false;const raw=q.replaceAll("-","+").replaceAll("_","/");Object.assign(state,JSON.parse(decodeURIComponent(escape(atob(raw)))));state.avatar=Math.min(5,Math.max(0,+state.avatar||0));return true}catch{return false}}

function bind(){
  $$('[data-next]').forEach(b=>b.onclick=()=>{startMusic();show(b.dataset.next)});$$('[data-back]').forEach(b=>b.onclick=()=>show(b.dataset.back));
  $("#nameInput").oninput=e=>{state.name=e.target.value.trim();$("#nameEcho").textContent=state.name||"…";$("#nameNext").disabled=state.name.length<2};
  $("#nameInput").onkeydown=e=>{if(e.key==="Enter"&&!$("#nameNext").disabled)$("#nameNext").click()};
  $("#nameNext").onclick=()=>{$("#nameWord").textContent=state.name;show("avatar")};$("#avatarNext").onclick=()=>show("place");$("#placeNext").onclick=()=>show("challenge1");
  $("#musicBtn").onclick=()=>musicOn?stopMusic():startMusic();$("#volume").oninput=e=>{if(audio)audio.master.gain.setTargetAtTime(+e.target.value/100*.24,audio.currentTime,.04)};
  $("#fullBtn").onclick=async()=>{try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen()}catch{toast("Il browser non consente lo schermo intero")}};
  $$("#colors button").forEach(b=>b.onclick=()=>{$$("#colors button").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");state.color=b.dataset.color;updatePreview()});
  $$("#stickers button").forEach(b=>b.onclick=()=>{$$("#stickers button").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");state.sticker=b.textContent;updatePreview()});
  $("#finishBtn").onclick=()=>show("final");$("#downloadBtn").onclick=()=>{const a=document.createElement("a");a.download=`cartolina-parigi-${state.name.toLowerCase().replace(/\W+/g,"-")}.png`;a.href=$("#finalCanvas").toDataURL("image/png");a.click();toast("Cartolina scaricata!")};
  $("#shareBtn").onclick=async()=>{const url=location.href;try{if(navigator.share)await navigator.share({title:"La mia cartolina da Parigi",text:`${state.phrase} — ${state.name}`,url});else{await navigator.clipboard.writeText(url);toast("Link copiato!")}}catch{}}
  $("#restartBtn").onclick=()=>{history.replaceState(null,"",location.pathname);location.reload()};
}

buildChoices();bind();setupChallenges();
if(restore()){state.stars=3;show("final")}else show("home");
if("serviceWorker" in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("sw.js").catch(()=>{});
