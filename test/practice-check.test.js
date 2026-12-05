import test from 'node:test';
import assert from 'node:assert/strict';
import { askOpenAI } from '../openai.js';

test('Studying checks only attempted original questions and keeps the prior guide in context', async () => {
  const original = globalThis.fetch;
  let sent;
  globalThis.fetch = async (_, options) => {
    sent = JSON.parse(options.body);
    return Response.json({ output: [{ content: [{ text: 'IN_SCOPE\n1. Keep practicing. 2/3 is greater than 1/2 because sixths make 4/6 and 3/6.' }] }] });
  };
  const history = [
    { role: 'user', content: 'Practice comparing fractions.' },
    { role: 'assistant', content: 'Practice questions\n1. Which is greater, 2/3 or 1/2?\n2. Compare 3/4 and 1/4.' },
  ];
  try {
    const answer = await askOpenAI('practice', 'My answers:\n1. 1/2', history, 'test-key');
    assert.match(answer, /Keep practicing/);
    assert.deepEqual(sent.input, [...history, { role: 'user', content: 'My answers:\n1. 1/2' }]);
    assert.match(sent.instructions, /check only the numbered questions they attempted/i);
    assert.match(sent.instructions, /Do not grade unanswered questions or reveal a complete answer key/i);
    assert.match(sent.instructions, /Never check, solve, or reveal answers to a real exam/i);
  } finally { globalThis.fetch = original; }
});
