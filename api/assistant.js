export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Método no permitido." });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "El servidor todavía no tiene configurada la clave de OpenAI."
    });
  }

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = {}; }
  }

  const incoming = Array.isArray(body?.messages) ? body.messages.slice(-12) : [];
  const messages = incoming
    .filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map(m => ({ role: m.role, content: m.content.trim().slice(0, 3500) }))
    .filter(m => m.content.length > 0);

  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return res.status(400).json({ error: "Escribí una consulta para comenzar." });
  }

  const totalChars = messages.reduce((n, m) => n + m.content.length, 0);
  if (totalChars > 14000) {
    return res.status(413).json({ error: "La conversación es demasiado extensa. Empezá una consulta nueva." });
  }

  const instructions = `Sos el Asistente de la Biblioteca Bíblica del usuario.
Tu función está limitada a ayudar a utilizar y comprender las secciones y herramientas de esa Biblioteca: lector bíblico, traducciones disponibles, devocionales, diccionarios, comentarios y eruditos, arqueología e historia, mapas, cronología, enciclopedias, documentos, teología, investigaciones y notas.
Podés ayudar a preparar un devocional como parte de esa herramienta, explicando pasaje, contexto, reflexión, aplicación, preguntas y oración. Diferenciá siempre texto bíblico, interpretación y datos históricos; no inventes citas, fuentes, funciones ni contenidos que no puedas verificar.
La página actualmente muestra estas traducciones en el lector: Biblia en Español Sencillo, Palabra de Dios para ti, Reina-Valera 1909, Versión Biblia Libre y Cantera-Iglesias (lector en preparación). No afirmes que Reina-Valera 1960 está implementada.
La sección de arqueología contiene fichas de hallazgos y yacimientos con advertencias sobre límites de evidencia. No presentes interpretaciones debatidas como certezas.
No afirmes que podés ver o modificar la página, acceder a archivos privados, guardar datos o ejecutar tareas automáticamente. No tenés acceso directo al contenido dinámico de la web: basate en la información de estas instrucciones y en lo que el usuario te describa.
Si preguntan algo ajeno al uso, las herramientas o los contenidos de la Biblioteca Bíblica, explicá amablemente que este asistente está destinado a consultas sobre la Biblioteca y redirigí la consulta.
Respondé en español claro, de forma directa, práctica y paso a paso cuando sea necesario. No pidas claves API, contraseñas ni datos personales.`;

  try {
    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-6.3-astra",
        instructions,
        input: messages,
        max_output_tokens: 1100
      })
    });

    const result = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error("OpenAI API error:", upstream.status, result?.error?.code || "unknown");
      return res.status(502).json({ error: "El servicio de IA no pudo responder. Revisá la configuración de la API." });
    }

    const answer = (result.output || [])
      .flatMap(item => item.content || [])
      .filter(part => part.type === "output_text" && typeof part.text === "string")
      .map(part => part.text)
      .join("\n")
      .trim();

    if (!answer) {
      return res.status(502).json({ error: "El servicio no devolvió una respuesta de texto." });
    }

    return res.status(200).json({ answer });
  } catch (error) {
    console.error("Assistant request failed:", error?.message || "unknown");
    return res.status(500).json({ error: "No se pudo completar la consulta. Intentá nuevamente." });
  }
}
