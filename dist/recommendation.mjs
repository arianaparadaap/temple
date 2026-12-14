export const labels = Object.freeze({
  goal: { presence:'Construir mi presencia', leads:'Generar consultas o ventas', visibility:'Ganar visibilidad', integral:'Conectar todos mis canales' },
  channels: { social:'Redes sociales', ads:'Paid media', ooh:'Vía pública' },
  stage: { new:'Estoy empezando', growing:'Ya estoy activo/a y quiero crecer', established:'Busco renovar o integrar mi comunicación' },
  sector: { commerce:'Comercio / E-commerce', food:'Gastronomía', beauty:'Belleza / Bienestar', services:'Servicios profesionales', b2b:'Empresas / B2B', other:'Otro rubro' },
  budget: { under400:'Menos de $400.000 ARS', '400600':'$400.000 a menos de $600.000 ARS', '6001000':'$600.000 a menos de $850.000 ARS', '8501000':'$850.000 a $1.000.000 ARS', '1000plus':'Más de $1.000.000 ARS', unsure:'Necesito orientación' }
});
const isOption=(group,value)=>Object.hasOwn(labels[group],value);
export function validateStep(data,step) {
  const errors=[];
  if(step===0){
    if(!data.brand?.trim()) errors.push({field:'brand',message:'Escribí el nombre de tu marca o proyecto.'});
    if(!isOption('sector',data.sector)) errors.push({field:'sector',message:'Elegí el rubro de tu marca.'});
    if(!isOption('goal',data.goal)) errors.push({field:'goal',message:'Elegí el objetivo que más te representa.'});
  }
  if(step===1){
    if(!data.channels?.length || data.channels.some(c=>!isOption('channels',c))) errors.push({field:'channels',message:'Elegí al menos un servicio para poder orientarte.'});
    if(!isOption('stage',data.stage)) errors.push({field:'stage',message:'Contanos en qué momento está tu marca.'});
    if(data.channels?.includes('ooh')&&!data.location?.trim()) errors.push({field:'location',message:'Indicá una ciudad o zona para pensar tu campaña de vía pública.'});
  }
  if(step===2&&!isOption('budget',data.budget)) errors.push({field:'budget',message:'Elegí un rango o la opción «Necesito que me orienten».'});
  return errors;
}
export function recommend(data){
  const channels=[...new Set(data.channels)];
  const social=channels.includes('social'),ads=channels.includes('ads'),ooh=channels.includes('ooh');
  const constrained=['under400','400600'].includes(data.budget);
  let result;
  if(ooh){
    result={key:channels.length>1?'integral':'ooh',title:channels.length>1?'Impacto 360':'Vía pública a medida',description:channels.length>1?'Una propuesta que conecte los canales que elegiste con una misma idea creativa.':'Una campaña pensada según tu zona, tu audiencia y el formato adecuado.',price:'Cotización personalizada',priceNote:'El alcance y los espacios se definen según ubicación, duración y disponibilidad.',includes:[...(social?['Estrategia y contenido para redes sociales']:[]),...(ads?['Plan de campañas en plataformas digitales']:[]),'Planificación de vía pública y selección de formatos','Concepto creativo y adaptación a los soportes elegidos'],caveat:'La contratación de espacios y la producción se cotizan por separado. Las ubicaciones y fechas requieren confirmación.'};
    if(constrained)result.caveat+=' Con tu rango de inversión, conviene priorizar una zona o una primera activación y ajustar el alcance.';
  } else if(social&&ads){
    if(constrained){
      result={key:'focused',title:'Un arranque con foco',description:'Contenido y pauta son una buena combinación. Para cuidar tu inversión, proponemos definir primero qué canal y objetivo priorizar.',price:'Alcance a medida',priceNote:'El combo Crecimiento tiene una referencia de $600.000 ARS/mes, por encima del rango que elegiste.',includes:['Diagnóstico y selección de un objetivo prioritario','Propuesta de contenido o campaña inicial según el foco','Alcance y entregables ajustados al presupuesto'],caveat:'Esto requiere una cotización específica. No implica que el combo Crecimiento completo esté incluido en tu presupuesto. La inversión publicitaria se agrega por separado.'};
    } else if(['8501000','1000plus'].includes(data.budget)){
      result={key:'potenciar',title:'Potenciá tu marca',description:'Una estrategia integral para amplificar tu presencia y captar clientes con contenido, búsqueda y pauta.',price:'$850.000 ARS / mes',priceNote:'Honorarios mensuales de referencia, sujetos a confirmación.',includes:['Hasta 3 redes sociales','16 publicaciones, 20 historias y hasta 6 reels editados','Meta Ads y Google Ads: segmentación, captación y remarketing','Optimización semanal, informe y reunión mensual'],caveat:'No incluye inversión publicitaria ni producción de fotos o videos. Vía pública se cotiza por separado.'};
    } else {
      result={key:'crecimiento',title:'Combo Crecimiento',description:'Contenido con identidad y anuncios con dirección para acompañar el crecimiento de tu marca.',price:'$600.000 ARS / mes',priceNote:'Honorarios mensuales de referencia, sujetos a confirmación del alcance.',includes:['Hasta 2 redes sociales','12 publicaciones, 12 historias y hasta 4 reels editados','Estrategia y gestión de Meta Ads','Optimización semanal e informe mensual'],caveat:'La inversión en anuncios y la producción especial no están incluidas. Si necesitás Google Ads, su gestión se define en una cotización específica.'};
    }
  } else if(ads){
    result={key:'ads',title:'Paid media a medida',description:'Un plan de campañas centrado en tu objetivo, con creatividad y optimización continua.',price:'Meta Ads: USD 200 o 350 / mes',priceNote:'Hasta 2 o 4 anuncios activos respectivamente, contratación mínima de 3 meses.',includes:['Definición del objetivo y las audiencias','Configuración de cuenta y estructura de campaña','Gestión de anuncios y seguimiento semanal','Optimización y reporte mensual de resultados'],caveat:'La inversión en plataformas se abona por separado. Google Ads independiente y otros alcances se cotizan a medida.'};
    if(data.budget==='under400')result.caveat+=' Para empezar, sugerimos concentrar la gestión en un objetivo y una plataforma.';
  } else if(social&&data.budget==='under400'){
    result={key:'social-custom',title:'Redes con un foco claro',description:'Una primera etapa de contenido con alcance acotado para ordenar tu presencia de marca.',price:'Alcance a medida',priceNote:'El combo Inicial tiene una referencia de $400.000 ARS/mes, por encima del rango que elegiste.',includes:['Priorización de una red y un objetivo','Propuesta de contenido ajustada al alcance','Definición de piezas y frecuencia antes de empezar'],caveat:'Requiere una cotización personalizada; no implica que el combo Inicial completo esté disponible por debajo de su valor de referencia.'};
  } else {
    result={key:'inicial',title:'Combo Inicial',description:'Una base consistente para que tus redes comuniquen quién sos y por qué elegirte.',price:'$400.000 ARS / mes',priceNote:'Honorarios mensuales de referencia, sujetos a confirmación del alcance.',includes:['Gestión de 1 red social','8 publicaciones y 8 historias por mes','Diseño, redacción y programación','Comunidad básica e informe mensual'],caveat:'No incluye campañas publicitarias ni inversión en anuncios. Los detalles se confirman en la propuesta final.'};
  }
  const stageReason={new:'Como estás empezando, el primer paso es construir una base clara y priorizar.',growing:'Como tu marca ya está activa, proponemos revisar lo que funciona y enfocar el siguiente paso.',established:'Para renovar tu comunicación, conviene alinear los mensajes y los canales con una dirección común.'}[data.stage];
  const goalReason={presence:'Tu foco está en construir presencia: la consistencia y una voz propia son el punto de partida.',leads:'Tu foco está en consultas o ventas: sugerimos definir una acción de conversión y medir su calidad.',visibility:'Tu foco está en visibilidad: priorizamos un mensaje reconocible y los puntos de contacto adecuados.',integral:'Tu foco está en integrar canales: cada pieza debería responder a una misma estrategia.'}[data.goal];
  result.reason=`${goalReason} ${stageReason}${ooh?` Para vía pública, la propuesta se ajustará a ${data.location.trim()}.`:''}`;
  if(data.goal==='leads'&&!ads)result.caveat+=' Para acelerar la captación, podemos evaluar paid media como una etapa adicional; no está incluido en esta selección.';
  if(data.budget==='unsure')result.caveat+=' Como todavía estás definiendo tu presupuesto, este valor o alcance es solo un punto de conversación.';
  return result;
}
export function buildBrief(data,result){
  return [
    'TEMPLE by EM · BRIEF Y RECOMENDACIÓN ORIENTATIVA', '',
    `Marca: ${data.brand.trim()}`, `Rubro: ${labels.sector[data.sector]}`,
    `Objetivo: ${labels.goal[data.goal]}`, `Servicios elegidos: ${data.channels.map(c=>labels.channels[c]).join(', ')}`,
    `Momento de la marca: ${labels.stage[data.stage]}`, `Presupuesto mensual de gestión: ${labels.budget[data.budget]}`,
    ...(data.channels.includes('ooh')?[`Ciudad o zona: ${data.location.trim()}`]:[]),
    ...(data.details?.trim()?['',`Contexto adicional: ${data.details.trim()}`]:[]), '',
    `PROPUESTA SUGERIDA: ${result.title}`,result.description,result.price,result.priceNote,'',
    'ENFOQUE PROPUESTO',...result.includes.map(i=>`• ${i}`),'','POR QUÉ ESTA PROPUESTA',result.reason,'',
    'A TENER EN CUENTA',result.caveat,'',
    'Esta recomendación es orientativa y no vinculante. Los valores, entregables y tiempos se confirman mediante una propuesta personalizada. La inversión en medios y los espacios de vía pública se cotizan por separado.',
    'Este brief se generó en tu navegador. El sitio no envía consultas automáticamente ni guarda tus respuestas. Podés compartirlo por email a templebyem@gmail.com. Instagram: https://www.instagram.com/templebyem/.'
  ].join('\n');
}
export function buildEmailLink(data,result){
  const singleLine=value=>String(value||'').replace(/[\r\n]+/g,' ').trim();
  const subject=`Consulta web · ${singleLine(data.brand).slice(0,70)}`;
  const body=[
    'Hola, TEMPLE by EM. Me gustaría conversar sobre una propuesta para mi marca.', '',
    `Marca: ${singleLine(data.brand).slice(0,100)}`,
    `Rubro: ${labels.sector[data.sector]}`,
    `Objetivo: ${labels.goal[data.goal]}`,
    `Servicios: ${data.channels.map(c=>labels.channels[c]).join(', ')}`,
    `Momento: ${labels.stage[data.stage]}`,
    `Presupuesto mensual de gestión: ${labels.budget[data.budget]}`,
    ...(data.channels.includes('ooh')?[`Zona: ${singleLine(data.location).slice(0,150)}`]:[]),
    ...(data.details?.trim()?[`Contexto: ${singleLine(data.details).slice(0,250)}${data.details.trim().length>250?'… (más detalle en mi brief)':''}`]:[]), '',
    `Recomendación orientativa: ${result.title}`,
    `Referencia: ${result.price}`,
    'Quisiera confirmar alcance, entregables y presupuesto final. Entiendo que la inversión en medios y espacios se cotiza por separado.'
  ].join('\n');
  return `mailto:templebyem@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
export function buildGmailLink(data,result){
  const email=new URL(buildEmailLink(data,result));
  const query=new URLSearchParams({view:'cm',fs:'1',to:'templebyem@gmail.com',su:email.searchParams.get('subject'),body:email.searchParams.get('body')});
  return `https://mail.google.com/mail/?${query.toString()}`;
}
export function buildWhatsAppLink(mobile=false,message='Hola, TEMPLE by EM. Quiero consultar por sus servicios.'){
  const query=new URLSearchParams({phone:'5491163787552',text:message});
  return `${mobile?'https://api.whatsapp.com/send/':'https://web.whatsapp.com/send'}?${query.toString()}`;
}

