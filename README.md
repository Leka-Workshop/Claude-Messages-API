# Claude Chat App

Small TypeScript examples using the Claude API through the [Anthropic SDK](https://github.com/anthropics/anthropic-sdk-typescript).

## Setup

Requires Node.js 23.6 or newer, which runs TypeScript files directly.

```sh
npm install
```

Create a `.env` file in the project root:

```
CLAUDE_KEY=your-api-key
```

## Run

Run all commands from the project root.

### Hello World

Checks that `.env` is loaded. Note that it prints your API key to the console.

```sh
node --env-file=.env src/hello-world/claude.ts
```

### Chat Bot

Sends a single prompt and prints the reply.

```sh
node --env-file=.env src/chat-bot/claude.ts "What is TypeScript?"
```

### Chat Bot with History

Keeps the conversation in `src/chat-bot-with-history/chat.json` between runs.

```sh
node --env-file=.env src/chat-bot-with-history/claude.ts "My name is Mirza."
node --env-file=.env src/chat-bot-with-history/claude.ts "What is my name?"
```

Clear the history:

```sh
node --env-file=.env src/chat-bot-with-history/claude.ts --reset
```

### Weather Tool

Uses tool calling to fetch current weather from [Open-Meteo](https://open-meteo.com/).

```sh
node --env-file=.env src/weather-tool/claude.ts "What's the weather in Sarajevo?"
```
