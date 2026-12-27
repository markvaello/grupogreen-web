# Web de Grupo Green: normas para trabajar en este repositorio

Web de Grupo Green (Terrassa): GreenGroup (servicios auxiliares y controladores de acceso) y Green Seguridad (seguridad privada y vigilantes). Ahora mismo es una demostración publicada en Netlify, sin dominio propio.

> Este repositorio es público: cualquiera puede leer lo que se guarde aquí. No guardar claves, datos personales ni datos internos de la empresa.

## Cómo hablar con quien lo pide
- Siempre en español. Respuestas cortas, sin tecnicismos.
- Al acabar, decir en pocas líneas qué está hecho, qué se ha comprobado y qué queda pendiente.
- «No hagas ningún cambio» o «solo respóndeme»: solo contestar. Si dice que pares, parar.

## Normas
- En la web no puede aparecer ninguna otra empresa de seguridad o de servicios, ni como colaboradora.
- Los servicios auxiliares no son seguridad privada: nunca decir que un auxiliar vigila.
- No inventar noticias, cifras, clientes, premios ni certificaciones.
- Fotos: solo las de Green que ya están en `dist/assets/` (`gg-*` para GreenGroup, `gs-*` para Green Seguridad).
- Tratar siempre de usted.
- Las claves (Netlify, Cloudflare, el bot de Telegram) las pone siempre la persona; nunca dentro de la web ni del repositorio.

## Cómo está hecha
- Textos: `generator/` y `src/` (`src/i18n.json`, `src/i18n_extra.json`, `src/seo.json`).
- `bash construir.sh` hace todo: textos, vistas previas en `dist/` y la web para publicar en `deploy/`.
- Formulario de contacto: llega por Telegram a través de un worker de Cloudflare (`telegram/`, guía en `telegram/GUIA-TELEGRAM.md`).
- Blog: entradas en `src/blog.json` (una para GreenGroup y otra para Green Seguridad). La guía completa del blog semanal está en `BLOG-SEMANAL.md`.

## Construir y publicar
1. `bash construir.sh`.
2. Comprobar cómo queda (`serve.py` para verla y `shot.py` para hacer capturas), en ordenador y en móvil.
3. Commit (incluida la carpeta `deploy/`) y `git push` a `main`. Netlify publica la carpeta `deploy/` sola.

## Blog semanal
Cada lunes, una noticia para cada blog. Sigue `BLOG-SEMANAL.md`: noticias reales y recientes, 4 párrafos con palabras propias, fuentes con enlace y sin repetir el tema de las últimas 4 semanas del mismo blog.