export function validateContact(data){
  const errors=[];
  const required={name:'Completá tu nombre.',brand:'Completá el nombre de tu marca.',email:'Completá tu email.',plan:'Elegí un servicio o plan.',message:'Contanos qué te gustaría lograr.'};
  for(const [field,message] of Object.entries(required)){
    if(!String(data[field]||'').trim())errors.push({field,message});
  }
  if(String(data.email||'').trim()&&!/^[^\s@]+@[^\s@]+$/.test(String(data.email).trim()))errors.push({field:'email',message:'Revisá el email. Por ejemplo: hola@tumarca.com.'});
  return errors;
}

export function buildContactLinks(data,mobile=false){
  const tidy=(v,max)=>String(v||'').trim().slice(0,max);
  const name=tidy(data.name,100),brand=tidy(data.brand,100),email=tidy(data.email,180),phone=tidy(data.phone,40),plan=tidy(data.plan,100),message=tidy(data.message,700);
  const subject=`Consulta TEMPLE by EM · ${brand.replace(/[\r\n]+/g,' ').slice(0,70)}`;
  const body=[
    '¡Hola, TEMPLE by EM! Me gustaría solicitar una propuesta.', '',
    `Nombre: ${name}`,`Marca: ${brand}`,`Email: ${email}`,
    ...(phone?[`Teléfono: ${phone}`]:[]),
    `Me interesa: ${plan}`,'',`Objetivo: ${message}`
  ].join('\n');
  const wa=new URLSearchParams({phone:'5491163787552',text:body});
  const gmail=new URLSearchParams({view:'cm',fs:'1',to:'templebyem@gmail.com',su:subject,body});
  return {body,whatsapp:`${mobile?'https://api.whatsapp.com/send/':'https://web.whatsapp.com/send'}?${wa}`,gmail:`https://mail.google.com/mail/?${gmail}`,mailto:`mailto:templebyem@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`};
}
