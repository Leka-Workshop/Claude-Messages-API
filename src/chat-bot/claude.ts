import Anthropic from '@anthropic-ai/sdk';

const userPrompt = process.argv[2];

if (!userPrompt) {
  console.error('Missing "<prompt>"!');
  process.exit(1);
}

const client = new Anthropic({
  apiKey: process.env.CLAUDE_KEY
})

const response = await client.messages.create({
  model: 'claude-sonnet-5-5',
  max_tokens: 1000,
  messages: [{
    role: 'user',
    content: userPrompt
  }]
});

const reply = response.content
  .filter((b) => b.type === 'text')
  .map((b) => b.text)
  .join('\n');

console.log(reply);

  