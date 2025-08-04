import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import axios from 'axios';
import fs from 'fs';
import path from 'path';

interface GenerateAudioArgs {
    script: string;
    voice_id?: string;
    voice_name?: string;
    speed?: number;
    stability?: number;
}

export async function generateAudioTool(args: GenerateAudioArgs): Promise<CallToolResult> {
    const {
        script,
        voice_id = process.env.ELEVENLABS_VOICE_ID,
        voice_name = process.env.ELEVENLABS_VOICE_NAME || 'GianP',
        speed = 1.0,
        stability = 0.75
    } = args;

    try {
        console.error(`🔊 Generando audio de Foxbrizio Romano...`);
        console.error(`📝 Script: "${script.substring(0, 50)}..."`);
        console.error(`🎤 Voz: ${voice_name} (${voice_id})`);

        // Validaciones
        if (!script || script.trim().length === 0) {
            throw new Error('El script está vacío');
        }

        if (!process.env.ELEVENLABS_API_KEY) {
            throw new Error('ElevenLabs API key no configurada');
        }

        if (!voice_id) {
            throw new Error('Voice ID no configurado');
        }

        // Configurar carpeta de audio
        const audioDir = path.join('E:', 'workspaces', 'Foxbrizio-mcp', 'assets', 'audio');
        if (!fs.existsSync(audioDir)) {
            fs.mkdirSync(audioDir, { recursive: true });
        }

        // Nombre único para el archivo
        // Extraer tema del script para nombre más claro
        const extractTopic = (script: string): string => {
            // Buscar nombres propios (jugadores, clubes)
            const nameMatch = script.match(/([A-Z][a-záéíóúñü]+(?:\s+[A-Z][a-záéíóúñü]+)?)/);
            if (nameMatch) {
                return nameMatch[1].toLowerCase().replace(/\s+/g, '_');
            }
            // Si no encuentra, usar timestamp
            return `audio_${Date.now()}`;
        };

        const topic = extractTopic(script);
        const audioFileName = `foxbrizio_${topic}.mp3`;
        const audioPath = path.join(audioDir, audioFileName);

        // Configuración de ElevenLabs
        const elevenLabsUrl = `https://api.elevenlabs.io/v1/text-to-speech/${voice_id}`;

        const requestData = {
            text: script,
            model_id: "eleven_multilingual_v2",
            voice_settings: {
                stability: stability,
                similarity_boost: 0.8,
                style: 0.5,
                use_speaker_boost: true
            }
        };

        console.error('🚀 Llamando a ElevenLabs API...');

        // Llamar a ElevenLabs
        const response = await axios({
            method: 'POST',
            url: elevenLabsUrl,
            headers: {
                'Accept': 'audio/mpeg',
                'Content-Type': 'application/json',
                'xi-api-key': process.env.ELEVENLABS_API_KEY
            },
            data: requestData,
            responseType: 'arraybuffer'
        });

        // Guardar el archivo de audio
        fs.writeFileSync(audioPath, response.data);

        console.error(`✅ Audio generado: ${audioFileName}`);

        // Información del archivo
        const audioStats = fs.statSync(audioPath);
        const fileSizeKB = Math.round(audioStats.size / 1024);

        // Estimar duración (aproximadamente 150 palabras por minuto para italiano)
        const wordCount = script.split(/\s+/).length;
        const estimatedDurationSeconds = Math.round((wordCount / 150) * 60);

        return {
            content: [
                {
                    type: 'text',
                    text: `🔊 **Audio de Foxbrizio Romano generado exitosamente**

🎤 **Detalles del audio:**
- Archivo: ${audioFileName}
- Ruta: ${audioPath}
- Tamaño: ${fileSizeKB} KB
- Duración estimada: ~${estimatedDurationSeconds} segundos
- Voz: ${voice_name}
- Modelo: eleven_multilingual_v2

📝 **Script usado:**
"${script}"

⚙️ **Configuración técnica:**
- Estabilidad: ${stability}
- Similaridad: 0.8
- Estilo: 0.5
- Speaker Boost: Activado

✅ **¡Listo para usar en videos!**
🎬 **Siguiente paso: Generar video con Hedra AI**

💡 **Tip**: El audio está optimizado para el estilo italiano apasionado de Foxbrizio Romano.`
                }
            ]
        };

    } catch (error) {
        console.error('❌ Error generando audio:', error);

        // Mensajes de error específicos
        let errorMessage = 'Error desconocido';

        if (axios.isAxiosError(error)) {
            if (error.response?.status === 401) {
                errorMessage = 'API key de ElevenLabs inválida o expirada';
            } else if (error.response?.status === 402) {
                errorMessage = 'Sin créditos en ElevenLabs - verifica tu saldo';
            } else if (error.response?.status === 422) {
                errorMessage = 'Script demasiado largo o voz no válida';
            } else {
                errorMessage = `Error de ElevenLabs: ${error.response?.status}`;
            }
        } else if (error instanceof Error) {
            errorMessage = error.message;
        }

        return {
            content: [
                {
                    type: 'text',
                    text: `❌ Error generando audio de Foxbrizio: ${errorMessage}

🔧 **Posibles soluciones:**
- Verifica tu API key de ElevenLabs en .env
- Confirma que tienes créditos disponibles
- Revisa que el Voice ID sea correcto
- Asegúrate de que el script no sea muy largo
- Verifica tu conexión a internet

💰 **Tip**: ElevenLabs cobra por caracteres. Script actual: ${script.length} caracteres.`
                }
            ],
            isError: true
        };
    }
}