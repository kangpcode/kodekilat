import * as vscode from 'vscode';
import { ChatMessage, ChatSession } from '../types';

export class KodeKilatChatViewProvider implements vscode.WebviewViewProvider {
	public static readonly viewType = 'kodekilat-chat-view';

	private _view?: vscode.WebviewView;
	private _sessions: ChatSession[] = [];
	private _currentSessionId: string | null = null;

	constructor(
		private readonly _extensionUri: vscode.Uri,
	) { }

	public resolveWebviewView(
		webviewView: vscode.WebviewView,
		_context: vscode.WebviewViewResolveContext,
		_token: vscode.CancellationToken,
	) {
		this._view = webviewView;

		webviewView.webview.options = {
			// Allow scripts in the webview
			enableScripts: true,

			localResourceRoots: [
				this._extensionUri
			]
		};

		webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);

		webviewView.webview.onDidReceiveMessage(data => {
			switch (data.type) {
				case 'sendMessage':
					this._handleSendMessage(data.payload);
					break;
				case 'createSession':
					this._handleCreateSession(data.payload);
					break;
				case 'switchSession':
					this._handleSwitchSession(data.payload);
					break;
				case 'deleteSession':
					this._handleDeleteSession(data.payload);
					break;
			}
		});

		// Initialize with default session if none exists
		if (this._sessions.length === 0) {
			const initialSession: ChatSession = {
				id: '1',
				title: 'Initial Session',
				createdAt: new Date().toISOString(),
				messages: [
					{
						id: '1',
						role: 'assistant',
						content: 'Hello! I\'m KodeKilat, your AI coding assistant. How can I help you today?',
						timestamp: new Date().toISOString()
					}
				]
			};
			this._sessions = [initialSession];
			this._currentSessionId = initialSession.id;
		}
	}

	private _getHtmlForWebview(webview: vscode.Webview) {
		// Get the local path to main script run in the webview, then convert it to a uri we can use in the webview.
		const scriptUri = webview.asWebviewUri(vscode.Uri.joinPath(this._extensionUri, 'webview-ui', 'main.js'));

		// Do the same for the stylesheet.
		const styleMainUri = webview.asWebviewUri(vscode.Uri.joinPath(this._extensionUri, 'webview-ui', 'main.css'));

		// Use a nonce to only allow a specific script to be run.
		const nonce = getNonce();

		return `<!DOCTYPE html>
			<html lang="en">
			<head>
				<meta charset="UTF-8">
				<!--
					Use a content security policy to only allow loading styles from our extension directory,
					and only allow scripts that have a specific nonce.
					(See the 'webview-sample' extension sample for img-src content security policy examples)
				-->
				<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource}; script-src 'nonce-${nonce}';">
				<meta name="viewport" content="width=device-width, initial-scale=1.0">
				<link href="${styleMainUri}" rel="stylesheet">
				<title>KodeKilat Chat</title>
			</head>
			<body>
				<div id="root"></div>
				<script nonce="${nonce}" src="${scriptUri}"></script>
			</body>
			</html>`;
	}

	private _handleSendMessage(payload: any) {
		try {
			const { sessionId, message } = payload;
			const session = this._sessions.find(s => s.id === sessionId);
			
			if (session) {
				// Add user message to session
				const userMessage: ChatMessage = {
					id: Date.now().toString(),
					role: 'user',
					content: message.content,
					timestamp: new Date().toISOString()
				};
				
				// Update session messages
				const updatedSession = {
					...session,
					messages: [...session.messages, userMessage]
				};
				
				// Update sessions array
				this._sessions = this._sessions.map(s => s.id === sessionId ? updatedSession : s);
				
				// Send updated messages to webview
				this._postMessage({
					type: 'updateMessages',
					payload: updatedSession.messages
				});
				
				// Simulate AI response (to be replaced with actual AI logic)
				setTimeout(() => {
					const aiMessage: ChatMessage = {
						id: (Date.now() + 1).toString(),
						role: 'assistant',
						content: `I received your message: "${message.content}". This is a simulated response.`,
						timestamp: new Date().toISOString()
					};
					
					// Update session with AI message
					const finalSession = {
						...updatedSession,
						messages: [...updatedSession.messages, aiMessage]
					};
					
					// Update sessions array
					this._sessions = this._sessions.map(s => s.id === sessionId ? finalSession : s);
					
					// Send AI message to webview
					this._postMessage({
						type: 'receiveMessage',
						payload: aiMessage
					});
				}, 1000);
			}
		} catch (error) {
			console.error('Error handling send message:', error);
		}
	}

	private _handleCreateSession(payload: any) {
		try {
			const newSession: ChatSession = {
				id: Date.now().toString(),
				title: payload.title || `Session ${this._sessions.length + 1}`,
				createdAt: new Date().toISOString(),
				messages: [
					{
						id: '1',
						role: 'assistant',
						content: 'Hello! I\'m KodeKilat, your AI coding assistant. How can I help you today?',
						timestamp: new Date().toISOString()
					}
				]
			};
			
			this._sessions = [...this._sessions, newSession];
			this._currentSessionId = newSession.id;
			
			// Send updated sessions to webview
			this._postMessage({
				type: 'updateSessions',
				payload: this._sessions
			});
			
			// Switch to new session
			this._postMessage({
				type: 'switchSession',
				payload: newSession.id
			});
		} catch (error) {
			console.error('Error handling create session:', error);
		}
	}

	private _handleSwitchSession(payload: any) {
		try {
			const sessionId = payload;
			const session = this._sessions.find(s => s.id === sessionId);
			
			if (session) {
				this._currentSessionId = sessionId;
				
				// Send updated messages to webview
				this._postMessage({
					type: 'updateMessages',
					payload: session.messages
				});
				
				// Send session switch confirmation
				this._postMessage({
					type: 'switchSession',
					payload: sessionId
				});
			}
		} catch (error) {
			console.error('Error handling switch session:', error);
		}
	}

	private _handleDeleteSession(payload: any) {
		try {
			const sessionId = payload;
			
			if (this._sessions.length <= 1) {
				console.warn('Cannot delete the last session');
				return;
			}
			
			this._sessions = this._sessions.filter(s => s.id !== sessionId);
			
			// If we deleted the current session, switch to the first one
			if (this._currentSessionId === sessionId) {
				this._currentSessionId = this._sessions[0].id;
				
				// Send updated messages to webview
				this._postMessage({
					type: 'updateMessages',
					payload: this._sessions[0].messages
				});
			}
			
			// Send updated sessions to webview
			this._postMessage({
				type: 'updateSessions',
				payload: this._sessions
			});
			
			// Send session switch confirmation
			this._postMessage({
				type: 'switchSession',
				payload: this._currentSessionId
			});
		} catch (error) {
			console.error('Error handling delete session:', error);
		}
	}

	private _postMessage(message: any) {
		if (this._view) {
			this._view.webview.postMessage(message);
		}
	}

	private _disposables: vscode.Disposable[] = [];

	dispose() {
		this._disposables.forEach((d: vscode.Disposable) => d.dispose());
	}
}

function getNonce() {
	let text = '';
	const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
	for (let i = 0; i < 32; i++) {
		text += possible.charAt(Math.floor(Math.random() * possible.length));
	}
	return text;
}
