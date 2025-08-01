import * as vscode from 'vscode';
import { KodeKilatConfig, ProviderConfig } from '../types';

export class ConfigManager {
  private static readonly CONFIG_KEY = 'kodekilat';
  
  private static readonly DEFAULT_PROVIDER_CONFIG: ProviderConfig = {
    defaultModel: 'ollama/qwen2.5-coder:7b',
    ollama: {
      baseUrl: 'http://localhost:11434'
    }
  };

  private static readonly DEFAULT_CONFIG: KodeKilatConfig = {
    providerConfig: this.DEFAULT_PROVIDER_CONFIG,
    selectedModel: 'ollama/qwen2.5-coder:7b',
    maxTokens: 2048,
    temperature: 0.7,
    topP: 0.9,
    contextWindow: 4096
  };

  static getConfig(): KodeKilatConfig {
    const config = vscode.workspace.getConfiguration(this.CONFIG_KEY);
    return {
      ...this.DEFAULT_CONFIG,
      ...config
    };
  }

  static async updateConfig(newConfig: Partial<KodeKilatConfig>): Promise<void> {
    const config = vscode.workspace.getConfiguration(this.CONFIG_KEY);
    for (const [key, value] of Object.entries(newConfig)) {
      await config.update(key, value, vscode.ConfigurationTarget.Global);
    }
  }

  static async setConfig(config: KodeKilatConfig): Promise<void> {
    await this.updateConfig(config);
  }

  static async updateProviderConfig(providerConfig: ProviderConfig): Promise<void> {
    try {
      const currentConfig = this.getConfig();
      currentConfig.providerConfig = providerConfig;
      await this.setConfig(currentConfig);
    } catch (error) {
      console.error('Error updating provider config:', error);
      throw error;
    }
  }

  static async updateSelectedModel(modelId: string): Promise<void> {
    try {
      const currentConfig = this.getConfig();
      currentConfig.selectedModel = modelId;
      await this.setConfig(currentConfig);
    } catch (error) {
      console.error('Error updating selected model:', error);
      throw error;
    }
  }
}
