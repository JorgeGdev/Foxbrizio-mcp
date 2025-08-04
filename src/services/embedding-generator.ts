// @ts-nocheck
import OpenAI from 'openai';

export class EmbeddingGenerator {
    private openai: OpenAI;
    
    constructor() {
        this.openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY as string,
        });
    }
    
    async generateEmbedding(text: string): Promise<number[]> {
        try {
            // Limpiar y preparar texto para embedding
            const cleanText = this.prepareTextForEmbedding(text);
            
            const response = await this.openai.embeddings.create({
                model: "text-embedding-3-small", // Más barato que text-embedding-3-large
                input: cleanText,
                encoding_format: "float",
            });
            
            return response.data[0].embedding;
        } catch (error) {
            console.error('Error generando embedding:', error);
            throw error;
        }
    }
    
    private prepareTextForEmbedding(text: string): string {
        // Limpiar texto para mejor embedding
        return text
            .replace(/https?:\/\/\S+/g, '') // Remover URLs
            .replace(/@\w+/g, '') // Remover menciones
            .replace(/#(\w+)/g, '$1') // Limpiar hashtags
            .replace(/\s+/g, ' ') // Normalizar espacios
            .trim()
            .substring(0, 1000); // Limitar longitud para costos
    }
    
    async generateMultipleEmbeddings(texts: string[]): Promise<number[][]> {
        const embeddings: number[][] = [];
        
        // Procesar en lotes de 5 para evitar rate limits
        for (let i = 0; i < texts.length; i += 5) {
            const batch = texts.slice(i, i + 5);
            const batchPromises = batch.map(text => this.generateEmbedding(text));
            
            try {
                const batchResults = await Promise.all(batchPromises);
                embeddings.push(...batchResults);
                
                // Pausa breve entre lotes
                if (i + 5 < texts.length) {
                    await new Promise(resolve => setTimeout(resolve, 100));
                }
            } catch (error) {
                console.error(`Error en lote ${i}-${i+5}:`, error);
                // Agregar embeddings vacíos para mantener orden
                for (let j = 0; j < batch.length; j++) {
                    embeddings.push([]);
                }
            }
        }
        
        return embeddings;
    }
}