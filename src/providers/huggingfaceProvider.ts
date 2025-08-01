import axios from 'axios';
import { AIModel } from '../types';

export class HuggingFaceProvider {
  private apiKey: string;
  private baseUrl: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
    this.baseUrl = 'https://api-inference.huggingface.co';
  }

  async getModels(): Promise<AIModel[]> {
    try {
      const response = await axios.get(`${this.baseUrl}/api/models`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });
      
      // Filter for code-related models
      const codeModels = response.data.filter((model: any) => 
        model.tags.includes('code') || 
        model.tags.includes('text-generation')
      );
      
      return codeModels.map((model: any) => ({
        id: model.id,
        name: model.id,
        provider: 'huggingface',
        isLocal: false
      }));
    } catch (error) {
      console.error('Error fetching HuggingFace models:', error);
      return [];
    }
  }

  async generateCompletion(model: string, inputs: string, parameters?: any): Promise<string> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/models/${model}`,
        {
          inputs,
          parameters: {
            max_new_tokens: 512,
            return_full_text: false,
            ...parameters
          }
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`
          }
        }
      );
      
      return response.data[0].generated_text;
    } catch (error) {
      console.error('Error generating completion with HuggingFace:', error);
      throw error;
    }
  }
}
