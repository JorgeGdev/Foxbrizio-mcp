import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import TwitterScraper from '../services/twitter-scraper.js';
import { createClient } from '@supabase/supabase-js';
import { EmbeddingGenerator } from '../services/embedding-generator.js';

interface TwitterScraperArgs {
    action: 'scrape' | 'recent' | 'vip';
    hours?: number;
    count?: number;
    save_to_database?: boolean;
}

// FUNCIÓN PARA GUARDAR EN SUPABASE
async function saveTweetsToDatabase(tweets: any[], scraper: any) {
    try {
        console.error(`Guardando ${tweets.length} tweets con embeddings en Supabase...`);
        
        const supabase = createClient(
            process.env.SUPABASE_URL as string,
            process.env.SUPABASE_KEY as string
        );
        
        // Generar embeddings para todos los tweets
        const embeddingGenerator = new EmbeddingGenerator();
        const texts = tweets.map(tweet => tweet.text || tweet.content);
        const embeddings = await embeddingGenerator.generateMultipleEmbeddings(texts);
        
        const tweetsToSave = tweets.map((tweet, index) => {
            const vipInfo = scraper.isVipTweet(tweet.originalText || tweet.text);
            return {
                tweet_id: tweet.id,
                content: tweet.text,
                original_text: tweet.originalText || tweet.text,
                author_name: 'Fabrizio Romano',
                tweet_created_at: tweet.createdAt ? tweet.createdAt.toISOString() : new Date().toISOString(),
                created_at: new Date().toISOString(),
                scraped_at: new Date().toISOString(),
                processed_at: new Date().toISOString(),
                likes: tweet.likes || 0,
                retweets: tweet.retweets || 0,
                is_vip: vipInfo.isVip,
                vip_keyword: vipInfo.keyword,
                keywords: vipInfo.keyword ? [vipInfo.keyword] : [],
                embedding: embeddings[index] && embeddings[index].length > 0 ? embeddings[index] : null
            };
        });
        
        // Usar upsert para evitar duplicados
        const { data, error } = await supabase
            .from('fabrizio_tweets')
            .upsert(tweetsToSave, { 
                onConflict: 'tweet_id',
                ignoreDuplicates: false 
            });
        
        if (error) {
            console.error('Error guardando en Supabase:', error);
            return { 
                success: false, 
                error: error.message,
                saved: 0 
            };
        }
        
        // Contar cuántos embeddings se generaron exitosamente
        const embeddingsGenerated = tweetsToSave.filter(tweet => tweet.embedding !== null).length;
        
        console.error(`Tweets guardados: ${tweetsToSave.length}, Embeddings: ${embeddingsGenerated}`);
        
        return { 
            success: true, 
            saved: tweetsToSave.length,
            embeddings: embeddingsGenerated,
            data: data 
        };
        
    } catch (error) {
        console.error('Error en función de guardado:', error);
        return { 
            success: false, 
            error: error instanceof Error ? error.message : 'Error desconocido',
            saved: 0 
        };
    }
}

