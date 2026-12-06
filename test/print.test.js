import test from 'node:test';
import assert from 'node:assert/strict';
import { addPrintControls } from '../public/print.js';

test('prints student questions and teacher key as separate documents', () => {
  class Element {
    children = []; listeners = {}; hidden = false;
    append(...nodes) { this.children.push(...nodes); }
    replaceChildren(...nodes) { this.children = nodes; }
    setAttribute(name, value) { this[name] = value; }
    addEventListener(name, handler) { this.listeners[name] = handler; }
    remove() { this.removed = true; }
  }
  const oldDocument = globalThis.document;
  const oldWindow = globalThis.window;
  const body = new Element();
  let afterprint;
  let printCount = 0;
  globalThis.document = { body, createElement: () => new Element(), querySelector: () => body.children.find((child) => child.id === 'print-sheet' && !child.removed) };
  globalThis.window = { addEventListener: (_, listener) => { afterprint = listener; }, removeEventListener: () => {}, print: () => { printCount++; } };
  try {
    const student = '1. What is evaporation?';
    const key = '1. Water changes to vapor.\nWhy: Heating causes evaporation.';
    const controls = new Element();
    addPrintControls(controls, { mode: 'practiceTest', answer: student, key });
    const [questions, answers] = controls.children[0].children;
    assert.equal(questions.textContent, 'Print student test');
    questions.listeners.click();
    assert.equal(printCount, 1);
    const printedText = (node) => [node.textContent ?? '', ...node.children.map(printedText)].join(' ');
    assert.match(printedText(body.children.at(-1)), /evaporation/);
    assert.doesNotMatch(printedText(body.children.at(-1)), /Water changes to vapor/);
    afterprint();
    answers.listeners.click();
    assert.equal(printCount, 2);
    assert.match(printedText(body.children.at(-1)), /Water changes to vapor/);
    assert.doesNotMatch(printedText(body.children.at(-1)), /What is evaporation/);
    afterprint();
    const lesson = new Element();
    addPrintControls(lesson, { mode: 'lesson', answer: 'Goal: Explain fractions.' });
    assert.equal(lesson.children[0].children[0].textContent, 'Print lesson plan');
    const studentTool = new Element();
    addPrintControls(studentTool, { mode: 'practice', answer: student });
    assert.equal(studentTool.children.length, 0);
  } finally { globalThis.document = oldDocument; globalThis.window = oldWindow; }
});
