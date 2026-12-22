import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: process.env.CLAUDE_KEY });

const model = 'claude-sonnet-5-5';
const system = `Current date and time: ${new Date().toString()}.`;

const userPrompt = process.argv[2];

if (!userPrompt) {
  console.error('Usage: node --env-file=.env claude.ts "<your question>"');
  process.exit(1);
}

const tools: Anthropic.Tool[] = [{
  name: 'get_weather',
  description: 'Get current weather for a city.',
  input_schema: {
    type: 'object',
    properties: { city: { type: 'string', description: 'City name, e.g. Sarajevo' } },
    required: ['city'],
  },
}];

async function getWeather(city: string) {
  const geo = await (await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`
  )).json();
  const place = geo.results?.[0];

  if (!place) return { error: `City not found: ${city}` };

  const w = await (await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}` +
    `&current=temperature_2m,wind_speed_10m,weather_code`
  )).json();
  return { city: place.name, country: place.country, ...w.current };
}

// in-memory only: lives for this run, needed for the tool loop
const messages: Anthropic.MessageParam[] = [{ role: 'user', content: userPrompt }];

let response = await client.messages.create({ model, max_tokens: 1000, system, tools, messages });

while (response.stop_reason === 'tool_use') {
  messages.push({ role: 'assistant', content: response.content });   // the model's tool_use turn

  const results: Anthropic.ToolResultBlockParam[] = [];
  for (const block of response.content) {
    if (block.type === 'tool_use') {
      const out = await getWeather((block.input as { city: string }).city);
      results.push({ type: 'tool_result', tool_use_id: block.id, content: JSON.stringify(out) });
    }
  }
  messages.push({ role: 'user', content: results });   // your tool_result turn

  response = await client.messages.create({ model, max_tokens: 1000, system, tools, messages });
}

console.log(response.content.find((b) => b.type === 'text')?.text);
