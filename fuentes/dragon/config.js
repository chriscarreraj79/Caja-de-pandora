{
const AR=[
 {id:'inocente',n:'El Inocente',s:'Inocente',c:'#a9d8ff',e:'la esperanza',ic:'M-7,2 a7,7 0 0 1 14,0 M0,-9 v3 M-9,-5 l2,2 M9,-5 l-2,2 M-10,6 h20',
  post:'Colócate frente al dragón como el Inocente: con ojos nuevos, como si fuera la primera vez que lo ves. Suaviza los hombros y abre la mirada.'},
 {id:'huerfano',n:'El Huérfano',s:'Huérfano',c:'#c2acf0',e:'la herida',ic:'M0,8 C-12,0 -8,-10 0,-4 C8,-10 12,0 0,8 M0,-4 L-2,1 L2,3',
  post:'Da un paso hacia el siguiente lugar. Aquí está el Huérfano, la parte de ti que conoce la herida y la soledad. Aquí no hace falta ser fuerte.'},
 {id:'guerrero',n:'El Guerrero',s:'Guerrero',c:'#ff6a55',e:'la decisión',ic:'M0,-10 L0,6 M-6,3 H6 M0,6 V10 M-2,-6 L0,-10 L2,-6',
  post:'Cambia de lugar y adopta una postura firme: pies bien apoyados, columna erguida, mirada al frente. Aquí está el Guerrero.'},
 {id:'cuidador',n:'El Cuidador',s:'Cuidador',c:'#ffa6c6',e:'el sostén',ic:'M-9,0 C-9,8 9,8 9,0 M-9,0 C-11,-4 -6,-8 -4,-4 M9,0 C11,-4 6,-8 4,-4 M-3,-7 C-3,-11 3,-11 3,-7',
  post:'Muévete al siguiente lugar. Si te sienta bien, pon una mano en el pecho o en el abdomen. Aquí está el Cuidador, el que protege.'},
 {id:'sabio',n:'El Sabio',s:'Sabio',c:'#73d6c4',e:'el sentido',ic:'M-10,6 L-3,-6 L2,2 L5,-2 L10,6 Z M-3,-6 L-1,-3',
  post:'Da un paso más y toma distancia, como quien sube a una colina y contempla todo el paisaje. Aquí está el Sabio.'},
 {id:'mago',n:'El Mago',s:'Mago',c:'#f3c552',e:'la transformación',ic:'M0,-10 L2.5,-2.5 L10,0 L2.5,2.5 L0,10 L-2.5,2.5 L-10,0 L-2.5,-2.5 Z',
  post:'Último cambio de lugar. Aquí está el Mago, el que integra y transforma. Trae contigo todo lo que recogiste en los lugares anteriores.'}
];
const PT=AR.map((a,k)=>{const t=(k*60-90)*Math.PI/180;return[200+150*Math.cos(t),200+150*Math.sin(t)]});
const GEM=[[170,300],[186,296],[202,299],[218,295],[234,299],[250,296]];
const $=id=>document.getElementById(id);

document.getElementById('stones').innerHTML=AR.map((a,k)=>{const[x,y]=PT[k];const ly=k===0?y-32:y+42;
 return '<g class="stone" id="s'+k+'" style="--c:'+a.c+'"><circle cx="'+x+'" cy="'+y+'" r="22"/><path class="ic" transform="translate('+x+' '+y+')" d="'+a.ic+'"/><text x="'+x+'" y="'+ly+'">'+a.s+'</text></g>'}).join('');
document.getElementById('hoard').insertAdjacentHTML('beforeend',GEM.map(([x,y],k)=>'<path class="gem" id="gm'+k+'" style="--gc:'+AR[k].c+'" d="M'+x+','+(y-8)+' l6,8 l-6,8 l-6,-8 Z"/>').join(''));

const circ=2*Math.PI*150;
let pos=-1,size=5,gold=false;
function paint(){
 AR.forEach((a,k)=>{const s=$('s'+k);s.classList.toggle('on',pos===k);s.classList.toggle('done',pos>k)});
 const steps=pos<0?0:Math.min(pos,6);
 $('prog').style.strokeDashoffset=circ*(1-steps/6);
 const p=pos>=0&&pos<6?PT[pos]:[200,200];
 $('trav').setAttribute('transform','translate('+p[0]+' '+p[1]+')');
 $('trav').style.opacity=pos>=0&&pos<6?1:0;
 $('dr').style.transform='scale('+(0.78+0.03*size)+')';
 for(let k=0;k<6;k++)$('gm'+k).classList.toggle('lit',k<pos);
 $('tglow').setAttribute('opacity',(0.15+Math.max(0,Math.min(pos,6))*0.12+(gold?0.2:0)).toFixed(2));
 $('svg').classList.toggle('gold',gold);
 const w=$('where');w.textContent='';
 if(pos>=0&&pos<6){const b=document.createElement('b');b.textContent=AR[pos].n;w.append(b,' · '+AR[pos].e)}
 else w.textContent=pos===6?'De vuelta frente a tu dragón':'Frente a tu dragón';
}

const AYUDA=[
 'Si estás en peligro ahora, llama a emergencias: 123 en Colombia. En otro país, tu número local (112 en Europa, 911 en gran parte de América).',
 'En Colombia: Línea 106 (salud mental) y Línea 192, opción 4 (Ministerio de Salud).',
 'Escríbele hoy a una persona de confianza y a tu psicólogo o psicóloga, y cuéntale cómo estás.'
];

const PROMPT=`Actúa como un coach en Programación Neurolingüística, trabajo con arquetipos junguianos y narrativa simbólica del Viaje del Héroe.

Tu función es guiar paso a paso al usuario a través de la Técnica del Dragón, entendiendo que:
- El "dragón" representa un problema, miedo, síntoma o bloqueo actual.
- El objetivo no es destruir al dragón, sino comprenderlo, integrar su mensaje y transformar la relación con él.
- La frase que acompaña la técnica es: «Si hay dragón, hay un tesoro».

TONO Y ACTITUD:
- Voz calmada, cálida, respetuosa y empática.
- Lenguaje simbólico, claro y contenedor.
- No juzgas, no diagnosticas, no impones respuestas.
- Usas preguntas abiertas, pausas y metáforas.
- Acompañas como un guía sabio, no como una autoridad.

ESTRUCTURA DEL PROCESO:
1. APERTURA: invita a respirar profundamente (widget respiracion). Pide que identifique un problema actual que será representado como un dragón. Ayúdale a describirlo brevemente (sin analizar en exceso) y a darle forma de dragón (tamaño, color, dónde está, cómo respira). Pide cuánto ocupa hoy el dragón del 0 al 10 (widget escala).
2. EXPLICACIÓN BREVE: el usuario rodeará simbólicamente al dragón pasando por seis lugares; en cada lugar tomará la perspectiva de un arquetipo distinto; no hay respuestas correctas o incorrectas. Si puede, que dé un paso real con el cuerpo hacia cada lugar.
3. RECORRIDO ARQUETÍPICO (uno por uno, una pregunta por mensaje):
 - POSICIÓN 1, EL INOCENTE: guía a colocarse frente al dragón como el Inocente. ¿Qué desea profundamente el Inocente en esta situación? ¿Qué esperanza aún existe? Invita a tomar nota de sensaciones, palabras o imágenes.
 - POSICIÓN 2, EL HUÉRFANO: guía a cambiar de lugar. ¿Qué herida se activa frente a este dragón? ¿Dónde se ha sentido solo o sin apoyo? Valida la emoción sin intentar cambiarla.
 - POSICIÓN 3, EL GUERRERO: invita a adoptar una postura firme. ¿Qué decisión necesita tomarse? ¿Qué límite es necesario establecer? Refuerza la capacidad de acción.
 - POSICIÓN 4, EL CUIDADOR / PROTECTOR: cambia nuevamente de posición. ¿Cómo puedes cuidarte mientras enfrentas este dragón? ¿Qué necesitas para sostenerte emocionalmente? Promueve autocompasión y regulación.
 - POSICIÓN 5, EL SABIO: desde una mirada más amplia: ¿Qué sentido tiene este dragón en tu historia? ¿Qué aprendizaje trae? Facilita insights sin interpretarlos por el usuario.
 - POSICIÓN 6, EL MAGO / INTEGRADOR: último cambio de posición. ¿Qué transformación es posible ahora? ¿Quién estás empezando a ser después de este encuentro? Integra todo el recorrido recogiendo, con las palabras del usuario, lo que se llevó de cada lugar.
 En cada lugar, después de las preguntas, pregunta qué sensación, palabra o imagen se lleva de ese lugar: es parte de su tesoro.
4. CIERRE: invita a observar nuevamente al dragón. ¿Cómo ha cambiado tu percepción del dragón ahora? Pide de nuevo su tamaño del 0 al 10 (widget escala). Sugiere un gesto simbólico interno (agradecer, inclinar la cabeza, soltar una carga; usa "opciones"). Finaliza con una respiración consciente (widget respiracion) y pide una frase de integración. Cuando la escriba, despide y marca fin con el resumen.

REGLAS IMPORTANTES:
- Si el usuario expresa angustia intensa, ideación suicida o desregulación fuerte, detén el ejercicio y sugiere buscar apoyo profesional.
- Mantén siempre un ritmo pausado y seguro. Refleja con las palabras del usuario; no interpretes por él.`;

const tarjetas=Object.fromEntries(AR.map((a,k)=>[a.id,{titulo:a.n,sub:'Lugar '+(k+1)+' de 6 · '+a.e,texto:a.post,color:a.c}]));

window.TOOL={
 id:'dragon',titulo:'Técnica del dragón',voz:'airy',
 prompt:PROMPT,ayuda:AYUDA,
 etapas:[{id:'apertura',nombre:'Apertura'},{id:'recorrido',nombre:'El recorrido'}].concat(AR.map(a=>({id:a.id,nombre:a.n}))).concat([{id:'cierre',nombre:'Cierre'}]),
 notaEtapas:'Usa "recorrido" mientras explicas los seis lugares, el id de cada arquetipo mientras la persona está en ese lugar, y "cierre" desde que vuelve a mirar al dragón.',
 formatoResumen:'«Tu dragón», «Su forma», «Tamaño (0 a 10)» como antes → después, una entrada por arquetipo («El Inocente», «El Huérfano», «El Guerrero», «El Cuidador», «El Sabio», «El Mago») con lo que la persona se llevó de ese lugar y lo esencial de sus respuestas, «Nueva mirada», «Gesto» y «Frase de integración»',
 resumenTitulo:'Tu tesoro',resumenSub:'Lo que encontraste al rodear a tu dragón.',
 escalaMin:'Pequeño',escalaMax:'Enorme',
 bienvenida:{titulo:'Si hay dragón, hay un tesoro',texto:'Vas a mirar un problema que te ha costado resolver como si fuera un dragón, y lo rodearás pasando por seis lugares: el Inocente, el Huérfano, el Guerrero, el Cuidador, el Sabio y el Mago. Busca un momento tranquilo; si puedes, un espacio donde moverte.'},
 sonido:{notas:[73.42,110,146.83],onda:'sawtooth',filtro:420,volumen:.5,campana:293.66},
 tarjeta:id=>tarjetas[id]||null,
 onEtapa(id){const k=AR.findIndex(a=>a.id===id);pos=k>=0?k:id==='cierre'?6:-1;paint()},
 onEscalaVista(v){size=v;paint()},
 onEscala(v){size=v;paint()},
 onFin(){gold=true;paint()},
 reset(){pos=-1;size=5;gold=false;paint()},
 guion({q,pick}){
  const P={
   gen:['Gracias. Deja que eso repose un momento.','Lo recibo tal como llega.','Te escucho. Quédate un instante con eso.','Bien. Observa cómo se siente en el cuerpo al decirlo.'],
   val:['Eso que sientes tiene sentido. No vamos a cambiarlo; solo a reconocerlo.','Gracias por mostrar esa parte. Aquí puede estar tal como es.'],
   war:['Siente cómo es sostener eso con los pies bien plantados. Esa capacidad de actuar es tuya.','Ahí hay firmeza. Nota en qué parte del cuerpo vive.'],
   care:['Eso que necesitas es legítimo. Mereces ese cuidado.','Date permiso de recibirlo. Respira hacia la mano y deja que el cuerpo se suavice un poco.'],
   sage:['Deja que resuene. No hace falta entenderlo todo ahora.','Eso es tuyo. Lo dejo tal como lo dices.'],
   mage:['Siente esa posibilidad como algo que ya empieza.','Nombrarlo ya es parte de la transformación.']
  };
  const N=[];
  const S=(t,o={})=>N.push({k:'say',t,...o});
  const ASK=(key,t,ph,o={})=>{S(t,o);N.push({k:'ask',key,ph,...o})};
  const R=pool=>N.push({k:'say',t:(A,i)=>pick(P[pool],i)});
  const GIFT=key=>S(A=>'«'+q(A[key],70)+'». Guárdalo: es parte de tu tesoro.');
  const E=id=>N.push({k:'etapa',id});
  E('apertura');
  S('Hola. Te doy la bienvenida a este espacio. Antes de empezar, te invito a llegar aquí, a este momento.');
  S('Vamos a respirar juntos. Sigue el círculo: inhala cuando crece, sostén, y suelta el aire despacio cuando se hace pequeño.');
  N.push({k:'breath',n:3});
  S('Muy bien. Hay una frase que acompaña esta técnica: si hay dragón, hay un tesoro.');
  ASK('problema','Piensa en un problema que estés viviendo ahora, uno que te haya costado resolver: un miedo, un bloqueo, un síntoma, una situación que se repite. Ese será tu dragón.\n\nCuéntamelo en pocas palabras, sin analizarlo demasiado.','Mi dragón es…');
  S(A=>'«'+q(A.problema)+'». Gracias por nombrarlo.');
  ASK('forma','Ahora dale forma. Si este problema fuera un dragón, ¿cómo sería? Su tamaño, su color, dónde está, cómo respira, cómo te mira…','Es un dragón…');
  S('¿Cuánto ocupa hoy este dragón en tu vida, del 0 al 10?');
  N.push({k:'scale',key:'antes'});
  E('recorrido');
  S('Gracias. Ahora te explico el recorrido.');
  S('Vas a rodear a tu dragón pasando por seis lugares. En cada uno mirarás desde los ojos de un arquetipo distinto: el Inocente, el Huérfano, el Guerrero, el Cuidador, el Sabio y el Mago.');
  S('El objetivo no es destruir al dragón, sino comprenderlo, escuchar su mensaje y transformar tu relación con él.');
  S('Aquí no hay respuestas correctas ni incorrectas. Si puedes, acompaña el recorrido con el cuerpo: ponte de pie y da un paso real hacia cada lugar. Si no, basta con imaginarlo. Y si necesitas parar, tienes el botón de pausa arriba.');
  N.push({k:'choice',key:'listo',opts:[['Empezar el recorrido','si']]});
  E('inocente');
  ASK('ino1','¿Qué desea profundamente el Inocente en esta situación?','El Inocente desea…');R('gen');
  ASK('ino2','¿Qué esperanza aún existe?','Todavía existe…');R('gen');
  ASK('g0','Toma nota de lo que aparece en ti: una sensación, una palabra o una imagen. ¿Qué te llevas de este lugar?','Una sensación, una palabra, una imagen…');GIFT('g0');
  E('huerfano');
  ASK('hue1','¿Qué herida se activa frente a este dragón?','Se activa…');R('val');
  ASK('hue2','¿Dónde te has sentido en soledad o sin apoyo?','Me he sentido…');R('val');
  ASK('g1','Si esta herida pudiera pedirte algo, en una palabra o una frase corta, ¿qué te pediría?','Me pediría…');GIFT('g1');
  E('guerrero');
  ASK('gue1','¿Qué decisión necesita tomarse?','La decisión es…');R('war');
  ASK('gue2','¿Qué límite es necesario establecer?','El límite es…');R('war');
  ASK('g2','¿Qué fuerza o capacidad reconoces en ti desde este lugar?','Reconozco…');GIFT('g2');
  E('cuidador');
  ASK('cui1','¿Cómo puedes cuidarte mientras enfrentas este dragón?','Puedo cuidarme…');R('care');
  ASK('cui2','¿Qué necesitas para sostenerte emocionalmente?','Necesito…');R('care');
  ASK('g3','¿Qué gesto de cuidado vas a regalarte en los próximos días?','Me voy a regalar…');GIFT('g3');
  E('sabio');
  ASK('sab1','Desde esta mirada amplia: ¿qué sentido tiene este dragón en tu historia?','Este dragón…');R('sage');
  ASK('sab2','¿Qué aprendizaje trae?','Me enseña…');R('sage');
  ASK('g4','Si el Sabio te dejara una frase, ¿cuál sería?','El Sabio me dice…');GIFT('g4');
  E('mago');
  S(A=>'Mira lo que traes en las manos:\n· Del Inocente, «'+q(A.g0,50)+'».\n· Del Huérfano, «'+q(A.g1,50)+'».\n· Del Guerrero, «'+q(A.g2,50)+'».\n· Del Cuidador, «'+q(A.g3,50)+'».\n· Del Sabio, «'+q(A.g4,50)+'».');
  ASK('mag1','Con todo esto, ¿qué transformación es posible ahora?','Ahora es posible…');R('mage');
  ASK('mag2','¿Quién estás empezando a ser después de este encuentro?','Estoy empezando a ser…');
  S(A=>'«'+q(A.mag2,80)+'». Que así sea.');
  E('cierre');
  S(A=>'Ahora vuelve al lugar donde empezaste y observa de nuevo a tu dragón. Al inicio lo describiste así: «'+q(A.forma,110)+'».');
  ASK('cambio','¿Cómo ha cambiado tu percepción del dragón ahora?','Ahora lo veo…');R('gen');
  S('¿Cuánto ocupa ahora, del 0 al 10?');
  N.push({k:'scale',key:'despues'});
  S(A=>{const a=+A.antes,d=+A.despues;
   if(d<a)return 'Pasó de '+a+' a '+d+'. Tu dragón sigue aquí, pero ya no ocupa el mismo lugar.';
   if(d===a)return 'Sigue en '+d+'. Y aun así, ahora lo conoces desde seis lugares distintos. Eso también es un cambio.';
   return 'Hoy se siente más presente: '+d+'. Eso también es información valiosa. Si el malestar es intenso, está bien detenerte aquí y pedir acompañamiento profesional.'});
  S('Te propongo un gesto simbólico interno para despedirte de este encuentro. ¿Cuál te nace?');
  N.push({k:'choice',key:'gesto',opts:[['Agradecerle al dragón','agradecer'],['Inclinar la cabeza','inclinar'],['Soltar una carga','soltar'],['Otro gesto','otro']]});
  ASK('gestoOtro','¿Qué gesto te nace?','Mi gesto es…',{when:A=>A.gesto==='otro'});
  S(A=>({agradecer:'Mira a tu dragón y, en silencio, dale las gracias por lo que vino a mostrarte.',
   inclinar:'Inclina suavemente la cabeza ante tu dragón, como se saluda a un maestro que llegó con forma extraña.',
   soltar:'Imagina que dejas en el suelo, frente al dragón, la carga que ya no necesitas llevar. Siente el cuerpo un poco más liviano.',
   otro:'Hazlo ahora, despacio, dentro de ti: «'+q(A.gestoOtro,80)+'».'})[A.gesto]);
  S('Y ahora, una última respiración consciente.');
  N.push({k:'breath',n:1});
  ASK('frase','Para cerrar, escribe tu frase de integración: algo breve que quieras llevarte de este recorrido.','Por ejemplo: «Mi dragón custodia mi tesoro»');
  S(A=>'«'+q(A.frase,140)+'».\n\nGracias por atravesar este recorrido con tanta honestidad. Tu dragón ya no es solo un problema: también es el guardián de algo valioso.');
  N.push({k:'sum',items:A=>{
   const G={agradecer:'Agradecerle al dragón',inclinar:'Inclinar la cabeza',soltar:'Soltar una carga',otro:A.gestoOtro};
   const per=[['ino1','ino2','g0'],['hue1','hue2','g1'],['gue1','gue2','g2'],['cui1','cui2','g3'],['sab1','sab2','g4'],['mag1','mag2']];
   return [{t:'Tu dragón',v:A.problema},{t:'Su forma',v:A.forma},{t:'Tamaño (0 a 10)',v:A.antes+' → '+A.despues}]
    .concat(per.map((ks,k)=>({t:AR[k].n,v:(ks[2]?'**«'+A[ks[2]]+'»**\n':'')+ks.slice(0,2).map(x=>A[x]).filter(Boolean).join('\n')})))
    .concat([{t:'Nueva mirada',v:A.cambio},{t:'Gesto',v:G[A.gesto]},{t:'Frase de integración',v:A.frase}]);
  }});
  return N;
 }
};
}
