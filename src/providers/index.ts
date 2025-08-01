import { AIModel, ProviderConfig } from '../types';
import { OllamaProvider } from './ollamaProvider';
import { HuggingFaceProvider } from './huggingfaceProvider';
import { CustomProvider } from './customProvider';

export class ProviderManager {
  private ollamaProvider: OllamaProvider;
  private huggingfaceProvider: HuggingFaceProvider;
  private customProvider: CustomProvider;

  constructor(config: ProviderConfig) {
    this.ollamaProvider = new OllamaProvider(config.ollama?.baseUrl || 'http://localhost:11434');
    this.huggingfaceProvider = new HuggingFaceProvider(config.openai?.apiKey || '');
    this.customProvider = new CustomProvider([]);
  }

  async getAllModels(): Promise<AIModel[]> {
    const [ollamaModels, huggingfaceModels, customModels] = await Promise.all([
      this.ollamaProvider.getModels(),
      this.huggingfaceProvider.getModels(),
      this.customProvider.getModels()
    ]);

    return [...ollamaModels, ...huggingfaceModels, ...customModels];
  }

  async generateCompletion(modelId: string, prompt: string, systemPrompt?: string): Promise<string> {
    // Find the model to determine which provider to use
    const allModels = await this.getAllModels();
    const model = allModels.find(m => m.id === modelId);
    
    if (!model) {
      throw new Error(`Model with ID ${modelId} not found`);
    }

    switch (model.provider) {
      case 'ollama':
        return this.ollamaProvider.generateCompletion(modelId, prompt, systemPrompt);
      case 'huggingface':
        return this.huggingfaceProvider.generateCompletion(modelId, prompt, { 
          max_new_tokens: 512, 
          return_full_text: false 
        });
      case 'custom':
        return this.customProvider.generateCompletion(modelId, prompt, systemPrompt);
      default:
        throw new Error(`Unsupported provider: ${model.provider}`);
    }
  }
}

export default ProviderManager;