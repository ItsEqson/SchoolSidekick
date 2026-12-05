import test from 'node:test';
import assert from 'node:assert/strict';
import { addLessonEditor } from '../public/lesson-edit.js';
import { loadSaved } from '../public/storage.js';

test('teacher edits and saves a separate lesson copy without sending text to AI', () => {
  class Element {
    children = []; listeners = {}; value = '';
    append(...nodes) { this.children.push(...nodes); }
    replaceChildren(...nodes) { this.children = nodes; }
    setAttribute(name, value) { this[name] = value; }
    addEventListener(name, handler) { this.listeners[name] = handler; }
  }
  const previous = { document: globalThis.document, localStorage: globalThis.localStorage, fetch: globalThis.fetch };
  const values = new Map();
  let networkCalls = 0;
  globalThis.document = { createElement: () => new Element() };
  globalThis.localStorage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  globalThis.fetch = () => { networkCalls++; throw new Error('Editor must stay local'); };
  try {
    const container = new Element();
    let refreshed = 0;
    addLessonEditor(container, 'Original 45-minute lesson.', () => { refreshed++; });
    const [summary, label, , previewButton, saveButton, status, preview] = container.children[0].children;
    assert.equal(summary.textContent, 'Edit lesson plan');
    assert.equal(label.children[0].value, 'Original 45-minute lesson.');
    label.children[0].value = 'Goal: Understand fractions.\n\nActivity: Discuss halves for 10 minutes.';
    previewButton.listeners.click();
    assert.equal(preview.children[0].children[1].children[0].textContent, 'Edited lesson preview');
    saveButton.listeners.click();
    assert.equal(loadSaved('teacher')[0].answer, label.children[0].value);
    assert.equal(loadSaved('teacher')[0].label, 'Edited lesson plan');
    assert.equal(refreshed, 1);
    assert.equal(networkCalls, 0);
    assert.match(status.textContent, /saved/);
    const savedCount = JSON.parse(values.get('schoolsidekick.saved.v1')).length;
    label.children[0].value = '   ';
    saveButton.listeners.click();
    assert.equal(JSON.parse(values.get('schoolsidekick.saved.v1')).length, savedCount);
  } finally {
    globalThis.document = previous.document;
    globalThis.localStorage = previous.localStorage;
    globalThis.fetch = previous.fetch;
  }
});
