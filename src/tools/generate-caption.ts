import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import OpenAI from 'openai';
import fs from 'fs';
import path from 'path';

interface GenerateCaptionArgs {
    script: string;
    video_name?: string;
    style?: 'viral' | 'professional' | 'casual';
    platform?: 'instagram' | 'tiktok' | 'youtube' | 'all';
}

export async function generateFoxbrizioCaptionTool(args: GenerateCaptionArgs): Promise<CallToolResult> {
    const {
        script,
        video_name,
        style = 'viral',
        platform = 'all'
    } = args;

    try {
        console.error('Generando caption viral de Foxbrizio Romano...');
        console.error(`Script: "${script.substring(0, 50)}..."`);
        console.error(`Estilo: ${style}, Plataforma: ${platform}`);

        // Validaciones
        if (!script || script.trim().length === 0) {
            throw new Error('El script está vacío');
        }

        if (!process.env.OPENAI_API_KEY) {
            throw new Error('OpenAI API key no configurada');
        }

        // Configurar carpeta de captions - MISMA LÓGICA QUE EL AUDIO
        const captionsDir = path.join('E:', 'workspaces', 'Foxbrizio-mcp', 'assets', 'captions');
        if (!fs.existsSync(captionsDir)) {
            fs.mkdirSync(captionsDir, { recursive: true });
        }

        // Crear OpenAI instance
        const openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY,
        });

        // Prompt épico para caption viral
        const captionPrompt = `Eres un experto en crear contenido viral para redes sociales (Instagram, TikTok, YouTube Shorts).

SCRIPT DE VIDEO DE FÚTBOL:
"${script}"

PLATAFORMA OBJETIVO: ${platform}
ESTILO: ${style}

TAREA: Crear un caption súper atractivo y viral para este video de fútbol.

REQUISITOS OBLIGATORIOS:
- Hook potente en las primeras palabras que enganche INMEDIATAMENTE
- Lenguaje natural, como si fueras un creator de fútbol real
- Genera curiosidad y ganas de comentar
- Máximo 150 palabras total
- Exactamente 5 hashtags relevantes y populares
- Un call-to-action al final que invite a comentar
- Tono: emocionante, cercano, ligeramente controversial para generar debate

ESTILO:
- Usa emojis estratégicamente (no spam)
- Preguntas directas al público
- Frases que generen opiniones divididas
- Lenguaje de redes actual

ESTRUCTURA:
1. HOOK (primera línea super impactante)
2. DESARROLLO (contexto emocionante)
3. DEBATE/PREGUNTA (genera controversia sana)
4. HASHTAGS (5 exactamente)
5. CTA (call to action)

EJEMPLO DE ESTILO:
"🚨 ESTO NO LO VIO NADIE VENIR...

[jugador] acaba de hacer el movimiento más inesperado del año. Cuando creías que ya todo estaba decidido en el mercado, aparece ESTA bomba.

¿Genio o locura? ¿El fichaje que cambia todo o el error más caro de la historia?

#TransferNews #Football #BreakingNews #Fichajes #HereWeGo

¿De qué lado estás? 👇"

IMPORTANTE: Solo devuelve el caption final, sin explicaciones.`;

        console.error('Llamando a OpenAI para generar caption...');

        // Llamar a OpenAI
        const response = await openai.chat.completions.create({
            model: 'gpt-4',
            messages: [
                { role: 'system', content: 'Eres un experto creator de contenido viral de fútbol en redes sociales.' },
                { role: 'user', content: captionPrompt }
            ],
            temperature: 0.8,
            max_tokens: 300
        });

        const captionGenerated = response.choices[0]?.message?.content?.trim();

        if (!captionGenerated) {
            throw new Error('OpenAI no generó respuesta');
        }

        console.error(`Caption generado: ${captionGenerated.length} caracteres`);

        // Crear nombre de archivo - MISMA LÓGICA QUE EL AUDIO
        let captionFileName: string;
        
        if (video_name) {
            // Si se proporciona nombre de video, usar ese
            captionFileName = video_name.endsWith('.mp4') 
                ? video_name.replace('.mp4', '_caption.txt')
                : `${video_name}_caption.txt`;
        } else {
            // Si no, crear nombre con timestamp
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            captionFileName = `foxbrizio_caption_${timestamp}.txt`;
        }

        const captionPath = path.join(captionsDir, captionFileName);

        // Guardar el archivo de caption - MISMA LÓGICA QUE EL AUDIO
        fs.writeFileSync(captionPath, captionGenerated);

        console.error(`Caption guardado: ${captionFileName}`);

        // Información del archivo
        const captionStats = fs.statSync(captionPath);
        const fileSizeBytes = captionStats.size;

        // Contar hashtags y palabras
        const hashtagCount = (captionGenerated.match(/#\w+/g) || []).length;
        const wordCount = captionGenerated.split(/\s+/).length;
        const characterCount = captionGenerated.length;

        return {
            content: [
                {
                    type: 'text',
                    text: `📝 **Caption viral de Foxbrizio Romano generado exitosamente**

📱 **Detalles del caption:**
- Archivo: ${captionFileName}
- Ruta: ${captionPath}
- Tamaño: ${fileSizeBytes} bytes
- Caracteres: ${characterCount}
- Palabras: ${wordCount}
- Hashtags: ${hashtagCount}
- Estilo: ${style}
- Plataforma: ${platform}

📝 **Caption generado:**
"${captionGenerated}"

⚙️ **Configuración técnica:**
- Modelo: GPT-4
- Temperatura: 0.8 (alta creatividad)
- Optimizado para engagement

✅ **¡Listo para redes sociales!**
🎬 **El caption está guardado en tu carpeta local**

💡 **Tip**: El caption está optimizado para generar máximo engagement y debate en redes sociales.`
                }
            ]
        };

    } catch (error) {
        console.error('Error generando caption:', error);

        // Crear caption fallback si OpenAI falla
        if (script) {
            try {
                const fallbackCaption = `🔥 BOMBAZO en el mercado de fichajes! 

${script.substring(0, 80)}...

¿Qué opinas de este movimiento? ¿Acierto o error?

#Football #TransferNews #BreakingNews #Fichajes #HereWeGo

¡Comenta tu opinión! 👇`;

                const captionsDir = path.join('E:', 'workspaces', 'Foxbrizio-mcp', 'assets', 'captions');
                if (!fs.existsSync(captionsDir)) {
                    fs.mkdirSync(captionsDir, { recursive: true });
                }

                const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
                const fallbackFileName = `foxbrizio_caption_fallback_${timestamp}.txt`;
                const fallbackPath = path.join(captionsDir, fallbackFileName);

                fs.writeFileSync(fallbackPath, fallbackCaption);

                return {
                    content: [
                        {
                            type: 'text',
                            text: `⚠️ OpenAI falló, pero se generó caption fallback

📁 **Caption fallback guardado:**
- Archivo: ${fallbackFileName}
- Ruta: ${fallbackPath}
- Contenido: Caption básico pero funcional

📝 **Caption fallback:**
"${fallbackCaption}"

💡 **Sugerencia**: Verifica tu API key de OpenAI para futuros captions más elaborados.`
                        }
                    ]
                };

            } catch (fallbackError) {
                // Si incluso el fallback falla
            }
        }

        // Mensajes de error específicos
        let errorMessage = 'Error desconocido';

        if (error instanceof Error) {
            if (error.message.includes('API key')) {
                errorMessage = 'API key de OpenAI inválida o no configurada';
            } else if (error.message.includes('quota')) {
                errorMessage = 'Sin créditos en OpenAI - verifica tu saldo';
            } else if (error.message.includes('rate limit')) {
                errorMessage = 'Rate limit alcanzado - intenta en unos minutos';
            } else {
                errorMessage = error.message;
            }
        }

        return {
            content: [
                {
                    type: 'text',
                    text: `❌ Error generando caption de Foxbrizio: ${errorMessage}

🔧 **Posibles soluciones:**
- Verifica tu API key de OpenAI en .env
- Confirma que tienes créditos disponibles
- Revisa tu conexión a internet
- Intenta con un script más corto
- Verifica permisos de escritura en assets/captions/

💰 **Tip**: OpenAI cobra por tokens. Script actual: ${script.length} caracteres.

📁 **Carpeta de destino**: E:\\workspaces\\Foxbrizio-mcp\\assets\\captions\\`
                }
            ],
            isError: true
        };
    }
}