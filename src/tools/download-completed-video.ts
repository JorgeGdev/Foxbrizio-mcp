import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import TigrizioVideoGenerator from '../services/video-generator.js';
import fs from 'fs/promises';
import path from 'path';

interface DownloadVideoArgs {
  generation_id: string;
  force_download?: boolean; // NUEVO: para forzar descarga
}

export async function downloadCompletedVideoTool(args: DownloadVideoArgs): Promise<CallToolResult> {
  const { generation_id, force_download = false } = args;
  
  try {
    console.error(`Descargando video: ${generation_id}`);

    // Validacion
    if (!generation_id || generation_id.trim().length === 0) {
      throw new Error('Generation ID requerido');
    }

    // Crear instancia del generador
    const videoGenerator = new TigrizioVideoGenerator();
    const sessionId = `download_${Date.now()}`;

    console.error('Verificando estado del video...');

    // PASO 1: Verificar estado en Hedra
    const estado = await videoGenerator.verificarEstadoVideo(generation_id, sessionId);

    // PASO 2: LÓGICA DE DESCARGA FORZADA (TU LÓGICA ORIGINAL)
    let videoUrl = null;
    let downloadAttempted = false;

    if (estado.ready && estado.url) {
      // Caso ideal: video completado
      videoUrl = estado.url;
      console.error('Video completado normalmente. Procediendo con descarga...');
    } else if (estado.url && (force_download || estado.status === 'unknown')) {
      // DESCARGA FORZADA: tu lógica épica que funciona
      console.error('Aplicando descarga forzada - video tiene URL pero estado no es "completed"');
      videoUrl = estado.url;
      downloadAttempted = true;
    } else {
      // Realmente no hay URL disponible
      return {
        content: [
          {
            type: 'text',
            text: `Video realmente no esta disponible para descarga

Generation ID: ${generation_id}
Estado actual: ${estado.status}
URL disponible: ${estado.url ? 'Si' : 'No'}
Error reportado: ${estado.error || 'Ninguno'}

OPCIONES:
1. Esperar mas tiempo (video aun procesando)
2. Usar force_download: true para intentar descarga agresiva
3. Verificar manualmente en hedra.com

El video puede estar en queue de Hedra o tener problemas internos.`
          }
        ],
        isError: true
      };
    }

    console.error(`URL obtenida: ${videoUrl.substring(0, 50)}...`);
    console.error('Iniciando descarga del archivo...');

    // PASO 3: DESCARGA ROBUSTA usando tu lógica original
    const videoDescargado = await videoGenerator.descargarVideo(videoUrl, sessionId);

    console.error(`Video descargado exitosamente: ${videoDescargado.nombreArchivo}`);

    // PASO 4: Cargar informacion de tracking para el caption
    let trackingInfo = null;
    let script = 'Video generado con Foxbrizio MCP';
    let imageName = 'foxbrizio1';

    try {
      const tempDir = path.join('assets', 'temp');
      const files = await fs.readdir(tempDir);
      
      for (const file of files) {
        if (file.endsWith('_tracking.json')) {
          const trackingPath = path.join(tempDir, file);
          const content = await fs.readFile(trackingPath, 'utf8');
          const info = JSON.parse(content);
          
          if (info.generationId === generation_id) {
            trackingInfo = info;
            script = info.script || script;
            imageName = info.imageName || imageName;
            break;
          }
        }
      }
    } catch (error) {
      console.error('No se pudo cargar informacion de tracking para caption');
    }

    // PASO 5: GENERAR CAPTION FORZADO (siempre intentar)
    let captionData = null;
    try {
      console.error('Generando caption para redes sociales...');

      // USAR TU LÓGICA ORIGINAL DE CAPTION
      const captionText = await videoGenerator.generarCaption(script, imageName, sessionId);
      
      // Crear nombre de archivo de caption
      const captionFileName = videoDescargado.nombreArchivo.replace('.mp4', '_caption.txt');
      
      // Asegurar que el directorio de captions existe
      const captionsDir = path.join('assets', 'captions');
      await fs.mkdir(captionsDir, { recursive: true });
      
      const captionPath = path.join(captionsDir, captionFileName);
      
      // GUARDAR CAPTION FORZADO
      await fs.writeFile(captionPath, captionText);

      captionData = {
        archivo: captionPath,
        nombreArchivo: captionFileName,
        caracteres: captionText.length,
        texto: captionText
      };

      console.error(`Caption generado y guardado: ${captionData.caracteres} caracteres`);

    } catch (error) {
      console.error(`Error generando caption: ${error}`);
      
      // CAPTION FALLBACK si falla OpenAI
      try {
        const fallbackCaption = `BOMBAZO en el mercado! ${script.substring(0, 80)}...\n\nQue opinas de este movimiento?\n\n#Football #TransferNews #BreakingNews #Fichajes #HereWeGo\n\nComenta tu opinion!`;
        
        const captionFileName = videoDescargado.nombreArchivo.replace('.mp4', '_caption.txt');
        const captionsDir = path.join('assets', 'captions');
        await fs.mkdir(captionsDir, { recursive: true });
        const captionPath = path.join(captionsDir, captionFileName);
        
        await fs.writeFile(captionPath, fallbackCaption);
        
        captionData = {
          archivo: captionPath,
          nombreArchivo: captionFileName,
          caracteres: fallbackCaption.length,
          texto: fallbackCaption
        };
        
        console.error('Caption fallback generado exitosamente');
      } catch (fallbackError) {
        console.error('Error incluso con caption fallback:', fallbackError);
      }
    }

    // PASO 6: Limpiar archivo de tracking
    if (trackingInfo) {
      try {
        const tempDir = path.join('assets', 'temp');
        const trackingFile = path.join(tempDir, `${trackingInfo.sessionId}_tracking.json`);
        await fs.unlink(trackingFile);
        console.error('Archivo de tracking limpiado');
      } catch (error) {
        console.error('No se pudo limpiar archivo de tracking');
      }
    }

    // PASO 7: Calcular tiempo total del proceso
    const currentTime = Date.now();
    const startTime = trackingInfo?.startTime || currentTime;
    const totalMinutes = Math.round((currentTime - startTime) / 60000);

    console.error(`PROCESO COMPLETADO. Tiempo total: ${totalMinutes} minutos`);

    return {
      content: [
        {
          type: 'text',
          text: `VIDEO DESCARGADO EXITOSAMENTE ${downloadAttempted ? '(DESCARGA FORZADA)' : ''}

ARCHIVO DE VIDEO:
- Nombre: ${videoDescargado.nombreArchivo}
- Ubicacion: ${videoDescargado.archivo}
- Tamaño: ${videoDescargado.tamaño}
- URL original: ${videoUrl}

${captionData ? `CAPTION GENERADO:
- Archivo: ${captionData.nombreArchivo}
- Ubicacion: ${captionData.archivo}
- Caracteres: ${captionData.caracteres}

PREVIEW DEL CAPTION:
"${captionData.texto.substring(0, 200)}${captionData.texto.length > 200 ? '...' : ''}"` : 'Caption: No se pudo generar'}

DETALLES DEL PROCESO:
- Generation ID: ${generation_id}
- Tiempo total: ${totalMinutes} minutos
- Session de descarga: ${sessionId}
- Metodo: ${downloadAttempted ? 'Descarga forzada (tu logica robusta)' : 'Descarga normal'}
${trackingInfo ? `- Presentador: Foxbrizio ${trackingInfo.presenter_number}
- Script original: ${script.substring(0, 100)}...` : ''}

ESTADO: COMPLETADO
El video y caption estan guardados en tu computadora.

UBICACION DE ARCHIVOS:
- Videos: assets/videos/${videoDescargado.nombreArchivo}
- Captions: assets/captions/${captionData?.nombreArchivo || 'no_generado'}

NOTA: ${downloadAttempted ? 'Se uso descarga forzada porque Hedra reportaba estado "unknown" pero tenia URL disponible.' : 'Descarga completada normalmente.'}`
        }
      ]
    };

  } catch (error) {
    console.error('Error descargando video:', error);

    return {
      content: [
        {
          type: 'text',
          text: `Error descargando video: ${error instanceof Error ? error.message : 'Error desconocido'}

Generation ID: ${generation_id}

ANALISIS DEL ERROR:
Este error puede indicar:
1. URL de video invalida o expirada
2. Problemas de conexion durante descarga
3. Error en generacion de caption
4. Problemas de permisos de escritura

SOLUCION INMEDIATA:
1. Verificar que el video existe en hedra.com manualmente
2. Usar force_download: true para descarga agresiva
3. Verificar permisos de escritura en assets/videos/

COMANDO PARA DESCARGA FORZADA:
download_completed_video con generation_id: ${generation_id} y force_download: true

Si el video aparece en hedra.com, deberia poder descargarse con descarga forzada.`
        }
      ],
      isError: true
    };
  }
}