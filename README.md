# TEMPLE by EM

Web de la agencia con identidad negra y amarilla, servicios de redes sociales, paid media y vía pública, planes mensuales, comparación interactiva, recomendador y contacto.

## Desarrollo local

Requiere Node.js 20 o posterior.

```sh
npm ci
npm run dev
```

Abrir `http://127.0.0.1:4173`. Para elegir otro puerto: `PORT=4174 npm run dev`.

```sh
npm test
```

Sin compilación: `dist/` contiene el sitio listo para servir. Las imágenes y fuentes se sirven desde el mismo origen. `scripts/serve.mjs` es exclusivamente un servidor de desarrollo local.

## Estructura

- `dist/index.html`: secciones, planes, comparación y formularios accesibles.
- `dist/styles.css`: diseño para móvil, tablet y escritorio.
- `dist/app.js`: menú, proyectos, comparación por pares y flujos de consulta.
- `dist/recommendation.mjs`: validación, recomendaciones y generación de mensajes.
- `dist/assets/`: imágenes, tipografía y licencias.
- `tests/site.test.mjs`: recursos, navegación, validación, 504 combinaciones de recomendación e interacciones en DOM simulado.

## Contenido comercial

Se conservan los valores y alcances de la versión de TEMPLE de diciembre de 2026: Inicial ARS 400.000/mes, Crecimiento ARS 600.000/mes y Potenciá tu marca ARS 850.000/mes. Meta Ads independiente: USD 200 o USD 350/mes, con mínimo de tres meses. Los valores son orientativos y se confirman al cotizar. La inversión publicitaria, los espacios y la producción especial se presupuestan aparte.

La comparación permite ver todos los planes o cualquiera de los tres pares en la misma tabla. Los botones de cada plan preseleccionan el interés en el formulario. Los proyectos exhibidos son conceptos ilustrativos, sin atribución de clientes ni resultados reales.

## Contacto y privacidad

Los formularios validan los campos y preparan mensajes para WhatsApp, Gmail o una aplicación de correo. El recomendador permite copiar o descargar el brief y compartirlo por WhatsApp. **El visitante revisa y envía el mensaje desde su aplicación. El sitio no recibe, almacena ni envía consultas automáticamente.**

No hay analítica, cookies de seguimiento, credenciales ni backend de captación. Los destinos comerciales están definidos en el módulo de recomendaciones.

El alojamiento en Sites conserva acceso exclusivo de la propietaria. No publicar mediante GitHub Pages ni abrir el acceso del sitio sin autorización. `noindex` solo evita indexación: la privacidad efectiva depende del control de acceso del alojamiento. La configuración específica de Sites se mantiene en su repositorio de despliegue y se excluye de la copia de GitHub.

## Recursos y verificación

La imagen del cartel es un concepto generado para TEMPLE by EM. Las fuentes Nimbus Sans incluyen su licencia en `dist/assets/FONT-LICENSE.txt`.

Las pruebas de DOM usan LinkeDOM y adaptan foco, diálogo, portapapeles y descarga; se complementan con revisión visual en navegador. Los enlaces de contacto se comprueban sin enviar mensajes ni iniciar sesión en servicios externos.
