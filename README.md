# 🦊⚽ Foxbrizio MCP - Sistema Completo de Producción de Contenido Deportivo

[![MCP](https://img.shields.io/badge/MCP-Model%20Context%20Protocol-blue)](https://modelcontextprotocol.io/)
[![Claude Desktop](https://img.shields.io/badge/Claude-Desktop%20Compatible-orange)](https://claude.ai/download)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue)](https://typescriptlang.org/)

## 🎯 ¿Qué es Foxbrizio MCP?

**Foxbrizio MCP** es el primer sistema de **Model Context Protocol** que convierte a Claude Desktop en un **estudio de producción deportiva completo**. Con comandos naturales, puedes generar contenido viral de fútbol desde búsqueda de noticias hasta videos completos listos para redes sociales.

### 🎬 De la Idea al Video en Minutos

```
TÚ: "Busca tweets sobre Haaland y créame un video épico con presentador 5"

CLAUDE: 
🔍 Busca tweets → 🎭 Genera script → 🔊 Crea audio → 🎬 Produce video
✅ Video listo para TikTok/Instagram en ~10 minutos
```

## 🚀 Características Principales

### 🔍 **Búsqueda Inteligente**
- Base de datos RAG con tweets de Fabrizio Romano
- Búsqueda por keywords específicas  
- Filtros VIP para noticias importantes

### 🎭 **Generación de Scripts**
- IA especializada en contenido deportivo
- Estilo Foxbrizio Romano (mitad tigre, mitad napolitano)
- Scripts optimizados para 75-80 palabras (~20 segundos)

### 🔊 **Audio Profesional**
- Síntesis de voz con ElevenLabs
- Voz italiana apasionada configurada
- Optimizado para costos (scripts cortos)

### 🎬 **Videos Completos**
- 9 presentadores virtuales (Foxbrizio 1-9)
- Generación con Hedra AI
- Formato vertical 9:16 (perfecto para redes)
- Captions virales automáticos

### 🐦 **Scraping Automático**
- TwitterAPI.io optimizado para tokens
- Horarios inteligentes (evita cuando Fabrizio duerme)
- Sistema VIP para noticias urgentes

## 📋 Herramientas Disponibles

| Herramienta | Descripción | Uso Principal |
|-------------|-------------|---------------|
| `test_foxbrizrio` | Verificar funcionamiento | Testing |
| `search_fabrizio_tweets` | Buscar en base de datos | Investigación |
| `generate_foxbrizio_script` | Scripts deportivos épicos | Contenido |
| `generate_foxbrizio_audio` | Audio con ElevenLabs | Producción |
| `select_foxbrizio_presenter` | Validar presentadores 1-9 | Pre-producción |
| `generate_complete_foxbrizio_video` | Video completo end-to-end | Producción Final |
| `scrape_fabrizio_tweets` | Obtener tweets frescos | Actualización |

## 🎯 Ejemplos de Uso

### 📝 **Comandos Básicos**

```
"¿Qué herramientas MCP tienes disponibles?"
```

```
"Busca tweets sobre Haaland en la base de datos"
```

```
"Genera un script épico de Foxbrizio Romano sobre las últimas noticias de Haaland"
```

```
"Valida que el presentador Foxbrizio 7 esté disponible"
```

### 🎬 **Producción de Contenido**

```
"Busca tweets sobre Real Madrid y genera un script dramático de 75 palabras"
```

```
"Crea audio con este script: '¡Bombazo! Mbappé al PSG confirmado. Las negociaciones llegaron a buen puerto después de semanas intensas. El traspaso se cierra por 180 millones. ¡Es ufficiale!'"
```

```
"Selecciona el presentador Foxbrizio 3 y procésalo para Hedra"
```

### 🚀 **Flujos Completos**

```
"Busca tweets VIP sobre transferencias, genera script épico, créame audio y video completo con presentador 5"
```

```
"Haz scraping de las últimas 6 horas, encuentra la noticia más importante, y créame un video viral con presentador 9"
```

```
"Busca información sobre Bellingham, genera script de análisis, audio profesional, y video completo listo para TikTok"
```

### 🔥 **Comandos Avanzados**

```
"Obtén tweets VIP de Fabrizio Romano de las últimas 12 horas, selecciona los 3 más importantes, genera scripts épicos para cada uno, y créame videos con presentadores diferentes (3, 5, y 7)"
```

```
"Haz scraping automático, detecta si hay noticias 'here we go', genera contenido urgente y créame video express con el primer presentador disponible"
```

```
"Busca tweets sobre la ventana de transferencias, genera un script de resumen semanal de 80 palabras, audio dramático, y video con presentador 1 incluyendo caption viral optimizado"
```

### 📊 **Comandos de Análisis**

```
"Busca todos los tweets sobre PSG de los últimos días y resume las noticias más importantes"
```

```
"Haz scraping VIP y dime qué fichajes están 'confirmed' o 'done deal'"
```

```
"Busca tweets sobre Premier League y genera 3 scripts diferentes: uno épico, uno de análisis y uno de breaking news"
```

## 🛠️ Instalación y Configuración

### Prerrequisitos

- Node.js 18+
- Claude Desktop instalado
- APIs configuradas:
  - OpenAI (para scripts)
  - ElevenLabs (para audio)
  - Hedra AI (para videos)
  - Supabase (base de datos)
  - TwitterAPI.io (scraping)

### Instalación

1. **Clonar el proyecto**
```bash
git clone https://github.com/tu-usuario/foxbrizio-mcp.git
cd foxbrizio-mcp
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar variables de entorno**
```bash
cp .env.example .env
# Editar .env con tus API keys
```

4. **Compilar TypeScript**
```bash
npm run build
```

5. **Configurar Claude Desktop**

Editar `claude_desktop_config.json`:
```json
{
  "mcpServers": {
    "foxbrizio": {
      "command": "node",
      "args": ["E:\\ruta\\completa\\foxbrizio-mcp\\dist\\server.js"],
      "cwd": "E:\\ruta\\completa\\foxbrizio-mcp",
      "env": {
        "OPENAI_API_KEY": "tu_key_aqui",
        "ELEVENLABS_API_KEY": "tu_key_aqui",
        "HEDRA_API_KEY": "tu_key_aqui",
        "SUPABASE_URL": "tu_url_aqui",
        "SUPABASE_KEY": "tu_key_aqui",
        "TWITTERAPI_KEY": "tu_key_aqui"
      }
    }
  }
}
```

6. **Reiniciar Claude Desktop**

## 📁 Estructura del Proyecto

```
foxbrizio-mcp/
├── src/
│   ├── tools/                    # Herramientas MCP
│   │   ├── tweet-searcher.ts
│   │   ├── script-generator.ts
│   │   ├── audio-generator.ts
│   │   ├── presenter-selector.ts
│   │   ├── complete-video-generator.ts
│   │   └── twitter-scraper-tool.ts
│   ├── services/                 # Servicios especializados
│   │   ├── audio-processor.ts
│   │   ├── image-processor.ts
│   │   ├── video-generator.ts
│   │   └── twitter-scraper.ts
│   ├── types/                    # Definiciones TypeScript
│   │   └── index.ts
│   └── server.ts                 # Servidor MCP principal
├── assets/
│   ├── images/                   # Presentadores (foxbrizio1-9.png)
│   ├── audio/                    # Audios generados
│   ├── videos/                   # Videos finales
│   └── captions/                 # Captions para redes
├── dist/                         # Código compilado
└── package.json
```

## 🎭 Los Presentadores

Foxbrizio cuenta con 9 presentadores virtuales únicos:

Cada presentador tiene su propia imagen optimizada para Hedra AI.


## 🚀 Casos de Uso

### 📱 **Content Creators**
- Videos diarios sobre transferencias
- Contenido viral para TikTok/Instagram
- Análisis rápidos de noticias

### 🏢 **Medios Deportivos**
- Breaking news automáticas
- Resúmenes semanales
- Contenido personalizado

### ⚽ **Fans del Fútbol**
- Noticias de equipos favoritos
- Análisis personalizados
- Contenido para grupos/canales

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -m 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver `LICENSE` para más detalles.

## 🙏 Agradecimientos

- **Fabrizio Romano** - Por ser la fuente más confiable del fútbol mundial
- **Anthropic** - Por Claude y el Model Context Protocol
- **OpenAI** - Por GPT-4 y la generación de contenido
- **ElevenLabs** - Por la síntesis de voz realista
- **Hedra AI** - Por la generación de videos con IA
- **Comunidad MCP** - Por el desarrollo del protocolo

## 📞 Soporte

¿Problemas o preguntas? 

- 📧 Email: tu-email@ejemplo.com
- 💬 Discord: Tu servidor
- 🐦 Twitter: @tu-usuario

---

⚽ **Made with ❤️ for football fans worldwide** ⚽

> "En el fútbol, como en Foxbrizio MCP, la magia sucede cuando la pasión se encuentra con la tecnología" - Foxbrizio Romano