export async function twitterScraperTool(args: TwitterScraperArgs): Promise<CallToolResult> {
    const {
        action,
        hours = 12,
        count = 15,
        save_to_database = true
    } = args;

    try {
        console.error(`Ejecutando scraper de Twitter: ${action}`);

        const scraper = new TwitterScraper();

        switch (action) {
            case 'scrape':
                // Scraping completo optimizado
                const result = await scraper.performOptimizedScraping();

                if (!result.success) {
                    throw new Error(result.error);
                }

                // GUARDAR EN BASE DE DATOS SI SE SOLICITA
                let saveInfo = '';
                if (save_to_database && result.tweets && result.tweets.length > 0) {
                    const saveResult = await saveTweetsToDatabase(result.tweets, scraper);
                    if (saveResult.success) {
                        saveInfo = `\n💾 **Base de datos actualizada**: ${saveResult.saved} tweets guardados en Supabase ✅`;
                    } else {
                        saveInfo = `\n⚠️ **Error guardando**: ${saveResult.error}`;
                    }
                }

                return {
                    content: [
                        {
                            type: 'text',
                            text: `🐦 **SCRAPING COMPLETADO**

${result.summary}

📊 **Resultados técnicos**:
- **Tweets obtenidos**: ${result.tweets?.length || 0}
- **Tweets VIP**: ${result.vipTweets?.length || 0}
- **Timestamp**: ${result.timestamp}${saveInfo}

🎬 **Tweets listos para**:
- Generación de scripts épicos
- Búsqueda con RAG
- Videos automáticos

✅ **Estado**: Sistema listo para crear contenido`
                        }
                    ]
                };

            case 'recent':
                // Últimas horas para urgencias
                const recentTweets = await scraper.getRecentTweets(hours);

                // GUARDAR EN BASE DE DATOS SI SE SOLICITA
                let saveInfoRecent = '';
                if (save_to_database && recentTweets.length > 0) {
                    const saveResult = await saveTweetsToDatabase(recentTweets, scraper);
                    if (saveResult.success) {
                        saveInfoRecent = `\n💾 **Base de datos actualizada**: ${saveResult.saved} tweets guardados ✅`;
                    } else {
                        saveInfoRecent = `\n⚠️ **Error guardando**: ${saveResult.error}`;
                    }
                }

                const vipRecent = recentTweets.filter((tweet: any) =>
                    scraper.isVipTweet(tweet.originalText).isVip
                );

                return {
                    content: [
                        {
                            type: 'text',
                            text: `🚨 **TWEETS RECIENTES (${hours}h)**

📊 **Estadísticas**:
- **Total encontrados**: ${recentTweets.length}
- **Tweets VIP**: ${vipRecent.length}${saveInfoRecent}

${vipRecent.length > 0 ? `🔥 **TWEETS VIP URGENTES**:
${vipRecent.slice(0, 3).map((tweet: any, i: number) => {
                                const vipInfo = scraper.isVipTweet(tweet.originalText);
                                return `${i + 1}. [${vipInfo.keyword.toUpperCase()}] ${tweet.text.substring(0, 100)}...`;
                            }).join('\n')}` : ''}

📰 **TWEETS TOP**:
${recentTweets.slice(0, 5).map((tweet: any, i: number) =>
                                `${i + 1}. ${tweet.text.substring(0, 80)}... (❤️${tweet.likes} 🔄${tweet.retweets})`
                            ).join('\n')}

🎬 **Listos para generar videos**`
                        }
                    ]
                };

            case 'vip':
                // Solo tweets VIP
                const allTweets = await scraper.getMultipleTweets(count);
                const vipTweets = allTweets.filter((tweet: any) =>
                    scraper.isVipTweet(tweet.originalText).isVip
                );

                // GUARDAR SOLO LOS VIP EN BASE DE DATOS SI SE SOLICITA
                let saveInfoVip = '';
                if (save_to_database && vipTweets.length > 0) {
                    const saveResult = await saveTweetsToDatabase(vipTweets, scraper);
                    if (saveResult.success) {
                        saveInfoVip = `\n💾 **Base de datos actualizada**: ${saveResult.saved} tweets VIP guardados ✅`;
                    } else {
                        saveInfoVip = `\n⚠️ **Error guardando**: ${saveResult.error}`;
                    }
                }

                if (vipTweets.length === 0) {
                    return {
                        content: [
                            {
                                type: 'text',
                                text: `🔍 **BÚSQUEDA VIP COMPLETADA**

❌ **No se encontraron tweets VIP recientes**

🔎 **Keywords buscados**:
- "here we go"
- "done deal" 
- "breaking"
- "official"
- "confirmed"
- "exclusive"

💡 **Sugerencia**: Usa scraping normal para ver todos los tweets`
                            }
                        ]
                    };
                }

                return {
                    content: [
                        {
                            type: 'text',
                            text: `🚨 **TWEETS VIP ENCONTRADOS**

🔥 **Total VIP**: ${vipTweets.length}/${allTweets.length} tweets${saveInfoVip}

${vipTweets.map((tweet: any, i: number) => {
                                const vipInfo = scraper.isVipTweet(tweet.originalText);
                                return `**${i + 1}. [${vipInfo.keyword.toUpperCase()}]**
📝 "${tweet.text.substring(0, 150)}..."
❤️ ${tweet.likes} | 🔄 ${tweet.retweets}
`;
                            }).join('\n')}

🎬 **¡PERFECTOS PARA VIDEOS ÉPICOS!**`
                        }
                    ]
                };

            default:
                throw new Error(`Acción no válida: ${action}`);
        }

    } catch (error) {
        console.error('Error en Twitter scraper:', error);

        return {
            content: [
                {
                    type: 'text',
                    text: `❌ Error en scraping de Twitter: ${error instanceof Error ? error.message : 'Error desconocido'}

🔧 **Posibles causas**:
- API key de TwitterAPI.io inválida
- Rate limit alcanzado
- Problemas de conexión
- Fabrizio Romano sin tweets recientes

💡 **Sugerencias**:
- Verifica tu configuración de TwitterAPI.io
- Intenta más tarde si hay rate limit
- Usa acción 'recent' para últimas horas`
                }
            ],
            isError: true
        };
    }
}