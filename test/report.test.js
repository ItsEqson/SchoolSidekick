import test from 'node:test';
import assert from 'node:assert/strict';
import { reportAnswer } from '../public/storage.js';
import { addReportControl } from '../public/report.js';

test('reports store a reason without answer text or private content', () => {
  const original = globalThis.localStorage;
  const values = new Map();
  globalThis.localStorage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  try {
    reportAnswer({ id: 'reply-1', workspace: 'student', mode: 'hint', reason: 'Unsafe advice' });
    const stored = JSON.parse(values.get('schoolsidekick.reports.v1'));
    assert.equal(stored.length, 1);
    assert.deepEqual(Object.keys(stored[0]).sort(), ['createdAt', 'id', 'mode', 'reason', 'workspace']);
    assert.equal(stored[0].reason, 'Unsafe advice');
    assert.throws(() => reportAnswer({ id: 'x', workspace: 'student', mode: 'hint', reason: 'Secret answer text' }));
    for (let index = 0; index < 55; index++) reportAnswer({ id: `reply-${index}`, workspace: 'teacher', mode: 'lesson', reason: 'Wrong answer' });
    assert.equal(JSON.parse(values.get('schoolsidekick.reports.v1')).length, 50);
  } finally { globalThis.localStorage = original; }
});

test('report control requires a reason and confirms local-only saving', () => {
  class Element {
    children = []; listeners = {}; value = '';
    append(...nodes) { this.children.push(...nodes); }
    setAttribute(name, value) { this[name] = value; }
    addEventListener(name, handler) { this.listeners[name] = handler; }
  }
  const previous = { document: globalThis.document, localStorage: globalThis.localStorage };
  const values = new Map();
  globalThis.document = { createElement: () => new Element() };
  globalThis.localStorage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  try {
    const container = new Element();
    addReportControl(container, { id: 'a', workspace: 'student', mode: 'quiz' });
    const [summary, form] = container.children[0].children;
    const [label, notice, submit, result] = form.children;
    assert.equal(summary.textContent, 'Report this answer');
    assert.match(notice.textContent, /not sent to a teacher or moderator/);
    form.listeners.submit({ preventDefault() {} });
    assert.equal(result.textContent, 'Choose a reason first.');
    assert.equal(values.size, 0);
    label.children[0].value = 'Unkind or bullying';
    form.listeners.submit({ preventDefault() {} });
    assert.equal(submit.disabled, true);
    assert.equal(summary.textContent, 'Reported on this browser');
    assert.equal(JSON.parse(values.get('schoolsidekick.reports.v1'))[0].mode, 'quiz');
  } finally { globalThis.document = previous.document; globalThis.localStorage = previous.localStorage; }
});
