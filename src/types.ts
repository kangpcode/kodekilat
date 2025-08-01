export interface AIModel {
  id: string;
  name: string;
  provider: string;
  isLocal: boolean;
  capabilities?: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  images?: string[];
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: string;
}

export interface InlineSuggestion {
  id: string;
  text: string;
  score?: number;
  position?: { line: number; character: number };
  fileId?: string;
}

export interface ProviderConfig {
  defaultModel: string;
  ollama?: {
    baseUrl: string;
  };
  openai?: {
    apiKey: string;
  };
  gemini?: {
    apiKey: string;
  };
}

export interface KodeKilatConfig {
  providerConfig: ProviderConfig;
  selectedModel: string;
  maxTokens: number;
  temperature: number;
  topP: number;
  contextWindow: number;
}
