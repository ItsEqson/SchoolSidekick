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

test('report dialog validates, saves once, closes, and returns focus to its button', () => {
  class Element {
    children = []; listeners = {}; value = '';
    append(...nodes) { this.children.push(...nodes); }
    setAttribute(name, value) { this[name] = value; }
    addEventListener(name, handler) { this.listeners[name] = handler; }
    showModal() { this.open = true; }
    close() { this.open = false; this.listeners.close(); }
    remove() { this.removed = true; }
    focus() { this.focused = true; }
  }
  const previous = { document: globalThis.document, localStorage: globalThis.localStorage };
  const values = new Map();
  const body = new Element();
  globalThis.document = { body, createElement: (tag) => Object.assign(new Element(), { tag }) };
  let fail = false;
  globalThis.localStorage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => {
    if (fail) throw new Error('Storage unavailable');
    values.set(key, value);
  } };
  try {
    const container = new Element();
    addReportControl(container, { id: 'a', workspace: 'student', mode: 'quiz' });
    const trigger = container.children[0];
    assert.equal(trigger.tag, 'button');
    assert.equal(trigger['aria-haspopup'], 'dialog');
    assert.equal(body.children.length, 0);
    trigger.listeners.click();
    const dialog = body.children.at(-1);
    assert.equal(dialog.tag, 'dialog');
    assert.equal(dialog.open, true);
    const [title, form] = dialog.children;
    assert.equal(dialog['aria-labelledby'], title.id);
    const [reasons, notice, result, actions] = form.children;
    const [cancel, submit] = actions.children;
    assert.match(notice.textContent, /not sent to a teacher or moderator/);
    form.listeners.submit({ preventDefault() {} });
    assert.equal(result.textContent, 'Choose a reason first.');
    assert.equal(values.size, 0);
    reasons.children[1].children[0].checked = true;
    fail = true;
    form.listeners.submit({ preventDefault() {} });
    assert.match(result.textContent, /could not save/);
    assert.equal(values.size, 0);
    fail = false;
    form.listeners.submit({ preventDefault() {} });
    assert.equal(reasons.disabled, true);
    assert.equal(submit.hidden, true);
    assert.equal(cancel.textContent, 'Done');
    assert.equal(trigger.textContent, 'Report saved');
    assert.equal(JSON.parse(values.get('schoolsidekick.reports.v1'))[0].mode, 'quiz');
    form.listeners.submit({ preventDefault() {} });
    assert.equal(JSON.parse(values.get('schoolsidekick.reports.v1')).length, 1);
    cancel.listeners.click();
    assert.equal(dialog.removed, true);
    assert.equal(trigger.focused, true);
    trigger.listeners.click();
    const reopened = body.children.at(-1);
    assert.equal(reopened.children[1].children[3].children[1].hidden, true);
    reopened.close();

    const other = new Element();
    addReportControl(other, { id: 'b', workspace: 'teacher', mode: 'lesson' });
    other.children[0].listeners.click();
    const unsaved = body.children.at(-1);
    unsaved.children[1].children[3].children[0].listeners.click();
    assert.equal(unsaved.removed, true);
    assert.equal(other.children[0].focused, true);
    assert.equal(JSON.parse(values.get('schoolsidekick.reports.v1')).length, 1);
  } finally { globalThis.document = previous.document; globalThis.localStorage = previous.localStorage; }
});
