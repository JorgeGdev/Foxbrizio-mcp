#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
    CallToolRequestSchema,
    ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { searchTweetsTool } from './tools/tweet-searcher.js';
import { generateScriptTool } from './tools/script-generator.js';
import { generateAudioTool } from './tools/audio-generator.js';
import { presenterSelectorTool } from './tools/presenter-selector.js';
import { completeVideoGeneratorTool } from './tools/complete-video-generator.js';
import { twitterScraperTool } from './tools/twitter-scraper-tool.js';

class FoxbrizrioMCPServer {
    private server: Server;

    constructor() {
        console.error('🦊 Inicializando servidor Foxbrizrio MCP...');

        this.server = new Server(
            {
                name: 'foxbrizrio-mcp',
                version: '1.0.0',
            },
            {
                capabilities: {
                    tools: {},
                },
            }
        );

        this.setupToolHandlers();
        this.setupErrorHandling();
    }

    private setupToolHandlers() {
        // Listar herramientas disponibles
        this.server.setRequestHandler(ListToolsRequestSchema, async () => {
            console.error('📋 Cliente pidió lista de herramientas');

            return {
                tools: [
                    {
                        name: 'test_foxbrizrio',
                        description: 'Herramienta de prueba para verificar que Foxbrizrio MCP funciona',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                message: {
                                    type: 'string',
                                    description: 'Mensaje de prueba'
                                }
                            },
                            required: ['message']
                        }
                    },
                    {
                        name: 'search_fabrizio_tweets',
                        description: 'Busca tweets recientes de Fabrizio Romano sobre un tema específico en la base de datos',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                keyword: {
                                    type: 'string',
                                    description: 'Palabra clave para buscar en los tweets (ej: "Haaland", "Real Madrid", "transfer")'
                                },
                                limit: {
                                    type: 'number',
                                    description: 'Número máximo de tweets a retornar (default: 10)',
                                    default: 10,
                                    minimum: 1,
                                    maximum: 50
                                },
                                vip_only: {
                                    type: 'boolean',
                                    description: 'Solo buscar tweets VIP con "here we go", "done deal", etc.',
                                    default: false
                                }
                            },
                            required: ['keyword']
                        }
                    },
                    {
                        name: 'generate_foxbrizio_script',
                        description: 'Genera un script épico de Foxbrizio Romano basado en tweets de Fabrizio Romano',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                tweets: {
                                    type: 'array',
                                    items: { type: 'string' },
                                    description: 'Lista de tweets de Fabrizio Romano para basar el script'
                                },
                                topic: {
                                    type: 'string',
                                    description: 'Tema principal del script (ej: "Haaland", "Real Madrid")',
                                    default: 'fútbol'
                                },
                                style: {
                                    type: 'string',
                                    enum: ['epic', 'breaking', 'analysis'],
                                    description: 'Estilo del script',
                                    default: 'epic'
                                },
                                word_count: {
                                    type: 'number',
                                    description: 'Número objetivo de palabras (recomendado: 75-80)',
                                    default: 75,
                                    minimum: 60,
                                    maximum: 100
                                }
                            },
                            required: ['tweets']
                        }
                    },

                    {
                        name: 'generate_foxbrizio_audio',
                        description: 'Genera audio de Foxbrizio Romano usando ElevenLabs con el script proporcionado',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                script: {
                                    type: 'string',
                                    description: 'Script de Foxbrizio Romano para convertir a audio'
                                },
                                voice_id: {
                                    type: 'string',
                                    description: 'ID de la voz de ElevenLabs (opcional, usa el configurado por defecto)'
                                },
                                voice_name: {
                                    type: 'string',
                                    description: 'Nombre de la voz para referencia',
                                    default: 'GianP'
                                },
                                speed: {
                                    type: 'number',
                                    description: 'Velocidad del audio (0.5-2.0)',
                                    default: 1.0,
                                    minimum: 0.5,
                                    maximum: 2.0
                                },
                                stability: {
                                    type: 'number',
                                    description: 'Estabilidad de la voz (0.0-1.0)',
                                    default: 0.75,
                                    minimum: 0.0,
                                    maximum: 1.0
                                }
                            },
                            required: ['script']
                        }
                    },

                    {
                        name: 'select_foxbrizio_presenter',
                        description: 'Selecciona y valida un presentador Foxbrizio (1-9) para generar videos',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                presenter_number: {
                                    type: 'number',
                                    description: 'Número del presentador Foxbrizio (1-9)',
                                    minimum: 1,
                                    maximum: 9
                                },
                                validate_only: {
                                    type: 'boolean',
                                    description: 'Solo validar sin procesar para Hedra',
                                    default: false
                                }
                            },
                            required: ['presenter_number']
                        }
                    },

                    {
                        name: 'generate_complete_foxbrizio_video',
                        description: 'Genera un video completo de Foxbrizio Romano: audio + imagen + video + caption',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                script: {
                                    type: 'string',
                                    description: 'Script de Foxbrizio Romano para el video'
                                },
                                presenter_number: {
                                    type: 'number',
                                    description: 'Número del presentador Foxbrizio (1-9)',
                                    minimum: 1,
                                    maximum: 9
                                },
                                audio_path: {
                                    type: 'string',
                                    description: 'Ruta del audio generado (opcional si se integra con audio generator)'
                                },
                                generate_caption: {
                                    type: 'boolean',
                                    description: 'Generar caption viral para redes sociales',
                                    default: true
                                }
                            },
                            required: ['script', 'presenter_number']
                        }
                    },

                    {
                        name: 'scrape_fabrizio_tweets',
                        description: 'Hace scraping de tweets de Fabrizio Romano con TwitterAPI.io optimizado',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                action: {
                                    type: 'string',
                                    enum: ['scrape', 'recent', 'vip'],
                                    description: 'Tipo de scraping: completo, recientes o solo VIP'
                                },
                                hours: {
                                    type: 'number',
                                    description: 'Horas hacia atrás para scraping recent',
                                    default: 12,
                                    minimum: 1,
                                    maximum: 72
                                },
                                count: {
                                    type: 'number',
                                    description: 'Número de tweets a obtener',
                                    default: 15,
                                    minimum: 5,
                                    maximum: 50
                                },
                                save_to_database: {
                                    type: 'boolean',
                                    description: 'Guardar tweets en Supabase automáticamente',
                                    default: true
                                }
                            },
                            required: ['action']
                        }
                    }
                ]
            };
        });

        // Manejar llamadas a herramientas
        this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
            const { name, arguments: args } = request.params;

            console.error(`🔧 Ejecutando herramienta: ${name}`);
            console.error(`📝 Argumentos:`, args);

            try {
                switch (name) {
                    case 'test_foxbrizrio':
                        return await this.testTool(args);

                    case 'search_fabrizio_tweets':
                        return await searchTweetsTool(args as any);

                    case 'generate_foxbrizio_script':
                        return await generateScriptTool(args as any);

                    case 'generate_foxbrizio_audio':
                        return await generateAudioTool(args as any);

                    case 'select_foxbrizio_presenter':
                        return await presenterSelectorTool(args as any);

                    case 'generate_complete_foxbrizio_video':
                        return await completeVideoGeneratorTool(args as any);

                    case 'scrape_fabrizio_tweets':
                        return await twitterScraperTool(args as any);



                    default:
                        throw new Error(`Herramienta ${name} no encontrada`);
                }
            } catch (error) {
                console.error('❌ Error:', error);
                return {
                    content: [
                        {
                            type: 'text',
                            text: `Error: ${error instanceof Error ? error.message : 'Error desconocido'}`
                        }
                    ],
                    isError: true
                };
            }
        });
    }

    private async testTool(args: any) {
        const message = args.message || 'Sin mensaje';

        console.error(`🧪 Ejecutando test con mensaje: ${message}`);

        return {
            content: [
                {
                    type: 'text',
                    text: `🦊 ¡Foxbrizrio MCP funciona perfectamente!
          
✅ Servidor: Activo
✅ Mensaje recibido: "${message}"
✅ TypeScript: Funcionando
✅ MCP SDK: Conectado

🎬 ¡Listo para generar videos deportivos épicos!`
                }
            ]
        };
    }

    private setupErrorHandling() {
        this.server.onerror = (error) => {
            console.error('💥 Error del servidor MCP:', error);
        };

        process.on('SIGINT', async () => {
            console.error('👋 Cerrando servidor Foxbrizrio MCP...');
            await this.server.close();
            process.exit(0);
        });
    }

    async run() {
        const transport = new StdioServerTransport();
        await this.server.connect(transport);
        console.error('🚀 Servidor Foxbrizrio MCP ejecutándose en stdio');
        console.error('🎯 Listo para recibir comandos de Claude Desktop');
    }
}

// Inicializar y ejecutar el servidor
const server = new FoxbrizrioMCPServer();
server.run().catch((error) => {
    console.error('💥 Error fatal:', error);
    process.exit(1);
});