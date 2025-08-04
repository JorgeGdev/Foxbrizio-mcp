import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import TigrizioVideoGenerator from '../services/video-generator.js';
import fs from 'fs/promises';

interface CompleteVideoArgs {
  script: string;
  presenter_number: number;
  audio_path?: string;
  generate_caption?: boolean;
}

export async function completeVideoGeneratorTool(args: CompleteVideoArgs): Promise<CallToolResult> {
  const {
    script,
    presenter_number,
    audio_path,
    generate_caption = true
  } = args;

  try {
    console.error(`Iniciando generación de video completo...`);
    console.error(`Script: ${script.substring(0, 50)}...`);
    console.error(`Presentador: Foxbrizio ${presenter_number}`);

    // Validaciones
    if (!script || script.trim().length === 0) {
      throw new Error('Script vacío');
    }

    if (presenter_number < 1 || presenter_number > 9) {
      throw new Error('Presentador debe ser entre 1 y 9');
    }

    // Crear instancia del generador
    const videoGenerator = new TigrizioVideoGenerator();
    const sessionId = `video_${Date.now()}`;

    // Leer audio (si se proporciona path, sino generar automáticamente)
    let audioBuffer: Buffer;
    let audioPath: string = audio_path || '';

    if (!audio_path) {
      console.error('Generando audio automáticamente...');

      // Importar y usar el generador de audio
      const { generateAudioTool } = await import('./audio-generator.js');

      const audioResult = await generateAudioTool({
        script: script,
        voice_name: 'GianP',
        stability: 0.75,
        speed: 1.0
      });

      if (audioResult.isError) {
        throw new Error('Error generando audio automáticamente');
      }

      // Extraer la ruta del audio del resultado con type assertion
      const audioText = (audioResult.content[0] as any)?.text || '';
      const audioPathMatch = audioText.match(/Ruta: (.+\.mp3)/);
      if (!audioPathMatch) {
        throw new Error('No se pudo obtener la ruta del audio generado');
      }

      audioPath = audioPathMatch[1];
      console.error(`Audio generado automáticamente: ${audioPath}`);
    }

    // Verificar que audioPath existe
    if (!audioPath) {
      throw new Error('No se proporcionó ruta de audio válida');
    }

    // Leer el archivo de audio
    audioBuffer = await fs.readFile(audioPath);
    console.error(`Audio cargado: ${Math.round(audioBuffer.length / 1024)} KB`);

    // Nombre de imagen del presentador
    const imageName = `foxbrizio${presenter_number}`;

    console.error(`Iniciando proceso de video (8+ minutos estimados)...`);


    // Ejecutar en background sin esperar
    console.error('🎬 INICIANDO CREACIÓN DE VIDEO COMPLETO');
console.error(`🆔 Session: ${sessionId}`);
console.error(`📊 Audio size: ${Math.round(audioBuffer.length / 1024)} KB`);
console.error(`🎭 Presentador: ${imageName}`);

// EJECUTAR EL PROCESO Y CAPTURAR RESULTADO
const resultado = await videoGenerator.generarVideoCompleto(
  audioBuffer,
  imageName,
  sessionId,
  script
);

if (resultado.success) {
  console.error(`✅ VIDEO COMPLETADO EXITOSAMENTE!`);
  console.error(`📁 Archivo: ${resultado.nombreArchivo || 'archivo_generado'}`);
  console.error(`📍 Ubicación: ${resultado.archivo || 'ubicación_no_disponible'}`);
  console.error(`📏 Tamaño: ${resultado.tamaño || 'no_disponible'}`);
  
  return {
    content: [
      {
        type: 'text',
        text: `🎬 **VIDEO COMPLETADO EXITOSAMENTE**

📁 **Archivo generado:**
- **Nombre**: ${resultado.nombreArchivo}
- **Tamaño**: ${resultado.tamaño}
- **Ubicación**: ${resultado.archivo}

🎭 **Detalles del video:**
- **Presentador**: Foxbrizio ${presenter_number}
- **Generation ID**: ${resultado.generationId}
- **Duración proceso**: ${resultado.duracionProceso}

${resultado.caption ? `📝 **Caption viral generado:**
- **Archivo**: ${resultado.caption.nombreArchivo}
- **Caracteres**: ${resultado.caption.caracteres}

📋 **Preview caption:**
"${resultado.caption.texto.substring(0, 150)}..."` : ''}

✅ **¡Video listo para redes sociales!**
🆔 **Session ID**: ${sessionId}`
      }
    ]
  };
} else {
  return {
    content: [
      {
        type: 'text',
        text: `❌ **ERROR EN GENERACIÓN DE VIDEO**

💥 **Error**: ${resultado.error}
🆔 **Session**: ${sessionId}`
      }
    ],
    isError: true
  };
}

  } catch (error) {
    console.error('Error en generación de video completo:', error);

    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';

    return {
      content: [
        {
          type: 'text' as const,
          text: `❌ Error generando video completo: ${errorMessage}

🔧 **Posibles causas**:
- Problemas con Hedra API (muy común)
- Audio o imagen inválidos
- Timeout en la generación (puede tardar 8+ minutos)
- Limits de API alcanzados
- Error en configuración de APIs

💡 **Sugerencias**:
- Verifica tus créditos de Hedra
- Intenta con un presentador diferente
- Revisa que el script no sea muy largo
- Hedra puede estar sobrecargado (reintentar más tarde)
- Verifica todas las API keys en .env

🆔 **Session para debugging**: video_${Date.now()}`
        }
      ],
      isError: true
    };
  }
}