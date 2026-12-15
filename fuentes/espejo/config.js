{
const $=id=>document.getElementById(id);
const NODOS=['Creencia','Predicción','Protección','Consecuencia','Confirmación'];
const C=[200,195],R=92;
const P=NODOS.map((n,k)=>{const t=(k*72-90)*Math.PI/180;return[C[0]+R*Math.cos(t),C[1]+R*Math.sin(t),t]});
// arcos del circuito con flecha
$('arcos').innerHTML=P.map((p,k)=>{const a=p[2]+0.2,b=P[(k+1)%5][2]+(k===4?2*Math.PI:0)-0.2;
 const x1=C[0]+R*Math.cos(a),y1=C[1]+R*Math.sin(a),x2=C[0]+R*Math.cos(b),y2=C[1]+R*Math.sin(b);
 return '<path class="arco" id="a'+k+'" d="M'+x1.toFixed(1)+','+y1.toFixed(1)+' A'+R+','+R+' 0 0 1 '+x2.toFixed(1)+','+y2.toFixed(1)+'" marker-end="url(#pt)"/>'}).join('');
$('nodos').innerHTML=P.map((p,k)=>'<g class="nodo" id="n'+k+'"><circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="13"/><text x="'+p[0].toFixed(1)+'" y="'+(p[1]+(k===0?-20:31)).toFixed(1)+'">'+NODOS[k]+'</text></g>').join('');

const ETAPAS=[
 {id:'apertura',nombre:'Apertura'},
 {id:'exploracion',nombre:'Exploración'},
 {id:'devolucion',nombre:'Devolución'},
 {id:'mapa',nombre:'Mapa de creencias'},
 {id:'nueva',nombre:'Nueva creencia'},
 {id:'experimento',nombre:'Experimento de 7 días'},
 {id:'cierre',nombre:'Cierre'}
];
$('fases').innerHTML=ETAPAS.map((e,k)=>'<circle class="fase" id="f'+k+'" cx="'+(140+k*20)+'" cy="404" r="5"><title>'+e.nombre+'</title></circle>').join('');

let fase=-1;
function paint(){
 const lit=[0,2,5,5,5,5,5][fase]??0; // nodos iluminados por fase
 for(let k=0;k<5;k++){$('n'+k).classList.toggle('on',k<lit);const a=$('a'+k);a.classList.toggle('on',k<lit-1||(lit===5&&k===4));a.classList.remove('roto')}
 if(fase>=4){$('a2').classList.remove('on');$('a2').classList.add('roto')}
 $('nueva').classList.toggle('on',fase>=4);
 $('rayos').classList.toggle('on',fase>=5);
 $('glow').setAttribute('opacity',fase>=4?(fase>=6?.8:.5):fase>=2?.2:0);
 ETAPAS.forEach((e,k)=>{const f=$('f'+k);f.classList.toggle('on',k===fase);f.classList.toggle('done',k<fase)});
 $('where').textContent=fase>=0?ETAPAS[fase].nombre:'Frente al espejo';
}

const AYUDA=[
 'Si estás en peligro ahora, llama a emergencias: 123 en Colombia. En otro país, tu número local (112 en Europa, 911 en gran parte de América).',
 'En Colombia: Línea 106 (salud mental) y Línea 192, opción 4 (Ministerio de Salud).',
 'Escríbele hoy a una persona de confianza y a Christian Carrera, y cuéntales cómo estás.'
];
const TARJ={
 mapa:{titulo:'Tu mapa de creencias',sub:'Lo que parece sostener tu manera de vivir la amistad',color:'#ff8a6b'},
 nueva:{titulo:'Una creencia más flexible',sub:'Construida con tus palabras',color:'#f2c86b'},
 experimento:{titulo:'Experimento de 7 días',sub:'Recoger evidencia nueva, sin tener que demostrar nada',color:'#9fe0d4'}
};

window.TOOL={
 id:'espejo',titulo:'El espejo de la amistad',voz:'glassy',
 prompt:{{INSTRUCCIONES}},ayuda:AYUDA,etapas:ETAPAS,
 notaEtapas:'Usa "apertura" en la bienvenida y la primera frase incompleta, "exploracion" mientras exploras, "devolucion" cuando ofrezcas una hipótesis para validar, "mapa" al presentar el mapa de creencias, "nueva" al construir la nueva creencia, "experimento" al diseñar el experimento y "cierre" al despedirte. Usa "escala" para las certezas del 0 al 10 y "opciones" para respuestas como sí / parcialmente / no. Aquí no hace falta respiración salvo que la persona se active mucho.',
 formatoResumen:'una entrada por creencia del mapa (t: «Creencia 1», «Creencia 2»…; v: la creencia nuclear entre comillas y después, en líneas separadas, Certeza, Regla interna, Predicción, Miedo asociado, Conducta protectora, Beneficio, Costo y Excepciones, solo lo que haya aparecido), luego «Nueva creencia» y «Experimento de 7 días» (Creencia a prueba, Predicción de la antigua creencia, Acción, Qué observar, Resultado: por completar al terminar la semana)',
 resumenTitulo:'Tu mapa de creencias',resumenSub:'Guárdalo y llévalo a tu próxima sesión con Christian Carrera.',
 escalaMin:'Nada cierta',escalaMax:'Totalmente cierta',
 bienvenida:{titulo:'Mírate en el espejo de la amistad',texto:'Vamos a explorar cómo aprendiste a relacionarte con la amistad: lo que crees, lo que esperas, lo que temes y cómo te proteges. No hay respuestas correctas; me interesan especialmente las que aparecen primero. Al final tendrás un mapa de tus creencias y un pequeño experimento para los próximos 7 días.'},
 sonido:{notas:[196,293.66,392,587.33],onda:'sine',filtro:1600,volumen:.4,campana:587.33},
 tarjeta:id=>TARJ[id]?Object.assign({},TARJ[id],{texto:''}):null,
 onEtapa(id){fase=ETAPAS.findIndex(e=>e.id===id);paint()},
 onFin(){fase=6;paint()},
 reset(){fase=-1;paint()},
 guion({q,pick}){
  const N=[];
  const S=(t,o={})=>N.push({k:'say',t,...o});
  const ASK=(key,t,ph,o={})=>{S(t,o);N.push({k:'ask',key,ph,...o})};
  const E=id=>N.push({k:'etapa',id});
  const acoge=['Gracias por compartirlo. Lo que viviste importa.','Lo recibo. No hace falta justificarlo.','Te escucho. Quedémonos un momento con eso.'];
  const A_=k=>N.push({k:'say',t:(A,i)=>pick(acoge,i)});
  const frase=A=>({f1:'Los amigos, tarde o temprano… '+A.f1,f2:'Cuando me va bien, la gente… '+A.f2,f3:'Si muestro mis debilidades… '+A.f3})[A.elegida];
  E('apertura');
  S('Vamos a explorar cómo aprendiste a relacionarte con la amistad. No busques respuestas correctas; me interesan especialmente las respuestas que aparecen primero.');
  ASK('f1','Completa rápidamente esta frase:\n\n**Los amigos, tarde o temprano…**','Lo primero que aparezca…');
  ASK('f2','Otra, sin pensarlo mucho:\n\n**Cuando me va bien, la gente…**','Lo primero que aparezca…');
  ASK('f3','Y una más:\n\n**Si muestro mis debilidades…**','Lo primero que aparezca…');
  S('Gracias. Mira tus tres frases un momento. ¿Cuál tiene más carga para ti, cuál se siente más viva?');
  N.push({k:'choice',key:'elegida',opts:A=>[['«…'+q(A.f1,40)+'»','f1'],['«…'+q(A.f2,40)+'»','f2'],['«…'+q(A.f3,40)+'»','f3']]});
  E('exploracion');
  S(A=>'Vamos a quedarnos con esta: «'+q(frase(A),140)+'».\n\n¿Qué tan cierta sientes esa frase, del 0 al 10?');
  N.push({k:'scale',key:'certeza'});
  ASK('exp','¿Qué experiencias parecen demostrarte que eso es verdad?','Recuerdo que…');A_();
  ASK('origen','¿Dónde crees que aprendiste esta forma de entender la amistad?','Creo que lo aprendí…');
  ASK('regla','Si eso es verdad, ¿qué te dices que debes o no debes hacer con tus amigos?','Me digo que debo / no debo…');
  ASK('pred','¿Qué crees que pasaría si no cumplieras esa regla?','Si no la cumplo…');
  ASK('cond','¿Qué haces diferente cuando partes de esa creencia?','Cuando pienso así, yo…');
  E('devolucion');
  S(A=>'Hasta ahora parece aparecer un circuito. Crees que «'+q(frase(A),90)+'». Por eso te dices: «'+q(A.regla,80)+'». Temes que, si no, «'+q(A.pred,80)+'». Y entonces: «'+q(A.cond,80)+'».\n\n¿Te representa?');
  N.push({k:'choice',key:'valida',opts:[['Sí','si'],['Parcialmente','parcial'],['No','no']]});
  ASK('ajuste','¿Qué cambiarías para que se parezca más a lo que vives?','Lo diría así…',{when:A=>A.valida!=='si'});
  ASK('benef','¿De qué podría protegerte pensar así?','Me protege de…');
  ASK('costo','¿Qué precio pagas por protegerte de esa manera?','El precio es…');
  ASK('excep','¿Ha existido alguna persona que parezca contradecir esa regla, aunque sea parcialmente?','Sí, … / No, nadie…');
  S('Gracias. Las excepciones no borran lo que viviste; solo muestran qué tan rígida o flexible es esta creencia.');
  E('mapa');
  S(A=>'Ya puedo armar tu mapa.\n\n**Creencia:** «'+q(frase(A),120)+'» ('+A.certeza+'/10)\n**Regla interna:** '+q(A.regla,120)+'\n**Predicción:** '+q(A.pred,120)+'\n**Conducta protectora:** '+q(A.cond,120)+'\n**Beneficio:** '+q(A.benef,120)+'\n**Costo:** '+q(A.costo,120)+'\n**Excepciones:** '+q(A.excep,120));
  E('nueva');
  S('Ahora vamos a buscar una versión más flexible, sin caer en el pensamiento positivo ingenuo. Una buena nueva creencia reconoce lo que viviste, cambia «siempre» o «nadie» por «a veces» o «algunas personas», y te devuelve capacidad de elegir.\n\nPor ejemplo: «La confianza se construye por pasos. Puedo abrirme de a poco y observar cómo responde cada persona».');
  ASK('nueva','¿Cómo la dirías tú, con tus propias palabras?','Mi nueva creencia es…');
  S('¿Qué tan creíble la sientes hoy, del 0 al 10?');
  N.push({k:'scale',key:'cred'});
  S(A=>+A.cred<4?'Está bien que todavía cueste creerla. Si quieres, más adelante puedes suavizarla hasta que se sienta posible. Por ahora la tomamos como una hipótesis.':'Bien. Es una creencia que puedes empezar a probar.');
  E('experimento');
  S('Para terminar, te propongo un experimento pequeño para los próximos 7 días. El objetivo no es demostrar que la nueva creencia es correcta, sino recoger evidencia nueva. ¿Cuál se siente posible para ti?');
  N.push({k:'choice',key:'exper',opts:[['Aceptar una ayuda sin devolver nada enseguida','Aceptar una ayuda sin devolver nada enseguida'],['Compartir un logro sin minimizarlo','Compartir un logro sin minimizarlo'],['Pedir una ayuda pequeña','Pedir una ayuda pequeña'],['Expresar un desacuerdo menor con calma','Expresar un desacuerdo menor con calma'],['Mostrar una vulnerabilidad moderada','Mostrar una vulnerabilidad moderada a alguien de confianza'],['Poner un límite claro en algo cotidiano','Poner un límite claro en algo cotidiano'],['Dejar de sobreesforzarme por un vínculo','Dejar de sobreesforzarme por mantener un vínculo durante una semana']]});
  ASK('conquien',A=>'«'+A.exper+'». ¿Con quién y en qué momento de esta semana podrías hacerlo? Elige a alguien de quien no esperes un riesgo real.','Con…, el…');
  ASK('observar','¿Qué vas a observar? Por ejemplo: cómo responde la otra persona, qué sientes antes y después.','Voy a observar…');
  E('cierre');
  S('Gracias por mirarte con tanta honestidad. Las protecciones que aprendiste alguna vez fueron necesarias; ahora puedes decidir si todavía las necesitas de la misma manera.\n\nGuarda o copia tu mapa y llévalo a tu próxima sesión con Christian Carrera.');
  N.push({k:'sum',items:A=>[
   {t:'Creencia',v:'**«'+frase(A)+'»**\nCerteza: '+A.certeza+'/10\nExperiencias: '+A.exp+'\nDónde la aprendí: '+A.origen+'\nRegla interna: '+A.regla+'\nPredicción: '+A.pred+'\nConducta protectora: '+A.cond+'\nBeneficio: '+A.benef+'\nCosto: '+A.costo+'\nExcepciones: '+A.excep+(A.ajuste?'\nAjuste: '+A.ajuste:'')},
   {t:'Otras frases',v:'Los amigos, tarde o temprano… '+A.f1+'\nCuando me va bien, la gente… '+A.f2+'\nSi muestro mis debilidades… '+A.f3},
   {t:'Nueva creencia',v:'«'+A.nueva+'» ('+A.cred+'/10)'},
   {t:'Experimento de 7 días',v:'Creencia a prueba: «'+frase(A)+'»\nPredicción de la antigua creencia: '+A.pred+'\nAcción: '+A.exper+' — '+A.conquien+'\nQué observar: '+A.observar+'\nResultado: por completar al terminar la semana'}
  ]});
  return N;
 }
};
}
