import {validateStep,recommend,buildBrief,buildEmailLink,buildGmailLink,buildWhatsAppLink,buildContactLinks,validateContact} from './recommendation.mjs?v=20261214';

const $=(selector,root=document)=>root.querySelector(selector);
const $$=(selector,root=document)=>[...root.querySelectorAll(selector)];
const isMobileDevice=Boolean(navigator.userAgentData?.mobile)||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent||'');
$$('[data-whatsapp-auto]').forEach(link=>link.setAttribute('href',buildWhatsAppLink(isMobileDevice)));
$('#copy-whatsapp').addEventListener('click',async()=>{
  try{
    await navigator.clipboard.writeText('+5491163787552');
    $('#whatsapp-copy-status').textContent='Número copiado: +54 9 11 6378-7552';
    $('#whatsapp-number-fallback').hidden=true;
  }catch{
    $('#whatsapp-number-fallback').hidden=false;
    const input=$('#whatsapp-number');input.focus();input.select?.();
    $('#whatsapp-copy-status').textContent='Seleccioná y copiá el número para abrirlo en WhatsApp.';
  }
});
// Compare any pair without creating a separate table or duplicating prices.
$('.comparison-controls').hidden=false;
$('#compare-plans').addEventListener('change',event=>{
  const selected=event.target.value;
  const columns=selected==='all'?[1,2,3]:selected.split(',').map(Number);
  const table=$('#plans-comparison');
  table.classList.toggle('comparison-pair',selected!=='all');
  $$('tr',table).forEach(row=>[...row.children].forEach((cell,index)=>{cell.hidden=index>0&&!columns.includes(index);}));
  const names=columns.map(index=>$$('thead th',table)[index].textContent);
  $('#comparison-status').textContent=`Comparando: ${names.join(' y ')}.`;
});
const form=$('#brief-form');
let step=0,latestData=null,latestResult=null;
const readData=()=>{const d=new FormData(form);return {brand:String(d.get('brand')||'').trim(),sector:d.get('sector'),goal:d.get('goal'),channels:d.getAll('channels'),stage:d.get('stage'),location:String(d.get('location')||'').trim(),budget:d.get('budget'),details:String(d.get('details')||'').trim()};};
function closeMenu(){ $('#mobile-nav').hidden=true;$('#menu-toggle').setAttribute('aria-expanded','false');$('#menu-toggle').setAttribute('aria-label','Abrir menú'); }
$('#menu-toggle').addEventListener('click',()=>{const open=$('#menu-toggle').getAttribute('aria-expanded')!=='true';$('#mobile-nav').hidden=!open;$('#menu-toggle').setAttribute('aria-expanded',String(open));$('#menu-toggle').setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');});
$$('#mobile-nav a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#mobile-nav').hidden){closeMenu();$('#menu-toggle').focus();}});
document.addEventListener('click',e=>{if(!$('.header').contains(e.target))closeMenu();});
window.addEventListener('resize',()=>{if(window.innerWidth>800)closeMenu();});

