import * as vscode from 'vscode';
import { KodeKilatChatViewProvider } from './chat/chatViewProvider';
import { ProviderManager } from './providers';
import { SuggestionProvider } from './inline/suggestionProvider';
import { ConfigManager } from './utils/configManager';

let providerManager: ProviderManager;
let suggestionProvider: SuggestionProvider;

export async function activate(context: vscode.ExtensionContext) {
	console.log('KodeKilat extension is now active!');

	// Initialize configuration
	const config = ConfigManager.getConfig();
	providerManager = new ProviderManager(config.providerConfig);
	suggestionProvider = new SuggestionProvider(providerManager);

	// Register the chat view provider
	const chatViewProvider = new KodeKilatChatViewProvider(context.extensionUri);
	context.subscriptions.push(
		vscode.window.registerWebviewViewProvider(
			KodeKilatChatViewProvider.viewType,
			chatViewProvider
		)
	);

	// Register inline suggestion provider
	const inlineCompletionProvider = vscode.languages.registerInlineCompletionItemProvider(
		{ pattern: '**' },
		{
			provideInlineCompletionItems: async (document: vscode.TextDocument, position: vscode.Position, _context: vscode.InlineCompletionContext, _token: vscode.CancellationToken) => {
				const suggestions = await suggestionProvider.provideInlineSuggestions(document, position);
				return suggestions.map(suggestion => ({
					text: suggestion.text,
					insertText: suggestion.text,
					range: new vscode.Range(position, position)
				}));
			}
		}
	);

	// Register commands
	const startChatCommand = vscode.commands.registerCommand('kodekilat.startChat', () => {
		vscode.commands.executeCommand('kodekilat-chat-view.focus');
	});

	const generateFromImageCommand = vscode.commands.registerCommand('kodekilat.generateFromImage', () => {
		vscode.window.showInformationMessage('KodeKilat: Generate from Image command executed');
		// Implementation will be added later
	});

	const fixCurrentFileCommand = vscode.commands.registerCommand('kodekilat.fixCurrentFile', () => {
		vscode.window.showInformationMessage('KodeKilat: Fix Current File command executed');
		// Implementation will be added later
	});

	const switchModelCommand = vscode.commands.registerCommand('kodekilat.switchModel', async () => {
		const models = await providerManager.getAllModels();
		const modelItems: { label: string; description: string; modelId: string }[] = models.map(model => ({
			label: model.name,
			description: model.provider,
			modelId: model.id
		}));

		const selected = await vscode.window.showQuickPick(modelItems, {
			placeHolder: 'Select an AI model'
		});

		if (selected) {
			await ConfigManager.updateSelectedModel(selected.modelId);
			vscode.window.showInformationMessage(`Switched to model: ${selected.label}`);
		}
	});

	const createSessionCommand = vscode.commands.registerCommand('kodekilat.createSession', () => {
		vscode.window.showInformationMessage('KodeKilat: Create New Session command executed');
		// Implementation will be added later
	});

	context.subscriptions.push(
		chatViewProvider,
		inlineCompletionProvider,
		startChatCommand,
		generateFromImageCommand,
		fixCurrentFileCommand,
		switchModelCommand,
		createSessionCommand
	);
}

export function deactivate() {
	console.log('KodeKilat extension is now deactivated!');
}
