{
const $=id=>document.getElementById(id);
const ETAPAS=[
 {id:'encuadre',nombre:'Encuadre',sub:'Cómo llegas hoy',color:'#9fd9b4'},
 {id:'eleccion',nombre:'Elegir la figura',sub:'Alguien real, un personaje, un ancestro o un arquetipo',color:'#ffd27a'},
 {id:'cualidades',nombre:'Descubrir las cualidades',sub:'Lo que admiras y ya vive en ti',color:'#f6a99a'},
 {id:'modelado',nombre:'Probarte la figura',sub:'Cuerpo, creencias, lenguaje y ancla',color:'#ffc95c'},
 {id:'puente',nombre:'Puente a la vida real',sub:'Una situación concreta y un acto simbólico',color:'#a6d3e8'},
 {id:'cierre',nombre:'Cierre',sub:'Lo que te llevas',color:'#ffe09a'}
];
const PS=[[58,396,20],[104,385,17],[142,372,14],[170,359,12],[189,347,10],[202,335,8]];
$('pasos').innerHTML=PS.map(([x,y,r],k)=>'<ellipse class="paso" id="p'+k+'" cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+(r*.42).toFixed(1)+'"><title>'+ETAPAS[k].nombre+'</title></ellipse>').join('');
let f=-1,fin=false;
function paint(){
 PS.forEach((p,k)=>{const e=$('p'+k);e.classList.toggle('on',k===f);e.classList.toggle('done',k<f||fin)});
 const n=fin?6:Math.max(0,f);
 $('sol').style.transform='translateY('+(60-n*11)+'px)';
 $('halo').setAttribute('opacity',(f<0?0:0.15+n*0.13).toFixed(2));
 $('rayos').setAttribute('opacity',f>=3||fin?(fin?.9:.5):0);
 $('luzfig').setAttribute('opacity',fin?1:f>=3?0.35+(f-3)*0.2:0);
 $('where').textContent=f>=0?ETAPAS[f].nombre:'Al pie de la colina';
}
const AYUDA=[
 'Si estás en peligro ahora, llama a emergencias: 123 en Colombia. En otro país, tu número local (112 en Europa, 911 en gran parte de América).',
 'En Colombia: Línea 106 (salud mental) y Línea 192, opción 4 (Ministerio de Salud).',
 'Escríbele hoy a una persona de confianza y a Christian Carrera, y cuéntales cómo estás.'
];
const ARQ=['Inocente','Huérfano','Guerrero','Bienhechor','Buscador','Destructor','Amante','Creador','Gobernante','Mago','Sabio','Bufón'];

window.TOOL={
 id:'figura',titulo:'Figura referente',voz:'rounded',
 prompt:{{INSTRUCCIONES}},ayuda:AYUDA,etapas:ETAPAS.map(e=>({id:e.id,nombre:e.nombre})),
 notaEtapas:'Las etapas corresponden a las 6 etapas del proceso, en orden. Usa "escala" para el 1 a 10 del inicio y del final, "opciones" para los cuatro caminos de elección y otras elecciones claras, y "respiracion" cuando, en el modelado, invites a adoptar la postura y a revivir el estado deseado.',
 formatoResumen:'«Mi figura de referencia», «Cualidades que reconozco en mí», «Mi frase de poder», «Mi ancla», «Mi acto simbólico» (con cuándo) y «Cómo me sentía al empezar / al terminar (1–10)»',
 resumenTitulo:'Mi figura de referencia',resumenSub:'Guárdalo o llévalo a tu próxima sesión con Christian Carrera.',
 escalaMin:'Muy mal',escalaMax:'Muy bien',
 bienvenida:{titulo:'Lo que admiras ya vive en ti',texto:'Vas a elegir una figura que admiras (una persona real, un personaje, un ancestro o un arquetipo) para reconocer en ella cualidades que también te pertenecen y llevarlas a tu vida cotidiana. No se trata de parecerte a nadie, sino de activar lo tuyo.'},
 sonido:{notas:[130.81,196,261.63,329.63],onda:'triangle',filtro:1100,volumen:.42,campana:523.25},
 tarjeta:id=>{const e=ETAPAS.find(x=>x.id===id);return e?{titulo:e.nombre,sub:e.sub,color:e.color}:null},
 onEtapa(id){f=ETAPAS.findIndex(e=>e.id===id);paint()},
 onFin(){fin=true;paint()},
 reset(){f=-1;fin=false;paint()},
 guion({q,pick}){
  const N=[];
  const S=(t,o={})=>N.push({k:'say',t,...o});
  const ASK=(key,t,ph,o={})=>{S(t,o);N.push({k:'ask',key,ph,...o})};
  const E=id=>N.push({k:'etapa',id});
  const eco=['Gracias. Quédate un momento con eso.','Lo recibo tal como lo dices.','Bien. Nota cómo se siente al decirlo.'];
  const R=()=>N.push({k:'say',t:(A,i)=>pick(eco,i)});
  E('encuadre');
  S('Hola. Este ejercicio te ayuda a elegir una figura que admiras y a reconocer en ella cualidades que también son tuyas. No se trata de parecerte a alguien, sino de activar lo que ya vive en ti.');
  S('¿Cómo te sientes hoy, del 1 al 10?');
  N.push({k:'scale',key:'antes'});
  ASK('fortalecer','¿Qué te gustaría fortalecer en tu vida ahora mismo?','Me gustaría fortalecer…');R();
  E('eleccion');
  S('Hay cuatro caminos para elegir tu figura. ¿Cuál te llama?');
  N.push({k:'choice',key:'tipo',opts:[['Alguien real, conocido o cercano','real'],['Un personaje de un libro, película, mito o videojuego','personaje'],['Un ancestro de tu árbol familiar','ancestro'],['Un arquetipo','arquetipo']]});
  S('Estos son los doce arquetipos. Elige el que más resuene con lo que quieres fortalecer.',{when:A=>A.tipo==='arquetipo'});
  N.push({k:'choice',key:'arq',opts:ARQ.map(a=>[a,a]),when:A=>A.tipo==='arquetipo'});
  ASK('figura','¿Quién es tu figura? Dime su nombre o cómo la llamas.','Mi figura es…',{when:A=>A.tipo!=='arquetipo'});
  ASK('quien','Cuéntame un poco de ella: ¿qué sabes de su historia?','Es alguien que…',{when:A=>A.tipo!=='arquetipo'});
  E('cualidades');
  ASK('admira','¿Qué es lo que más admiras de tu figura?','Admiro…');R();
  ASK('momento','¿Recuerdas un momento concreto en que mostró esa cualidad? ¿Qué hizo?','Recuerdo cuando…');R();
  ASK('cuerpo','¿Qué sientes en el cuerpo al imaginarla actuando así?','Siento…');R();
  ASK('propio','¿En qué momento de tu vida has mostrado, aunque sea un poco, algo parecido?','Una vez yo…');
  S('Eso que admiras afuera es una cualidad tuya que todavía no has vivido del todo. La figura te muestra un camino; no es una vara para medirte.');
  ASK('cualidades','Si lo resumes en dos o tres palabras, ¿qué cualidades reconoces ahora también en ti?','Por ejemplo: valentía, calma, claridad');
  E('modelado');
  ASK('postura','Vamos a «probarte» la figura. ¿Cómo se para? ¿Cómo respira, cómo mira?','Se para…');
  S('Adopta esa postura ahora, unos segundos. Respira como respira tu figura y nota qué cambia en ti.');
  N.push({k:'breath',n:2});
  ASK('creencias','¿Qué crees que esta figura piensa de sí misma y de los retos?','Piensa que…');
  ASK('frase','¿Qué se diría a sí misma en un momento difícil? Escríbelo como una frase breve en primera persona, que puedas usar tú.','Por ejemplo: «Puedo con esto, paso a paso»');
  S(A=>'«'+q(A.frase,100)+'». Esa es tu frase de poder.');
  S('Ahora elige un gesto sencillo que sirva de ancla mientras revives ese estado.');
  N.push({k:'choice',key:'ancla',opts:[['Tocar el pulgar con dos dedos','Tocar el pulgar con dos dedos'],['Mano en el pecho','Mano en el pecho'],['Apretar suavemente el puño','Apretar suavemente el puño']]});
  S(A=>'Haz el gesto («'+A.ancla.toLowerCase()+'») mientras revives el estado de tu figura y dices tu frase por dentro. Suelta. Repítelo tres veces.');
  N.push({k:'choice',key:'anclado',opts:[['Listo, lo hice tres veces','si']]});
  E('puente');
  ASK('situacion','Piensa en una situación concreta de la próxima semana donde quieras usar esa cualidad. ¿Cuál es?','La situación es…');
  ASK('comofig','¿Cómo la enfrentaría tu figura?','La enfrentaría…');
  ASK('comoyo','¿Y cómo lo harías tú, con esa misma fuerza pero a tu manera?','Yo lo haría…');
  S('Ahora acordemos un acto pequeño y simbólico: seguro, sin daño a nadie y que puedas hacer en menos de un día. Por ejemplo: llevar contigo un objeto que represente la cualidad, escribirle una carta a tu figura agradeciéndole lo que te enseña, o caminar con su postura durante 10 minutos.');
  ASK('acto','¿Cuál será tu acto simbólico?','Mi acto será…');
  ASK('cuando','¿Cuándo lo vas a hacer?','El…');
  E('cierre');
  S('¿Cómo te sientes ahora, del 1 al 10?');
  N.push({k:'scale',key:'despues'});
  S(A=>'Empezaste en '+A.antes+' y ahora estás en '+A.despues+'. Gracias por este encuentro contigo. Puedes comentar esta experiencia con Christian Carrera en tu próxima sesión.');
  N.push({k:'sum',items:A=>[
   {t:'Mi figura de referencia',v:A.tipo==='arquetipo'?'El arquetipo del '+A.arq:A.figura},
   {t:'Lo que quiero fortalecer',v:A.fortalecer},
   {t:'Cualidades que reconozco en mí',v:A.cualidades},
   {t:'Mi frase de poder',v:'«'+A.frase+'»'},
   {t:'Mi ancla',v:A.ancla},
   {t:'Mi situación de la semana',v:A.situacion+'\nA mi manera: '+A.comoyo},
   {t:'Mi acto simbólico',v:A.acto+' ('+A.cuando+')'},
   {t:'Cómo me sentía al empezar / al terminar',v:A.antes+' → '+A.despues}
  ]});
  return N;
 }
};
}
