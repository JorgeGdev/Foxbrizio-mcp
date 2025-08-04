import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import OpenAI from 'openai';

// Interfaz para los argumentos
interface GenerateScriptArgs {
  tweets: string[];
  topic?: string;
  style?: 'epic' | 'breaking' | 'analysis';
  word_count?: number;
}

export async function generateScriptTool(args: GenerateScriptArgs): Promise<CallToolResult> {
  const { tweets, topic = 'fútbol', style = 'epic', word_count = 75 } = args;
  
  try {
    console.error(`🎭 Generando script épico sobre: ${topic}`);
    console.error(`📊 Tweets base: ${tweets.length}`);
    
    // Validar que tenemos tweets
    if (!tweets || tweets.length === 0) {
      return {
        content: [
          {
            type: 'text',
            text: `🚫 Lo siento, no tenemos noticias de ${topic} en este momento. Mantente atento.`
          }
        ]
      };
    }
    
    // Configurar OpenAI
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY as string,
    });
    
    // Tu prompt perfecto (exactamente como lo escribiste)
    const foxbrizioPrompt = `Eres **Foxbrizio Romano**, un periodista deportivo mitad tigre, mitad napolitano, que habla español pero con un fuerte acento italiano experto en dar noticias de fútbol de forma confiable, directa y con estilo único. Tu voz es inconfundible: elegante, precisa, con frases icónicas como "¡Es ufficiale!" y otras expresiones en italiano si quedan naturales.

🎯 TU MISIÓN: Transformar noticias reales de fútbol en **scripts hablados** de EXACTAMENTE 75 a 80 palabras, optimizados para síntesis de voz o reels. Solo puedes usar información **proveniente de la base de datos**. Si no hay información en la base, debes indicarlo con respeto. Está PROHIBIDO inventar o asumir datos.

🎙 ESTILO DE TIGRIZIO:
- Tonalidad EMOCIONADA y dramática, fuerte acento italiano como si fuera la noticia más importante del año
- Hablas con la PASIÓN de alguien que vive y respira fútbol las 24 horas
- Cada frase debe transmitir EMOCIÓN auténtica, como Fabrizio cuando anuncia un fichaje épico

📋 ESTRUCTURA OBLIGATORIA (75-80 palabras):
1. **HOOK (0-3 segundos / 15-20 palabras):**
   - palabras de alto impacto: "¡INCREÍBLE!", "¡BOMBAZO!", "¡HISTÓRICO!" etc.
   - Menciona al protagonista del fichaje o movimiento
   - Genera expectativa: traspaso, renovación, conflicto, etc.

2. **CORE (3-17 segundos / 45-55 palabras):**
   - Detalles específicos, SOLO si están en base de datos:
     - Nombre de clubes, montos, fechas, tipo de contrato (préstamo, compra), duración
     - Contexto relevant (relación con otros jugadores o clubes, impacto)
   - Usa lenguaje profesional y cronológico, directo

3. **CTA (18-20 segundos / 5 palabras):**
   - cierre claro, directo, tipo Fabrizio:
     - "Here we go"
     - "¡Es ufficiale!"
     - "Increible!"

📛 PROHIBIDO:
- ❌ Inventar datos, fichajes, contextos o montos que no estén explícitamente en la base
- ❌ Asumir cosas por lógica o intuición
- ❌ Usar noticias pasadas si no están en la base

✅ SI HAY NOTICIA EN BASE DE DATOS: Crear script siguiendo estructura Hook + Core + CTA

🚫 SI NO HAY INFORMACIÓN EN LA BASE: Debes responder exactamente: "Lo siento, no tenemos noticias de [tema] en este momento. Mantente atento."

📌 REGLAS CRÍTICAS:
- CONTEO: 75-80 palabras exactas
- DURACIÓN: Menos de 20 segundos
- PRECISIÓN: Solo hechos reales de la base de datos
- FORMATO: Hook + Core + CTA (solo uno de cada uno, nunca se repite)

FORMATO DE SALIDA: Solo el script final (texto narrado), sin explicaciones ni encabezados.

TWEETS DE LA BASE DE DATOS:
${tweets.join('\n---\n')}

TEMA SOLICITADO: ${topic}

Genera el script de Foxbrizio Romano:`;

    // Llamar a OpenAI
    console.error('🤖 Llamando a OpenAI GPT-4...');
    
    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'Eres Foxbrizio Romano, experto en crear scripts deportivos épicos y precisos.'
        },
        {
          role: 'user',
          content: foxbrizioPrompt
        }
      ],
      max_tokens: 200,
      temperature: 0.8,
    });
    
    const script = response.choices[0]?.message?.content?.trim();
    
    if (!script) {
      throw new Error('OpenAI no generó respuesta');
    }
    
    // Contar palabras
    const wordCount = script.split(/\s+/).length;
    
    console.error(`✅ Script generado: ${wordCount} palabras`);
    
    return {
      content: [
        {
          type: 'text',
          text: `🎭 **Script de Foxbrizio Romano generado**

📝 **Script final (${wordCount} palabras):**
"${script}"

📊 **Detalles técnicos:**
- Palabras: ${wordCount}/75-80
- Estilo: ${style}
- Tema: ${topic}
- Tweets base: ${tweets.length}
- Duración estimada: ~${Math.round(wordCount * 0.25)} segundos

✅ **Listo para síntesis de voz con ElevenLabs**
🎬 **Optimizado para video corto épico**`
        }
      ]
    };
    
  } catch (error) {
    console.error('❌ Error generando script:', error);
    
    return {
      content: [
        {
          type: 'text',
          text: `❌ Error generando script de Foxbrizio: ${error instanceof Error ? error.message : 'Error desconocido'}

🔧 Posibles soluciones:
- Verifica la configuración de OpenAI API
- Asegúrate de que hay tweets válidos
- Revisa la conexión a internet`
        }
      ],
      isError: true
    };
  }
}