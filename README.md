# KodeKilat ⚡ AI Coding Assistant

KodeKilat is an AI-powered coding assistant for Visual Studio Code with offline capabilities. It provides intelligent code suggestions, chat interface, and supports multiple AI providers including Ollama for local models.

## Features

- **Offline AI Support**: Works with local Ollama models for privacy and no internet required
- **Multi-Provider Support**: Supports Ollama, HuggingFace, and custom API endpoints
- **Inline Suggestions**: Get AI-powered code completions as you type
- **Chat Interface**: Interactive chat panel for coding assistance
- **Model Switching**: Easily switch between different AI models
- **Session Management**: Create and manage multiple chat sessions

## Requirements

- Visual Studio Code 1.74.0 or higher
- For offline support: Ollama installed and running locally

## Installation

1. Install the extension from the VS Code Marketplace
2. For offline support, install [Ollama](https://ollama.ai/) and pull a model:
   ```
   ollama pull codellama:7b
   ```

## Configuration

The extension can be configured through VS Code settings:

- `kodekilat.selectedModel`: The selected AI model for code completion and chat
- `kodekilat.ollamaEndpoint`: The Ollama API endpoint (default: http://localhost:11434)
- `kodekilat.huggingfaceToken`: HuggingFace API token for HuggingFace provider
- `kodekilat.customEndpoint`: Custom API endpoint for Custom provider
- `kodekilat.customApiKey`: API key for Custom provider

## Usage

- **Start Chat**: Use the command palette (`Ctrl+Shift+P`) and run `KodeKilat: Start Chat`
- **Inline Suggestions**: Start typing in any file to get AI-powered code completions
- **Switch Model**: Use the command palette (`Ctrl+Shift+P`) and run `KodeKilat: Switch Model`
- **Create Session**: Use the command palette (`Ctrl+Shift+P`) and run `KodeKilat: Create New Session`

## Development

1. Clone the repository
2. Run `npm install` in the root directory
3. Run `npm install` in the `webview-ui` directory
4. Open the project in VS Code
5. Press `F5` to launch the extension in a new Extension Development Host window

## Documentation

- [LICENSE.md](LICENSE.md) - License information
- [DEVELOPER.md](DEVELOPER.md) - Developer guide and project documentation
- [CHANGELOG.md](CHANGELOG.md) - Version history and changes

## Contributing

We welcome contributions to KodeKilat! Please see [DEVELOPER.md](DEVELOPER.md) for information on how to set up the development environment and contribute to the project.

## License

This project is licensed under the MIT License - see the [LICENSE.md](LICENSE.md) file for details.

## Release Notes

### 0.0.1

Initial release of KodeKilat with:
- Offline AI support via Ollama
- Inline code suggestions
- Chat interface with session management
- Multi-provider support (Ollama, HuggingFace, Custom)
