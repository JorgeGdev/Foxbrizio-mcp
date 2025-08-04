import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import TigrizioImageProcessor from '../services/image-processor.js';

interface PresenterSelectorArgs {
  presenter_number: number;
  validate_only?: boolean;
}

export async function presenterSelectorTool(args: PresenterSelectorArgs): Promise<CallToolResult> {
  const { presenter_number, validate_only = false } = args;
  
  try {
    console.error(`Seleccionando presentador Foxbrizio ${presenter_number}...`);
    
    // Validar número de presentador
    if (!presenter_number || presenter_number < 1 || presenter_number > 9) {
      return {
        content: [
          {
            type: 'text',
            text: `Número de presentador inválido: ${presenter_number}

 **Presentadores disponibles**: Foxbrizio 1, 2, 3, 4, 5, 6, 7, 8, 9

 **Uso correcto**: Usa un número entre 1 y 9
 **Ejemplo**: presenter_number: 5`
          }
        ],
        isError: true
      };
    }
    
    // Crear nombre de imagen
    const imageName = `foxbrizio${presenter_number}`;
    const sessionId = `presenter_${Date.now()}`;
    
    // Crear instancia del procesador de imágenes
    const imageProcessor = new TigrizioImageProcessor();
    
    // Validar que la imagen existe
    console.error(`Validando imagen: ${imageName}.png`);
    const validacion = await imageProcessor.validarImagen(imageName, sessionId);
    
    if (!validacion.valida) {
      // Obtener sugerencias de imágenes disponibles
      const sugerencias = await imageProcessor.verificarImagenesDisponibles();
      
      return {
        content: [
          {
            type: 'text',
            text: `Presentador Foxbrizio ${presenter_number} no encontrado

 **Error**: ${validacion.error}

 **Presentadores disponibles**:
${sugerencias.success ? 
  sugerencias.imagenes.map(img => `- ${img.replace('foxbrizio', 'Foxbrizio ')}`).join('\n') : 
  'No se pudieron verificar las imágenes disponibles'}

 **Solución**: 
1. Verifica que el archivo \`foxbrizio${presenter_number}.png\` existe en assets/images/
2. O usa un presentador diferente`
          }
        ],
        isError: true
      };
    }
    
    // Si solo es validación, retornar resultado
    if (validate_only) {
      return {
        content: [
          {
            type: 'text',
            text: `**Presentador Foxbrizio ${presenter_number} disponible**

**Detalles de la imagen:**
- Nombre: ${validacion.nombre}
- Tamaño: ${validacion.sizeKB} KB
- Archivo: ${validacion.archivo}

**Listo para generar videos**`
          }
        ]
      };
    }
    
    // Procesar imagen completa para Hedra
    console.error(`Procesando imagen para Hedra...`);
    const resultado = await imageProcessor.procesarImagen(imageName, sessionId);
    
    if (!resultado.success) {
      return {
        content: [
          {
            type: 'text',
            text: `Error procesando imagen del presentador: ${resultado.error}

**Posibles soluciones**:
- Verifica tu API key de Hedra
- Revisa la conexión a internet  
- Intenta con otro presentador`
          }
        ],
        isError: true
      };
    }
    
    return {
      content: [
        {
          type: 'text',
          text: `**Presentador Foxbrizio ${presenter_number} listo para video**

**Imagen procesada exitosamente**:
- **Asset ID**: ${resultado.imageAssetId}
- **Nombre**: ${resultado.nombre}
- **Tamaño**: ${resultado.tamaño}
- **Estado**: Subido a Hedra ✅

**Detalles técnicos**:
- Archivo local: ${resultado.archivo}
- Tamaño en bytes: ${resultado.tamañoBytes?.toLocaleString() || 'No disponible'}
- Tipo: PNG optimizado para Hedra

 **Siguiente paso**: ¡Listo para generar video épico!

 **Tip**: Este presentador ya está cargado en Hedra y listo para ser usado con cualquier audio de Foxbrizio Romano.`
        }
      ]
    };
    
  } catch (error) {
    console.error('Error en selector de presentadores:', error);
    
    return {
      content: [
        {
          type: 'text',
          text: `Error inesperado en selector de presentadores: ${error instanceof Error ? error.message : 'Error desconocido'}

**Verifica**:
- Configuración de Hedra API
- Archivos de imágenes en assets/images/
- Conexión a internet`
        }
      ],
      isError: true
    };
  }
}