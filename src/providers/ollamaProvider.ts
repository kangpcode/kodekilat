import axios from 'axios';
import { AIModel } from '../types';

export class OllamaProvider {
  private baseUrl: string;

  constructor(baseUrl: string = 'http://localhost:11434') {
    this.baseUrl = baseUrl;
  }

  async getModels(): Promise<AIModel[]> {
    try {
      const response = await axios.get(`${this.baseUrl}/api/tags`);
      return response.data.models.map((model: any) => ({
        id: model.name,
        name: model.name,
        provider: 'ollama',
        isLocal: true
      }));
    } catch (error) {
      console.error('Error fetching Ollama models:', error);
      return [];
    }
  }

  async generateCompletion(model: string, prompt: string, systemPrompt?: string): Promise<string> {
    try {
      const response = await axios.post(`${this.baseUrl}/api/generate`, {
        model,
        prompt,
        system: systemPrompt,
        stream: false
      });
      
      return response.data.response;
    } catch (error) {
      console.error('Error generating completion with Ollama:', error);
      throw error;
    }
  }
}
