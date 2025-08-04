// Tipos compartidos para todo el proyecto

export interface Tweet {
  id: number;
  tweet_id: string;
  content: string;
  author_name: string;
  created_at: string;
  is_vip: boolean;
  keywords: string[];
}

export interface VideoGenerationArgs {
  presenter: number;
  topic: string;
  style?: 'epic' | 'breaking' | 'analysis';
}

export interface ScriptGenerationArgs {
  tweets: string[];
  style?: 'epic' | 'breaking' | 'analysis';
  word_count?: number;
}