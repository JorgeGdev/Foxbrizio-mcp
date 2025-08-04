import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import TigrizioVideoGenerator from '../services/video-generator.js';
import fs from 'fs/promises';
import path from 'path';

interface CheckVideoArgs {
  generation_id: string;
}

export async function checkVideoStatusTool(args: CheckVideoArgs): Promise<CallToolResult> {
  const { generation_id } = args;
  
  try {
    console.error(`Verificando estado del video: ${generation_id}`);

    // Validacion
    if (!generation_id || generation_id.trim().length === 0) {
      throw new Error('Generation ID requerido');
    }

    // Crear instancia del generador
    const videoGenerator = new TigrizioVideoGenerator();
    const sessionId = `check_${Date.now()}`;

    // Verificar estado en Hedra usando tu logica original
    const estado = await videoGenerator.verificarEstadoVideo(generation_id, sessionId);

    // Buscar informacion de tracking si existe
    let trackingInfo = null;
    try {
      const tempDir = path.join(__dirname, '../../assets/temp');
      const files = await fs.readdir(tempDir);
      
      for (const file of files) {
        if (file.endsWith('_tracking.json')) {
          const trackingPath = path.join(tempDir, file);
          const content = await fs.readFile(trackingPath, 'utf8');
          const info = JSON.parse(content);
          
          if (info.generationId === generation_id) {
            trackingInfo = info;
            break;
          }
        }
      }
    } catch (error) {
      console.error('No se pudo cargar informacion de tracking:', error);
    }

    // Calcular tiempo transcurrido
    const currentTime = Date.now();
    const startTime = trackingInfo?.startTime || currentTime;
    const elapsedMinutes = Math.round((currentTime - startTime) / 60000);

    console.error(`Estado verificado: ${estado.status}`);

    // Construir respuesta basada en el estado
    let statusMessage = '';
    let nextSteps = '';

    if (estado.ready && estado.url) {
      statusMessage = `ESTADO: COMPLETADO - LISTO PARA DESCARGA
      
El video ha sido generado exitosamente en Hedra.
Tiempo total de generacion: ${elapsedMinutes} minutos
URL de descarga disponible: Si

SIGUIENTE PASO:
Para descargar el video y generar caption, usa:
download_completed_video con Generation ID: ${generation_id}`;

      nextSteps = 'READY_TO_DOWNLOAD';

    } else if (estado.error) {
      statusMessage = `ESTADO: ERROR EN HEDRA

Error reportado: ${estado.error}
Generation ID: ${generation_id}
Tiempo transcurrido: ${elapsedMinutes} minutos

El video no pudo ser generado. Puede ser un problema temporal de Hedra.`;

      nextSteps = 'ERROR';

    } else {
      statusMessage = `ESTADO: PROCESANDO...

El video aun se esta generando en Hedra.
Estado actual: ${estado.status}
Tiempo transcurrido: ${elapsedMinutes} minutos
Tiempo estimado restante: ${Math.max(0, 8 - elapsedMinutes)} minutos

SIGUIENTE PASO:
Esperar 1-2 minutos mas y volver a verificar el estado.
Los videos de Hedra usualmente toman 5-8 minutos.`;

      nextSteps = 'STILL_PROCESSING';
    }

    // Agregar informacion de tracking si esta disponible
    let trackingDetails = '';
    if (trackingInfo) {
      trackingDetails = `

DETALLES DEL VIDEO:
- Session ID: ${trackingInfo.sessionId}
- Presentador: Foxbrizio ${trackingInfo.presenter_number}
- Script: ${trackingInfo.script.substring(0, 50)}...
- Imagen: ${trackingInfo.imageName}
- Iniciado: ${new Date(trackingInfo.startTime).toLocaleTimeString()}`;
    }

    return {
      content: [
        {
          type: 'text',
          text: `VERIFICACION DE ESTADO DE VIDEO

Generation ID: ${generation_id}
Ultimo check: ${new Date().toLocaleTimeString()}

${statusMessage}${trackingDetails}

Status interno: ${nextSteps}`
        }
      ]
    };

  } catch (error) {
    console.error('Error verificando estado de video:', error);

    return {
      content: [
        {
          type: 'text',
          text: `Error verificando estado de video: ${error instanceof Error ? error.message : 'Error desconocido'}

Generation ID: ${generation_id}

Posibles causas:
- Generation ID invalido o no existe
- Problemas de conexion con Hedra
- API key de Hedra invalida
- Video muy antiguo (mas de 24 horas)

Sugerencias:
- Verifica que el Generation ID sea correcto
- Intenta nuevamente en unos minutos
- Si persiste, inicia una nueva generacion de video`
        }
      ],
      isError: true
    };
  }
}