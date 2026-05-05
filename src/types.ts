export type JLPTLevel = 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
export type TranslationLanguage = 'English' | 'Chinese (Simplified)' | 'Chinese (Traditional)' | 'Japanese' | 'Korean' | 'Spanish';

export interface LLMSettings {
  provider: 'gemini' | 'openai';
  apiKey: string;
  baseURL: string;
  model: string;
}

export interface Token {
  surface: string;
  reading?: string;
  meaning?: string;
  pos?: string;
  jlptLevel?: JLPTLevel | 'None';
  explanation?: string;
}

export interface GrammarPoint {
  pattern: string;
  meaning: string;
  explanation: string;
  jlptLevel: JLPTLevel;
}

export interface AnalysisResponse {
  tokens: Token[];
  grammarPoints: GrammarPoint[];
  translation: string;
}

export interface SavedItem {
  id: string;
  type: 'vocabulary' | 'grammar';
  term: string;
  reading?: string;
  meaning: string;
  context: string;
  dateAdded: number;
}
