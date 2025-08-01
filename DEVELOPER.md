# Developer Guide - KodeKilat

## Project Structure

```
kodekilat/
├── src/
│   ├── chat/              # Chat view provider
│   ├── inline/            # Inline suggestion provider
│   ├── providers/         # AI provider implementations
│   ├── utils/             # Utility functions
│   ├── extension.ts       # Extension entry point
│   └── types.ts           # TypeScript interfaces
├── webview-ui/           # React-based webview UI
│   ├── src/
│   │   └── App.tsx        # Main React component
│   ├── main.css           # Tailwind CSS styles
│   └── index.html         # Webview HTML template
├── media/                # Extension media files
├── out/                  # Compiled output
├── package.json          # Extension package manifest
└── tsconfig.json         # TypeScript configuration
```

## Architecture Overview

KodeKilat consists of two main components:

1. **VS Code Extension Backend** (`src/`): Written in TypeScript, this handles:
   - Extension lifecycle management
   - AI provider integration
   - VS Code API interactions
   - Configuration management

2. **Webview UI** (`webview-ui/`): A React application that provides:
   - Chat interface
   - Session management
   - Message display and interaction

## Development Setup

### Prerequisites

- Node.js 16.x or higher
- npm 8.x or higher
- Visual Studio Code
- For offline AI support: Ollama

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd kodekilat
   ```

2. Install backend dependencies:
   ```bash
   npm install
   ```

3. Install webview UI dependencies:
   ```bash
   cd webview-ui
   npm install
   cd ..
   ```

### Building

- **Compile TypeScript**: `npm run compile`
- **Build webview UI**: `npm run build` (in webview-ui directory)
- **Watch mode**: `npm run watch` (in webview-ui directory)
- **Package extension**: `npm run package`

### Development Workflow

1. Open the project in VS Code
2. Press `F5` to launch the extension in a new Extension Development Host window
3. Make changes to the code
4. Press `Ctrl+R` in the development host window to reload the extension

## Code Structure

### Extension Entry Point

`src/extension.ts` is the main entry point that:
- Registers the chat view provider
- Registers inline completion provider
- Registers extension commands
- Initializes configuration and providers

### AI Providers

Located in `src/providers/`, these handle communication with different AI services:
- `OllamaProvider`: For local Ollama models
- `HuggingFaceProvider`: For HuggingFace Inference API
- `CustomProvider`: For custom API endpoints
- `ProviderManager`: Manages all providers and model selection

### Chat View Provider

`src/chat/chatViewProvider.ts` handles the webview panel:
- Creates and manages the webview
- Handles message passing between extension and webview
- Manages chat sessions and messages

### Inline Suggestion Provider

`src/inline/suggestionProvider.ts` provides inline code completions:
- Generates suggestions as the user types
- Handles suggestion acceptance

### Webview UI

The React application in `webview-ui/src/App.tsx` provides:
- Chat interface with message display
- Session management
- User input handling
- Communication with the extension backend

## Configuration

The extension uses VS Code's configuration system. Configuration options are defined in `package.json` under `contributes.configuration`.

## Testing

Currently, the extension has manual testing procedures. Future improvements should include:
- Unit tests for provider implementations
- Integration tests for extension commands
- UI tests for webview interactions

## Publishing

1. Update version in `package.json`
2. Update `CHANGELOG.md`
3. Run `npm run package` to create VSIX file
4. Publish to VS Code Marketplace

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Ensure all tests pass
5. Submit a pull request

## Troubleshooting

### Common Issues

1. **Extension fails to load**:
   - Check that all dependencies are installed
   - Verify TypeScript compilation with `npm run compile`

2. **AI providers not working**:
   - Verify API keys and endpoints in settings
   - Check that Ollama is running (for local models)
   - Check network connectivity (for cloud providers)

3. **Webview not displaying correctly**:
   - Rebuild webview UI with `npm run build` in webview-ui directory
   - Check browser console for errors

### Debugging

- Use VS Code's debugger to set breakpoints in the extension code
- Check the extension host output window for error messages
- Use the webview developer tools to debug the UI

## Future Improvements

- Add unit and integration tests
- Implement more AI providers
- Add support for image-based code generation
- Improve session management features
- Add more configuration options
- Implement better error handling and user feedback
