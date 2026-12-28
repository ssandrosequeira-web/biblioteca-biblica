# Activar el Asistente bíblico

La interfaz y el endpoint del asistente ya están preparados en este repositorio. La página actual de GitHub Pages es estática y no puede ejecutar `api/assistant.js`; para activar las respuestas hay que publicar el mismo repositorio en un servicio que ejecute funciones serverless, como Vercel.

## Pasos de activación

1. Crear o abrir una cuenta en Vercel e importar el repositorio `ssandrosequeira-web/biblioteca-biblica`.
2. En la configuración del proyecto de Vercel, abrir **Settings → Environment Variables**.
3. Crear la variable `OPENAI_API_KEY` y pegar allí la clave creada en el panel de API de OpenAI. No pegarla en `index.html`, en GitHub ni en mensajes públicos.
4. (Opcional) Crear `OPENAI_MODEL` con el nombre de un modelo habilitado para el proyecto. Si no se define, el endpoint usa `gpt-6.3-astra`.
5. Volver a desplegar el proyecto.
6. Abrir la dirección publicada por Vercel y entrar en **Asistente bíblico** para probarlo.

## Importante

- La API de OpenAI se factura por separado de la suscripción de ChatGPT.
- La clave queda guardada como variable de entorno del servidor, no en el navegador.
- La dirección de GitHub Pages seguirá mostrando la interfaz, pero el chat no podrá responder allí hasta que se aloje en Vercel o se conecte a un backend compatible.
- La conversación del chat se mantiene solo en la sesión abierta del navegador; no se guarda en una base de datos.
- El asistente está configurado para consultas sobre las herramientas y contenidos de la Biblioteca, no como chat general.
