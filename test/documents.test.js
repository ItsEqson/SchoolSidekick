import test from 'node:test';
import assert from 'node:assert/strict';
import { parseDocument, renderDocument, usesDocument } from '../public/documents.js';

test('organizes plain and Markdown headings, lists, and original question numbers', () => {
  const sections = parseDocument('Quick review\nA fraction is part of a whole.\n\n**Example**\n- One half\n\nPractice questions\n3. Compare 1/2 and 1/3.\n4. Explain your thinking.');
  assert.deepEqual(sections.map((section) => section.title), ['Quick review', 'Example', 'Practice questions']);
  assert.equal(sections[1].blocks[0].type, 'bullet');
  assert.equal(sections[2].blocks[0].number, 3);
  assert.equal(sections[2].blocks[1].text, 'Explain your thinking.');
  assert.equal(parseDocument('Learning goal: Explain fractions.')[0].blocks[0].text, 'Explain fractions.');
  assert.equal(parseDocument('An older saved response.')[0].blocks[0].text, 'An older saved response.');
});

test('slides retain all sections, obey navigation limits, and return to the whole document', () => {
  class Element {
    children = []; listeners = {}; hidden = false;
    constructor(tag) { this.tag = tag; }
    append(...nodes) { this.children.push(...nodes); }
    replaceChildren(...nodes) { this.children = nodes; }
    setAttribute(name, value) { this[name] = value; }
    addEventListener(name, handler) { this.listeners[name] = handler; }
    set innerHTML(_) { throw new Error('Never render AI text as HTML'); }
  }
  const original = globalThis.document;
  globalThis.document = { createElement: (tag) => new Element(tag) };
  try {
    const root = new Element('div');
    const text = '## Review\n<img src=x onerror=alert(1)>\n\n## Practice\n1. Explain the idea.';
    renderDocument(root, { title: 'Study guide', text, mode: 'practice' });
    const [toolbar, paper, navigation] = root.children[0].children;
    const [doc, slides] = toolbar.children[1].children;
    const [previous, position, next] = navigation.children;
    assert.equal(paper.children[1].children[1].textContent, '<img src=x onerror=alert(1)>');
    assert.equal(navigation.hidden, true);
    slides.listeners.click();
    assert.equal(paper.children[1].hidden, false);
    assert.equal(paper.children[2].hidden, true);
    assert.equal(previous.disabled, true);
    next.listeners.click();
    assert.equal(position.textContent, 'Slide 2 of 2');
    assert.equal(next.disabled, true);
    assert.equal(paper.children[2].hidden, false);
    previous.listeners.click();
    assert.equal(position.textContent, 'Slide 1 of 2');
    doc.listeners.click();
    assert.ok(paper.children.every((child) => !child.hidden));
    assert.equal(navigation.hidden, true);
    for (const mode of ['practiceTest', 'test', 'essay']) {
      renderDocument(root, { title: 'Draft', text, mode });
      assert.equal(root.children[0].children.length, 2, 'Tests and essay feedback remain documents');
    }
    assert.equal(usesDocument('hint'), false);
    assert.equal(usesDocument('chat'), false);
    assert.equal(usesDocument('quiz'), false);
    renderDocument(root, { title: 'Practice feedback', text: '1. Correct! Equivalent fractions match.\n2. Keep practicing. Try a common denominator.', mode: 'practiceFeedback' });
    const feedbackList = root.children[0].children[1].children[1].children[0];
    assert.equal(feedbackList.children[0].className, 'practice-correct');
    assert.equal(feedbackList.children[1].className, 'practice-incorrect');
    renderDocument(root, { title: 'One answer', text: 'Keep practicing. Compare the denominators.', mode: 'practiceFeedback' });
    assert.equal(root.children[0].children[1].children[1].children[0].className, 'practice-incorrect');
  } finally { globalThis.document = original; }
});
