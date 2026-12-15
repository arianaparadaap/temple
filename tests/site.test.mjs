import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseHTML} from 'linkedom';
import {recommend,validateStep,buildBrief,buildEmailLink,buildGmailLink,buildWhatsAppLink,buildContactLinks,validateContact,labels} from '../dist/recommendation.mjs';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'../dist');
const html=readFileSync(resolve(root,'index.html'),'utf8');
const base={brand:'Marca de prueba',sector:'commerce',goal:'presence',channels:['social'],stage:'growing',location:'CABA',budget:'400600',details:''};

test('La navegación, los recursos y las etiquetas apuntan a elementos existentes',()=>{
  const {document}=parseHTML(html);
  const ids=[...document.querySelectorAll('[id]')].map(el=>el.id);
  assert.equal(new Set(ids).size,ids.length,'IDs duplicados');
  for(const a of document.querySelectorAll('a[href^="#"]'))assert.ok(document.getElementById(a.getAttribute('href').slice(1)),a.outerHTML);
  for(const el of document.querySelectorAll('[src],link[href]')){
    const path=el.getAttribute('src')||el.getAttribute('href');
    assert.ok(existsSync(resolve(root,path.split('?')[0])),`Recurso ausente: ${path}`);
  }
  for(const label of document.querySelectorAll('label[for]'))assert.ok(document.getElementById(label.getAttribute('for')));
  for(const input of document.querySelectorAll('input[type=radio],input[type=checkbox]'))assert.ok(input.closest('label'),'Control sin etiqueta');
  assert.equal(document.querySelector('html').lang,'es-AR');
  assert.equal(document.querySelector('meta[name=robots]').content,'noindex, nofollow');
  assert.ok(document.querySelectorAll('a[href="mailto:templebyem@gmail.com"]').length>=3);
  assert.equal(document.querySelector('title').textContent,'TEMPLE by EM — Tu marca merece hacerse ver.');
  for(const a of document.querySelectorAll('a[href^="https://mail.google.com/"]')){
    const link=new URL(a.getAttribute('href'));assert.equal(link.searchParams.get('to'),'templebyem@gmail.com');assert.equal(a.target,'_blank');assert.ok(a.rel.includes('noopener'));
  }
  const instagram=[...document.querySelectorAll('a[href="https://www.instagram.com/templebyem/"]')];
  assert.ok(instagram.length>=3);
  for(const a of instagram){assert.equal(a.target,'_blank');assert.ok(a.rel.includes('noopener'));}
  assert.equal(document.querySelectorAll('[data-whatsapp-auto]').length,3);
  for(const a of document.querySelectorAll('a[href^="https://web.whatsapp.com/"],a[href^="https://api.whatsapp.com/"]')){
    const link=new URL(a.getAttribute('href'));assert.equal(link.searchParams.get('phone'),'5491163787552');assert.equal(a.target,'_blank');assert.ok(a.rel.includes('noopener'));
  }
  const css=readFileSync(resolve(root,'styles.css'),'utf8');
  const style=document.createElement('style');style.textContent=css;document.head.append(style);
  assert.ok(style.sheet.cssRules.length>200,'La hoja de estilos se debe poder analizar');
  for(const match of css.matchAll(/url\('([^']+)'\)/g))assert.ok(existsSync(resolve(root,match[1])));
  for(const breakpoint of ['1100','800','480'])assert.ok(css.includes(`max-width:${breakpoint}px`));
  assert.ok(css.includes('prefers-reduced-motion:reduce'));
});

test('504 combinaciones válidas generan propuestas completas y briefs coherentes',()=>{
  let count=0;
  for(let mask=1;mask<8;mask++)for(const goal of Object.keys(labels.goal))for(const stage of Object.keys(labels.stage))for(const budget of Object.keys(labels.budget)){
    const channels=['social','ads','ooh'].filter((_,i)=>mask&(1<<i));
    const d={...base,channels,goal,stage,budget};
    for(let step=0;step<3;step++)assert.deepEqual(validateStep(d,step),[]);
    const r=recommend(d);assert.ok(r.title&&r.description&&r.price&&r.reason&&r.includes.length);
    const brief=buildBrief(d,r);assert.ok(brief.includes(d.brand));assert.ok(brief.includes(r.title));assert.ok(brief.includes(labels.budget[budget]));
    const email=new URL(buildEmailLink(d,r));assert.equal(email.pathname,'templebyem@gmail.com');assert.ok(email.searchParams.get('body').includes(r.title));assert.ok(email.searchParams.get('body').includes(labels.budget[budget]));
    const gmail=new URL(buildGmailLink(d,r));assert.equal(gmail.origin,'https://mail.google.com');assert.equal(gmail.pathname,'/mail/');assert.equal(gmail.searchParams.get('to'),'templebyem@gmail.com');assert.equal(gmail.searchParams.get('su'),email.searchParams.get('subject'));assert.equal(gmail.searchParams.get('body'),email.searchParams.get('body'));
    if(channels.includes('ooh'))assert.ok(brief.includes('Ciudad o zona: CABA'));
    else assert.ok(!brief.includes('Ciudad o zona:'));
    count++;
  }
  assert.equal(count,504);
});

test('Las recomendaciones respetan canales y límites de presupuesto',()=>{
  assert.equal(recommend(base).key,'inicial');
  assert.equal(recommend({...base,budget:'under400'}).key,'social-custom');
  assert.equal(recommend({...base,channels:['social','ads']}).key,'focused');
  assert.equal(recommend({...base,channels:['social','ads'],budget:'6001000'}).key,'crecimiento');
  assert.equal(recommend({...base,channels:['social','ads'],budget:'8501000'}).key,'potenciar');
  assert.equal(recommend({...base,channels:['ads']}).key,'ads');
  assert.equal(recommend({...base,channels:['ooh']}).key,'ooh');
  assert.equal(recommend({...base,channels:['social','ooh']}).key,'integral');
  assert.ok(recommend({...base,goal:'leads'}).caveat.includes('no está incluido'));
  assert.ok(recommend({...base,budget:'unsure'}).caveat.includes('punto de conversación'));
  assert.deepEqual(validateStep({...base,brand:'   ',sector:'',goal:''},0).map(e=>e.field),['brand','sector','goal']);
  assert.deepEqual(validateStep({...base,channels:['ooh'],location:'  '},1).map(e=>e.field),['location']);
  assert.deepEqual(validateStep({...base,channels:[],stage:''},1).map(e=>e.field),['channels','stage']);
  assert.deepEqual(validateStep({...base,budget:''},2).map(e=>e.field),['budget']);
  for(const mobile of [false,true]){
    const whatsapp=new URL(buildWhatsAppLink(mobile));assert.equal(whatsapp.host,mobile?'api.whatsapp.com':'web.whatsapp.com');assert.equal(whatsapp.searchParams.get('phone'),'5491163787552');assert.ok(whatsapp.searchParams.get('text').includes('TEMPLE by EM'));
  }
});

test('Interacciones de menú, filtros, proyectos, formulario, copia y descarga',async()=>{
  const {document,window}=parseHTML(html);
  const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
  let focused=null,downloadBlob=null,downloadName=null,clipboardText='';
  window.HTMLElement.prototype.focus=function(){focused=this;};
  window.HTMLElement.prototype.scrollIntoView=function(){};
  window.matchMedia=()=>({matches:true});window.innerWidth=390;
  const dialog=$('#project-dialog');dialog.showModal=function(){this.open=true;};dialog.close=function(){this.open=false;this.dispatchEvent(new window.Event('close'));};
  const originalClick=window.HTMLAnchorElement.prototype.click;
  window.HTMLAnchorElement.prototype.click=function(){if(this.download)downloadName=this.download;else originalClick.call(this);};
  class TestFormData{
    constructor(form){this.entries=[...form.querySelectorAll('[name]')].filter(el=>!['checkbox','radio'].includes(el.type)||el.checked).map(el=>[el.name,el.value||'']);}
    get(name){return this.entries.find(([key])=>key===name)?.[1]??null;}
    getAll(name){return this.entries.filter(([key])=>key===name).map(([,value])=>value);}
  }
  Object.assign(globalThis,{document,window,FormData:TestFormData});
  Object.defineProperty(globalThis,'navigator',{configurable:true,value:{clipboard:{writeText:async text=>{clipboardText=text;}}}});
  const oldCreate=URL.createObjectURL,oldRevoke=URL.revokeObjectURL;
  URL.createObjectURL=blob=>{downloadBlob=blob;return 'blob:test';};URL.revokeObjectURL=()=>{};
  const fire=(el,type)=>el.dispatchEvent(new window.Event(type,{bubbles:true,cancelable:true}));
  const click=s=>fire($(s),'click');const submit=()=>fire($('#brief-form'),'submit');
  const value=(selector,value)=>{const el=$(selector);if(el.tagName==='SELECT'){for(const option of el.querySelectorAll('option'))option.selected=false;el.querySelector(`option[value="${value}"]`).selected=true;}else el.value=value;fire(el,'input');};
  const check=(name,v)=>{$$(`[name="${name}"]`).forEach(el=>{el.checked=Array.isArray(v)?v.includes(el.value):v===el.value;});fire($(`[name="${name}"]`),'change');};
  try{
    await import('../dist/app.js?domtest');
    for(const link of $$('[data-whatsapp-auto]'))assert.equal(new URL(link.getAttribute('href')).host,'web.whatsapp.com');
    assert.equal($('#back-button').hidden,true);
    for(const pair of ['1,2','2,3','1,3','all']){
      value('#compare-plans',pair);fire($('#compare-plans'),'change');
      const visible=[...$('#plans-comparison thead tr').children].filter(cell=>!cell.hidden).map(cell=>cell.textContent);
      assert.equal(visible.length,pair==='all'?4:3);
      if(pair==='1,3')assert.deepEqual(visible,['Incluye','Inicial','Potenciá tu marca']);
      for(const row of $$('#plans-comparison tbody tr'))assert.equal([...row.children].filter(cell=>!cell.hidden).length,visible.length);
    }
    fire($('#contact-form'),'submit');assert.equal($('#contact-result').hidden,true);assert.equal(focused,$('#contact-name'));
    assert.equal($('#contact-name').getAttribute('aria-invalid'),'true');
    value('#contact-name','   ');fire($('#contact-form'),'submit');assert.equal($('#contact-name-error').hidden,false);

    click('#menu-toggle');assert.equal($('#mobile-nav').hidden,false);assert.equal($('#menu-toggle').getAttribute('aria-expanded'),'true');
    const escape=new window.Event('keydown');escape.key='Escape';document.dispatchEvent(escape);assert.equal($('#mobile-nav').hidden,true);
    click('#menu-toggle');click('#mobile-nav a');assert.equal($('#mobile-nav').hidden,true);
    for(const category of ['social','ads','ooh']){click(`[data-filter="${category}"]`);assert.equal($$('[data-category]').filter(e=>!e.hidden).length,1);assert.equal($(`[data-category="${category}"]`).hidden,false);assert.equal($(`[data-filter="${category}"]`).getAttribute('aria-pressed'),'true');}
    click('[data-filter="all"]');assert.equal($$('[data-category]').filter(e=>!e.hidden).length,3);
    click('[data-project="ads"]');assert.equal(dialog.open,true);assert.ok($('#dialog-title').textContent.includes('Atención'));click('#dialog-close');assert.equal(dialog.open,false);assert.equal(focused,$('[data-project="ads"]'));
    submit();assert.equal($('#brand-error').hidden,false);assert.equal(focused,$('#brand'));assert.equal($('#brand').getAttribute('aria-invalid'),'true');
    value('#brand','<img src=x onerror=alert(1)>');value('#sector','commerce');check('goal','leads');submit();
    assert.equal($('[data-step="1"]').hidden,false);submit();assert.equal($('#channels-error').hidden,false);
    check('channels',['social','ads']);value('#stage','growing');submit();assert.equal($('[data-step="2"]').hidden,false);
    click('#back-button');assert.equal($('[data-step="1"]').hidden,false);assert.equal($('[name=channels][value=ads]').checked,true);submit();
    submit();assert.equal($('#budget-error').hidden,false);check('budget','400600');value('#details','Lanzamiento de tienda');submit();
    assert.equal($('#wizard-area').hidden,true);assert.equal($('#result-area').hidden,false);assert.equal($('#result-title').textContent,'Un arranque con foco');assert.ok($('#result-brand').textContent.includes('<img'));assert.equal($('#result-brand img'),null,'No debe interpretar el nombre como HTML');
    const briefWA=new URL($('#whatsapp-brief').getAttribute('href'));assert.equal(briefWA.searchParams.get('text'),buildBrief({...base,brand:'<img src=x onerror=alert(1)>',goal:'leads',channels:['social','ads'],details:'Lanzamiento de tienda',location:''},recommend({...base,goal:'leads',channels:['social','ads']})));assert.equal(briefWA.searchParams.get('phone'),'5491163787552');
    const email=new URL($('#email-brief').href);assert.equal(email.pathname,'templebyem@gmail.com');assert.ok(email.searchParams.get('subject').includes('<img'));assert.ok(email.searchParams.get('body').includes('Lanzamiento de tienda'));
    const gmail=new URL($('#gmail-brief').getAttribute('href'));assert.equal(gmail.searchParams.get('to'),'templebyem@gmail.com');assert.ok(gmail.searchParams.get('body').includes('Lanzamiento de tienda'));assert.equal($('#gmail-brief').target,'_blank');
    click('#copy-brief');await Promise.resolve();await Promise.resolve();assert.ok(clipboardText.includes('Lanzamiento de tienda'));assert.ok($('#copy-status').textContent.includes('copiado'));
    click('#download-brief');assert.equal(downloadName,'TEMPLE_by_EM_Mi_Brief.txt');assert.ok((await downloadBlob.text()).includes('Un arranque con foco'));
    click('#edit-answers');assert.equal($('[data-step="0"]').hidden,false);assert.equal($('#brand').value,'<img src=x onerror=alert(1)>');
    click('[data-plan="integral"]');assert.equal($('[name=channels][value=ooh]').checked,true);assert.equal($('#location-field').hidden,false);submit();submit();assert.equal($('#location-error').hidden,false);value('#location','Lanús');submit();check('budget','unsure');submit();assert.equal($('#result-title').textContent,'Impacto 360');assert.ok($('#result-reason').textContent.includes('Lanús'));
    click('[data-plan="crecimiento"]');assert.equal($('#location-field').hidden,true);assert.equal($('#location').required,false);submit();submit();submit();assert.equal($('#result-title').textContent,'Combo Crecimiento');
    click('[data-project="social"]');click('#dialog-cta');assert.equal(dialog.open,false);assert.equal($('[name=channels][value=social]').checked,true);assert.equal($('[name=channels][value=ads]').checked,false);assert.equal($('#wizard-area').hidden,false);
    click('[data-contact-plan="Meta Ads · USD 200"]');assert.equal($('#contact-plan').value,'Meta Ads · USD 200');
    value('#contact-name','Ariana de prueba');value('#contact-brand','Marca demo');value('#contact-email','persona@example.com');value('#contact-phone','12345678');value('#contact-message','Quiero más consultas & ventas');
    value('#contact-email','email sin arroba');fire($('#contact-form'),'submit');assert.equal($('#contact-result').hidden,true);assert.equal(focused,$('#contact-email'));assert.equal($('#contact-email-error').hidden,false);
    value('#contact-email','persona@example.com');assert.equal($('#contact-email').hasAttribute('aria-invalid'),false);
    fire($('#contact-form'),'submit');assert.equal($('#contact-result').hidden,false);
    const wa=new URL($('#contact-send-wa').getAttribute('href'));assert.equal(wa.searchParams.get('phone'),'5491163787552');assert.ok(wa.searchParams.get('text').includes('Quiero más consultas & ventas'),wa.searchParams.get('text'));assert.ok(wa.searchParams.get('text').includes('Meta Ads · USD 200'));
    const contactMail=new URL($('#contact-send-gmail').getAttribute('href'));assert.equal(contactMail.searchParams.get('to'),'templebyem@gmail.com');assert.ok(contactMail.searchParams.get('body').includes('persona@example.com'));
    click('#contact-copy');await Promise.resolve();await Promise.resolve();assert.ok(clipboardText.includes('Marca demo'));
    value('#contact-message','Cambió la consulta');assert.equal($('#contact-result').hidden,true);
    click('#copy-whatsapp');await Promise.resolve();await Promise.resolve();assert.equal(clipboardText,'+5491163787552');assert.ok($('#whatsapp-copy-status').textContent.includes('copiado'));assert.equal($('#whatsapp-number-fallback').hidden,true);
    navigator.clipboard.writeText=async()=>{throw new Error('Clipboard unavailable');};click('#copy-whatsapp');await Promise.resolve();await Promise.resolve();assert.equal($('#whatsapp-number-fallback').hidden,false);assert.equal($('#whatsapp-number').value,'+5491163787552');assert.equal(focused,$('#whatsapp-number'));
  }finally{URL.createObjectURL=oldCreate;URL.revokeObjectURL=oldRevoke;}
});

test('Las vías de contacto llevan el mensaje completo al destinatario correcto',()=>{
  const d={name:'Persona',brand:'Tienda & compañía',email:'cliente@example.com',phone:'',plan:'Potenciá tu marca',message:'Necesito una propuesta'};
  for(const mobile of [false,true]){
    const links=buildContactLinks(d,mobile);
    const wa=new URL(links.whatsapp);assert.equal(wa.hostname,mobile?'api.whatsapp.com':'web.whatsapp.com');
    assert.equal(wa.searchParams.get('phone'),'5491163787552');assert.equal(wa.searchParams.get('text'),links.body);
    const gmail=new URL(links.gmail);assert.equal(gmail.searchParams.get('to'),'templebyem@gmail.com');assert.equal(gmail.searchParams.get('body'),links.body);
    const mail=new URL(links.mailto);assert.equal(mail.pathname,'templebyem@gmail.com');assert.equal(mail.searchParams.get('body'),links.body);
    assert.ok(links.body.includes('Tienda & compañía'));assert.ok(links.body.includes('Potenciá tu marca'));assert.ok(!links.body.includes('Teléfono:'));
  }
});


test('Contacto rechaza vacíos, espacios y emails incompletos antes de preparar enlaces',()=>{
  const valid={name:'Persona',brand:'Marca',email:'cliente@example.com',plan:'Inicial',message:'Quiero una propuesta'};
  assert.deepEqual(validateContact(valid),[]);
  assert.deepEqual(validateContact({...valid,name:'  ',brand:'',email:'',plan:'',message:'\n'}).map(e=>e.field),['name','brand','email','plan','message']);
  for(const email of ['sin-arroba','@example.com','persona@','dos@@example.com','a b@example.com'])assert.equal(validateContact({...valid,email})[0].field,'email');
  assert.deepEqual(validateContact({...valid,email:' nombre+consulta@example.com '}),[]);
});