$$('[data-filter]').forEach(button=>button.addEventListener('click',()=>{
  const filter=button.dataset.filter;
  $$('[data-filter]').forEach(b=>{const active=b===button;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
  let count=0;$$('[data-category]').forEach(card=>{card.hidden=filter!=='all'&&card.dataset.category!==filter;if(!card.hidden)count++;});
  $('#filter-status').textContent=`${count} ${count===1?'concepto disponible':'conceptos disponibles'}`;
}));

const projects={
  social:{title:'Una marca con voz propia.',lead:'Un sistema de contenido que se reconoce incluso antes de leer el nombre de la marca.',challenge:'Dejar de publicar piezas sueltas y construir una presencia consistente.',idea:'Una dirección gráfica clara, mensajes con personalidad y piezas adaptadas al ritmo de las redes.',metrics:'Alcance, interacciones relevantes, guardados, visitas al perfil y acciones según el objetivo.'},
  ads:{title:'Atención con dirección.',lead:'Una idea creativa que invita a dar el siguiente paso.',challenge:'Transformar la atención inicial en una acción que tenga sentido para el negocio.',idea:'Anuncios con un mensaje directo, formatos adecuados y variantes para probar qué conecta mejor con la audiencia.',metrics:'Clics, costo por resultado, consultas calificadas y conversiones cuando exista medición configurada.'},
  ooh:{title:'De la idea a la calle.',lead:'Un mensaje simple. Una presencia que no pasa de largo.',challenge:'Hacer visible una marca en los recorridos cotidianos de su público.',idea:'Un concepto de alto contraste, lectura rápida y adaptación a formatos urbanos. La ubicación forma parte de la idea.',metrics:'Presencia por zona y período. Cuando el soporte lo permita, se pueden sumar QR o enlaces específicos para explorar respuestas.'}
};
const dialog=$('#project-dialog');let lastProjectTrigger=null;
$$('[data-project]').forEach(button=>button.addEventListener('click',()=>{lastProjectTrigger=button;const p=projects[button.dataset.project];$('#dialog-title').textContent=p.title;$('#dialog-lead').textContent=p.lead;$('#dialog-challenge').textContent=p.challenge;$('#dialog-idea').textContent=p.idea;$('#dialog-metrics').textContent=p.metrics;$('#dialog-cta').dataset.plan=button.dataset.project;dialog.showModal();}));
$('#dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
dialog.addEventListener('close',()=>lastProjectTrigger?.focus());

function controlsFor(field){return $$(`[name="${field}"]`,form);}
function clearError(field){const p=$(`#${field}-error`);if(p){p.hidden=true;p.textContent='';}controlsFor(field).forEach(el=>{el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby');});}
function clearErrors(){['brand','sector','goal','channels','stage','location','budget'].forEach(clearError);$('#form-status').textContent='';}
function showErrors(errors){errors.forEach(({field,message})=>{const p=$(`#${field}-error`);p.textContent=message;p.hidden=false;controlsFor(field).forEach(el=>{el.setAttribute('aria-invalid','true');el.setAttribute('aria-describedby',p.id);});});$('#form-status').textContent='Revisá los campos indicados para continuar.';controlsFor(errors[0].field)[0]?.focus();}
function updateLocation(){const ooh=$('[name="channels"][value="ooh"]').checked;$('#location-field').hidden=!ooh;$('#location').required=ooh;if(!ooh)clearError('location');}
form.addEventListener('input',e=>{if(e.target.name)clearError(e.target.name);});
form.addEventListener('change',e=>{if(e.target.name)clearError(e.target.name);if(e.target.name==='channels')updateLocation();});
function showStep(next,{focus=true}={}){
  step=next;$$('[data-step]').forEach(el=>{el.hidden=Number(el.dataset.step)!==step;});
  $$('[data-marker]').forEach(el=>{const n=Number(el.dataset.marker);el.classList.toggle('active',n===step);el.classList.toggle('done',n<step);if(n===step)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');});
  $('#back-button').hidden=step===0;
  const button=$('#next-button');button.replaceChildren(document.createTextNode(step===2?'Ver mi recomendación ':'Continuar '));const arrow=document.createElement('span');arrow.setAttribute('aria-hidden','true');arrow.textContent='↗';button.append(arrow);
  if(focus)$(`[data-step="${step}"] h3`).focus();
}
function showResult(data){
  latestData=data;latestResult=recommend(data);
  const r=latestResult;
  $('#email-brief').href=buildEmailLink(data,r);
  $('#gmail-brief').href=buildGmailLink(data,r);
  $('#whatsapp-brief').setAttribute('href',buildWhatsAppLink(isMobileDevice,buildBrief(data,r)));
  $('#result-brand').replaceChildren(document.createTextNode('Una idea para '));const brand=document.createElement('strong');brand.textContent=data.brand;$('#result-brand').append(brand);
  $('#result-title').textContent=r.title;$('#result-description').textContent=r.description;
  const price=document.createElement('strong');price.textContent=r.price;const note=document.createElement('small');note.textContent=r.priceNote;$('#result-price').replaceChildren(price,note);
  $('#result-includes').replaceChildren(...r.includes.map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));
  $('#result-reason').textContent=r.reason;$('#result-caveat').textContent=r.caveat;$('#copy-status').textContent='';
  $('#wizard-area').hidden=true;$('#result-area').hidden=false;$('#result-title').focus({preventScroll:true});
  $('#form-shell').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
}
form.addEventListener('submit',event=>{event.preventDefault();clearErrors();const data=readData();const errors=validateStep(data,step);if(errors.length){showErrors(errors);return;}if(step<2){showStep(step+1);return;}
  for(let previous=0;previous<2;previous++){const earlier=validateStep(data,previous);if(earlier.length){showStep(previous);showErrors(earlier);return;}}
  showResult(data);
});
$('#back-button').addEventListener('click',()=>{clearErrors();showStep(Math.max(0,step-1));});
$('#edit-answers').addEventListener('click',()=>{$('#result-area').hidden=true;$('#wizard-area').hidden=false;clearErrors();showStep(0);});

const planDefaults={social:{channels:['social'],goal:'presence'},ads:{channels:['ads'],goal:'leads'},ooh:{channels:['ooh'],goal:'visibility'},inicial:{channels:['social'],goal:'presence',budget:'400600'},crecimiento:{channels:['social','ads'],goal:'leads',budget:'6001000'},potenciar:{channels:['social','ads'],goal:'integral',budget:'8501000'},integral:{channels:['social','ads','ooh'],goal:'integral'}};
document.addEventListener('click',e=>{const link=e.target.closest('[data-plan]');if(!link)return;const defaults=planDefaults[link.dataset.plan];if(!defaults)return;
  $$('[name="channels"]',form).forEach(el=>{el.checked=defaults.channels.includes(el.value);});
  $$('[name="goal"]',form).forEach(el=>{el.checked=el.value===defaults.goal;});
  $$('[name="budget"]',form).forEach(el=>{el.checked=el.value===(defaults.budget||'');});
  if(dialog.open)dialog.close();closeMenu();updateLocation();clearErrors();$('#result-area').hidden=true;$('#wizard-area').hidden=false;showStep(0,{focus:false});
  // Anchor navigation scrolls to the form; defer keyboard focus until after it.
  setTimeout(()=>$('#brand').focus({preventScroll:true}),0);
});
$('#download-brief').addEventListener('click',()=>{
  if(!latestData||!latestResult)return;
  const blob=new Blob(['\uFEFF',buildBrief(latestData,latestResult)],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='TEMPLE_by_EM_Mi_Brief.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
$('#copy-brief').addEventListener('click',async()=>{
  if(!latestData||!latestResult)return;
  const text=buildBrief(latestData,latestResult);let copied=false;
  try{await navigator.clipboard.writeText(text);copied=true;}catch{
    const area=document.createElement('textarea');area.value=text;area.style.cssText='position:fixed;left:-9999px;top:0';area.setAttribute('aria-label','Resumen de tu brief');document.body.append(area);area.select();try{copied=document.execCommand('copy');}catch{}area.remove();$('#copy-brief').focus({preventScroll:true});
  }
  $('#copy-status').textContent=copied?'Resumen copiado. Ya podés compartirlo.':'No se pudo copiar automáticamente. Podés descargar tu brief.';
});
showStep(0,{focus:false});updateLocation();

// Quick contact: prepare a message; the visitor explicitly sends it in their chosen app.
const contactForm=$('#contact-form');
const contactResult=$('#contact-result');
contactForm.noValidate=true;
const contactFields=['name','brand','email','plan','message'];
function clearContactError(field){
  const input=$('#contact-'+field),error=$('#contact-'+field+'-error');
  if(!input||!error)return;
  input.removeAttribute('aria-invalid');input.removeAttribute('aria-describedby');
  error.hidden=true;error.textContent='';
}
contactForm.addEventListener('input',event=>{
  clearContactError(event.target.id.replace('contact-',''));$('#contact-status').textContent='';
});
contactForm.addEventListener('change',event=>clearContactError(event.target.id.replace('contact-','')));
let preparedContact=null;
function resetPreparedContact(){
  preparedContact=null;contactResult.hidden=true;$('#contact-copy-status').textContent='';
}
contactForm.addEventListener('input',resetPreparedContact);
contactForm.addEventListener('change',resetPreparedContact);
document.addEventListener('click',event=>{
  const cta=event.target.closest('[data-contact-plan]');
  if(!cta)return;
  const select=$('#contact-plan');
  for(const option of select.querySelectorAll("option"))option.selected=false;
  const chosen=[...select.querySelectorAll("option")].find(option=>option.value===cta.dataset.contactPlan);
  if(chosen)chosen.selected=true;
  resetPreparedContact();clearContactError('plan');closeMenu();
  setTimeout(()=>$('#contact-name').focus({preventScroll:true}),0);
});
contactForm.addEventListener('submit',event=>{
  event.preventDefault();
  resetPreparedContact();contactFields.forEach(clearContactError);
  const values=new FormData(contactForm);
  const data={name:values.get('contactName'),brand:values.get('contactBrand'),email:values.get('contactEmail'),phone:values.get('contactPhone'),plan:values.get('contactPlan')||$('#contact-plan').value,message:values.get('contactMessage')};
  const errors=validateContact(data);
  if(errors.length){
    for(const {field,message} of errors){
      const input=$('#contact-'+field),error=$('#contact-'+field+'-error');
      input.setAttribute('aria-invalid','true');input.setAttribute('aria-describedby',error.id);
      error.textContent=message;error.hidden=false;
    }
    $('#contact-status').textContent='Revisá los campos indicados para preparar tu consulta.';
    $('#contact-'+errors[0].field).focus();return;
  }
  $('#contact-status').textContent='';
  preparedContact=buildContactLinks(data,isMobileDevice);
  $('#contact-send-wa').setAttribute('href',preparedContact.whatsapp);
  $('#contact-send-gmail').setAttribute('href',preparedContact.gmail);
  $('#contact-send-mail').setAttribute('href',preparedContact.mailto);
  contactResult.hidden=false;contactResult.focus({preventScroll:true});
  contactResult.scrollIntoView({block:'nearest',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
});
$('#contact-copy').addEventListener('click',async()=>{
  if(!preparedContact)return;
  try{await navigator.clipboard.writeText(preparedContact.body);$('#contact-copy-status').textContent='Mensaje copiado. Podés pegarlo en tu aplicación de contacto.';}
  catch{$('#contact-copy-status').textContent='No se pudo copiar. Podés usar WhatsApp o correo para abrir tu mensaje.';}
});
