import * as vscode from 'vscode';
import { InlineSuggestion } from '../types';
import { ProviderManager } from '../providers';
import { ConfigManager } from '../utils/configManager';

export class SuggestionProvider {
  private providerManager: ProviderManager;

  constructor(providerManager: ProviderManager) {
    this.providerManager = providerManager;
  }

  async provideInlineSuggestions(document: vscode.TextDocument, position: vscode.Position): Promise<InlineSuggestion[]> {
    try {
      // Get the current configuration
      const config = ConfigManager.getConfig();
      
      // Get context around the cursor (100 lines before and after)
      const startLine = Math.max(0, position.line - 100);
      const endLine = Math.min(document.lineCount - 1, position.line + 100);
      const context = document.getText(
        new vscode.Range(
          new vscode.Position(startLine, 0),
          new vscode.Position(endLine, document.lineAt(endLine).text.length)
        )
      );

      // Create a prompt for the AI model
      const prompt = `Provide a concise code completion for the following code. 
Respond only with the code that should be inserted at the cursor position, nothing else.

${context}

Cursor position: Line ${position.line + 1}, Character ${position.character + 1}
Completion:`;

      // Generate completion using the selected model
      const completion = await this.providerManager.generateCompletion(
        config.selectedModel,
        prompt
      );

      // Create an inline suggestion
      const suggestion: InlineSuggestion = {
        id: Date.now().toString(),
        text: completion.trim(),
        position: { line: position.line, character: position.character },
        fileId: document.uri.toString()
      };

      return [suggestion];
    } catch (error) {
      console.error('Error generating inline suggestion:', error);
      return [];
    }
  }

  async acceptSuggestion(suggestion: InlineSuggestion): Promise<void> {
    try {
      if (!suggestion.fileId) {
        throw new Error('File ID is required to accept suggestion');
      }
      
      const uri = vscode.Uri.parse(suggestion.fileId);
      const editor = vscode.window.visibleTextEditors.find(e => e.document.uri.toString() === uri.toString());
      
      if (editor && suggestion.position) {
        const position = new vscode.Position(suggestion.position.line, suggestion.position.character);
        await editor.edit((editBuilder: vscode.TextEditorEdit) => {
          editBuilder.insert(position, suggestion.text);
        });
      }
    } catch (error) {
      console.error('Error accepting suggestion:', error);
    }
  }
}
