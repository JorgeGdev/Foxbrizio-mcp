import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { createClient } from '@supabase/supabase-js';

// Interfaz para los argumentos de búsqueda
interface SearchTweetsArgs {
  keyword: string;
  limit?: number;
  vip_only?: boolean;
}

// Interfaz para los tweets
interface Tweet {
  id: number;
  tweet_id: string;
  content: string;
  author_name: string;
  created_at: string;
  is_vip: boolean;
  keywords: string[];
}

export async function searchTweetsTool(args: SearchTweetsArgs): Promise<CallToolResult> {
  const { keyword, limit = 10, vip_only = false } = args;
  
  try {
    console.error(`🔍 Buscando tweets sobre: "${keyword}"`);
    console.error(`📊 Límite: ${limit}, Solo VIP: ${vip_only}`);
    
    // Conectar a Supabase (misma configuración que tu proyecto original)
    const supabase = createClient(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_KEY!
    );
    
    // Construir la consulta
    let query = supabase
      .from('fabrizio_tweets')
      .select('*')
      .ilike('content', `%${keyword}%`)
      .order('created_at', { ascending: false })
      .limit(limit);
    
    // Si solo queremos tweets VIP
    if (vip_only) {
      query = query.eq('is_vip', true);
    }
    
    // Ejecutar la consulta
    const { data: tweets, error } = await query;
    
    if (error) {
      throw new Error(`Error de Supabase: ${error.message}`);
    }
    
    if (!tweets || tweets.length === 0) {
      return {
        content: [
          {
            type: 'text',
            text: `🚫 No se encontraron tweets sobre "${keyword}".
            
💡 Sugerencias:
- Prueba con palabras clave más generales
- Verifica que hay tweets en la base de datos
- Intenta sin filtro VIP si lo estabas usando`
          }
        ]
      };
    }
    
    // Formatear los resultados
    const formattedTweets = tweets.map((tweet: any) => ({
      id: tweet.id,
      content: tweet.content,
      author: tweet.author_name || 'Fabrizio Romano',
      date: new Date(tweet.created_at).toLocaleDateString('es-ES'),
      isVip: tweet.is_vip,
      keywords: tweet.keywords || []
    }));
    
    // Crear resumen
    const vipCount = formattedTweets.filter(t => t.isVip).length;
    const summary = `🐦 **Resultados de búsqueda: "${keyword}"**

📊 **Estadísticas:**
- Total encontrados: ${formattedTweets.length}
- Tweets VIP: ${vipCount}
- Tweets normales: ${formattedTweets.length - vipCount}

📝 **Tweets encontrados:**

${formattedTweets.map((tweet, index) => 
  `**${index + 1}.** ${tweet.isVip ? '🔥 [VIP]' : '📰'} (${tweet.date})
  "${tweet.content.substring(0, 150)}${tweet.content.length > 150 ? '...' : ''}"
  `).join('\n')}

✅ Tweets listos para generar script épico con IA.`;
    
    console.error(`✅ Encontrados ${formattedTweets.length} tweets`);
    
    return {
      content: [
        {
          type: 'text',
          text: summary
        }
      ]
    };
    
  } catch (error) {
    console.error('❌ Error buscando tweets:', error);
    
    return {
      content: [
        {
          type: 'text',
          text: `❌ Error buscando tweets: ${error instanceof Error ? error.message : 'Error desconocido'}

🔧 Posibles soluciones:
- Verifica las credenciales de Supabase en .env
- Asegúrate de que la tabla 'fabrizio_tweets' existe
- Revisa la conexión a internet`
        }
      ],
      isError: true
    };
  }
}