import Anthropic from '@anthropic-ai/sdk';
import { readFile, writeFile, rename, rm } from 'node:fs/promises';
import { join } from 'node:path';

const CHAT_FILE = join(import.meta.dirname, 'chat.json'); // path to the chat history file
const userPrompt = process.argv[2];

if (!userPrompt) {
  console.error('Missing "<prompt>"! Use --reset to clear the conversation if needed.');
  process.exit(1);
}

if (userPrompt === '--reset') {
  await rm(CHAT_FILE, { force: true });
  console.log('Conversation cleared.');
  process.exit(0);
}


type Message = Anthropic.MessageParam;

async function loadChat(): Promise<Message[]> {
  try {
    const data = JSON.parse(await readFile(CHAT_FILE, 'utf-8'));
    if (!Array.isArray(data)) {
      throw new Error(`${CHAT_FILE} is not a message array; run with --reset`);
    }
    return data;
  } catch (err: any) {
    if (err.code === 'ENOENT') return []; // first run, no history yet
    throw err;
  }
}

async function saveChat(messages: Message[]): Promise<void> {
  // write to a temp file first so a crash can't leave chat.json half-written
  const tmp = `${CHAT_FILE}.tmp`;
  await writeFile(tmp, JSON.stringify(messages, null, 2), 'utf-8');
  await rename(tmp, CHAT_FILE);
}

const client = new Anthropic({ apiKey: process.env.CLAUDE_KEY });

const history = await loadChat();
history.push({ role: 'user', content: userPrompt });

const currentDateTime = new Date().toString();
const currentTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

const response = await client.messages.create({
  model: 'claude-sonnet-5-5',
  max_tokens: 1000,
    system: `Current date and time: ${currentDateTime}. Timezone: ${currentTimeZone}.`,
  messages: history
});

// keep only the text blocks (thinking blocks aren't needed in stored history)
const reply = response.content
  .filter((b) => b.type === 'text')
  .map((b) => b.text)
  .join('\n');

history.push({ role: 'assistant', content: reply });
await saveChat(history); // saved only after a successful response

console.log(reply);
