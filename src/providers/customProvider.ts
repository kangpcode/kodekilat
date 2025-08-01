import axios from 'axios';
import { AIModel } from '../types';

export class CustomProvider {
  private providers: Array<{
    id: string;
    name: string;
    endpoint: string;
    apiKey?: string;
  }>;

  constructor(providers: Array<{
    id: string;
    name: string;
    endpoint: string;
    apiKey?: string;
  }>) {
    this.providers = providers;
  }

  async getModels(): Promise<AIModel[]> {
    return this.providers.map(provider => ({
      id: provider.id,
      name: provider.name,
      provider: 'custom',
      endpoint: provider.endpoint,
      isLocal: false
    }));
  }

  async generateCompletion(providerId: string, prompt: string, systemPrompt?: string): Promise<string> {
    const provider = this.providers.find(p => p.id === providerId);
    if (!provider) {
      throw new Error(`Provider with ID ${providerId} not found`);
    }

    try {
      const response = await axios.post(provider.endpoint, {
        prompt,
        system: systemPrompt,
        stream: false
      }, {
        headers: provider.apiKey ? {
          'Authorization': `Bearer ${provider.apiKey}`
        } : {}
      });
      
      // Handle different response formats
      if (response.data.choices && response.data.choices.length > 0) {
        // OpenAI-like format
        return response.data.choices[0].text || response.data.choices[0].message?.content || '';
      } else if (response.data.generated_text) {
        // HuggingFace-like format
        return response.data.generated_text;
      } else if (response.data.response) {
        // Ollama-like format
        return response.data.response;
      } else {
        // Generic format
        return response.data;
      }
    } catch (error) {
      console.error(`Error generating completion with custom provider ${providerId}:`, error);
      throw error;
    }
  }
}
