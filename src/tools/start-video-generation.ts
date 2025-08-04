import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import TigrizioVideoGenerator from '../services/video-generator.js';
import TigrizioAudioProcessor from '../services/audio-processor.js';
import TigrizioImageProcessor from '../services/image-processor.js';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

// Definir __dirname para ES modules (IGUAL QUE TU VIDEO-GENERATOR.TS)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface StartVideoArgs {
  script: string;
  presenter_number: number;
  audio_path?: string;
}

export async function startVideoGenerationTool(args: StartVideoArgs): Promise<CallToolResult> {
  const { script, presenter_number, audio_path } = args;
  
  try {
    console.error(`Iniciando generacion de video...`);
    console.error(`Script: ${script.substring(0, 50)}...`);
    console.error(`Presentador: Foxbrizio ${presenter_number}`);

    // Validaciones
    if (!script || script.trim().length === 0) {
      throw new Error('Script vacio');
    }

    if (presenter_number < 1 || presenter_number > 9) {
      throw new Error('Presentador debe ser entre 1 y 9');
    }

    // Crear instancias de procesadores
    const videoGenerator = new TigrizioVideoGenerator();
    const audioProcessor = new TigrizioAudioProcessor();
    const imageProcessor = new TigrizioImageProcessor();
    const sessionId = `video_${Date.now()}`;

    // Obtener audio buffer
    let audioBuffer: Buffer;
    let finalAudioPath: string = audio_path || '';

    if (!audio_path) {
      console.error('Generando audio automaticamente...');
      
      // Generar audio primero
      const { generateAudioTool } = await import('./audio-generator.js');
      const audioResult = await generateAudioTool({
        script: script,
        voice_name: 'GianP',
        stability: 0.75,
        speed: 1.0
      });

      if (audioResult.isError) {
        throw new Error('Error generando audio automaticamente');
      }

      // Extraer ruta del audio
      const audioText = (audioResult.content[0] as any)?.text || '';
      const audioPathMatch = audioText.match(/Ruta: (.+\.mp3)/);
      if (!audioPathMatch) {
        throw new Error('No se pudo obtener la ruta del audio generado');
      }

      finalAudioPath = audioPathMatch[1];
      console.error(`Audio generado: ${finalAudioPath}`);
    }

    // Leer audio buffer
    audioBuffer = await fs.readFile(finalAudioPath);
    console.error(`Audio cargado: ${Math.round(audioBuffer.length / 1024)} KB`);

    // Nombre de imagen del presentador
    const imageName = `foxbrizio${presenter_number}`;

    console.error(`Procesando assets para Hedra...`);

    // PASO 1: Procesar audio e imagen EN PARALELO (como tu logica original)
    const [audioData, imagenData] = await Promise.all([
      audioProcessor.procesarAudio(audioBuffer, sessionId),
      imageProcessor.procesarImagen(imageName, sessionId)
    ]);

    if (!audioData.success) {
      throw new Error(`Error procesando audio: ${audioData.error}`);
    }

    if (!imagenData.success) {
      throw new Error(`Error procesando imagen: ${imagenData.error}`);
    }

    // PASO 2: Sincronizar assets (tu logica critica)
    const assetsSync = await videoGenerator.sincronizarAssets(audioData, imagenData, sessionId);

    // PASO 3: Crear video en Hedra (SOLO INICIAR, NO ESPERAR)
    const videoGeneration = await videoGenerator.crearVideo(assetsSync, sessionId);

    // PASO 4: Guardar informacion de tracking USANDO TUS RUTAS CORRECTAS
    const tempDir = path.join(__dirname, '../../assets/temp'); // RUTA CORREGIDA
    await fs.mkdir(tempDir, { recursive: true });
    
    const trackingInfo = {
      generationId: videoGeneration.generationId,
      sessionId: sessionId,
      script: script,
      presenter_number: presenter_number,
      imageName: imageName,
      audioPath: finalAudioPath,
      startTime: Date.now(),
      status: 'generating',
      audioAssetId: audioData.audioAssetId,
      imageAssetId: imagenData.imageAssetId,
      // IMPORTANTE: Marcar que debe ejecutar descarga completa
      shouldDownload: true,
      downloadMethod: 'background_process'
    };

    const trackingFile = path.join(tempDir, `${sessionId}_tracking.json`);
    await fs.writeFile(trackingFile, JSON.stringify(trackingInfo, null, 2));

    console.error(`Video iniciado exitosamente. Generation ID: ${videoGeneration.generationId}`);

    // PASO 5: INICIAR PROCESO DE DESCARGA EN BACKGROUND (TU LÓGICA COMPLETA)
    // Este proceso se ejecuta independientemente de Claude MCP
    setImmediate(async () => {
      try {
        console.error(`[BACKGROUND] Iniciando proceso de descarga automatica para ${videoGeneration.generationId}`);
        
        // EJECUTAR TU LÓGICA COMPLETA DE DESCARGA
        const resultado = await videoGenerator.generarVideoCompleto(
          audioBuffer, 
          imageName, 
          sessionId + '_bg', // session diferente para background
          script
        );
        
        if (resultado.success) {
          console.error(`[BACKGROUND] Video descargado exitosamente: ${resultado.nombreArchivo}`);
          
          // Actualizar tracking con resultado
          const updatedTracking = {
            ...trackingInfo,
            status: 'completed',
            downloadCompleted: true,
            videoFile: resultado.archivo,
            captionFile: resultado.caption?.archivo,
            completedAt: Date.now()
          };
          
          await fs.writeFile(trackingFile, JSON.stringify(updatedTracking, null, 2));
        } else {
          console.error(`[BACKGROUND] Error en descarga: ${resultado.error}`);
          
          // Marcar como error en tracking
          const errorTracking = {
            ...trackingInfo,
            status: 'error',
            error: resultado.error,
            errorAt: Date.now()
          };
          
          await fs.writeFile(trackingFile, JSON.stringify(errorTracking, null, 2));
        }
      } catch (error) {
        console.error(`[BACKGROUND] Error fatal en proceso automatico:`, error);
      }
    });

    return {
      content: [
        {
          type: 'text',
          text: `VIDEO INICIADO EXITOSAMENTE

Generation ID: ${videoGeneration.generationId}
Session ID: ${sessionId}
Tiempo estimado: 5-8 minutos
Estado: Generando en Hedra...

Detalles del video:
- Presentador: Foxbrizio ${presenter_number}
- Script: ${script.length} caracteres
- Audio: ${Math.round(audioBuffer.length / 1024)} KB
- Imagen: ${imageName}

Assets procesados:
- Audio Asset ID: ${audioData.audioAssetId}
- Image Asset ID: ${imagenData.imageAssetId}

PROCESO AUTOMATICO INICIADO:
El video se descargara automaticamente usando tu logica robusta original.
Claude MCP actua como vigilante - el proceso continua independientemente.

SIGUIENTE PASO:
Para verificar progreso, usa: check_video_status con Generation ID: ${videoGeneration.generationId}

El proceso de descarga automatica esta ejecutandose en background con:
- 15 intentos de verificacion
- Descarga forzada al final
- Generacion automatica de caption
- Guardado en carpetas locales`
        }
      ]
    };

  } catch (error) {
    console.error('Error iniciando generacion de video:', error);

    return {
      content: [
        {
          type: 'text',
          text: `Error iniciando generacion de video: ${error instanceof Error ? error.message : 'Error desconocido'}

Posibles causas:
- Problemas con APIs (Hedra, ElevenLabs)
- Audio o imagen invalidos
- Configuracion incorrecta
- Limits de API alcanzados

Sugerencias:
- Verifica tus creditos de Hedra
- Confirma que todas las API keys estan configuradas
- Intenta con un presentador diferente
- Revisa que el script no sea muy largo`
        }
      ],
      isError: true
    };
  }
}