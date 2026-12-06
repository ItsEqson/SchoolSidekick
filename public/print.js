import { renderDocument } from './documents.js';

export function printSchoolDocument({ title, text, mode }) {
  if (!text?.trim() || document.querySelector('#print-sheet')) return;
  const sheet = document.createElement('div');
  sheet.id = 'print-sheet';
  renderDocument(sheet, { title, text, mode });
  document.body.append(sheet);
  const cleanup = () => { sheet.remove(); window.removeEventListener('afterprint', cleanup); };
  window.addEventListener('afterprint', cleanup);
  try { window.print(); } catch (error) { cleanup(); throw error; }
}

export function addPrintControls(container, { mode, answer, key }) {
  if (mode !== 'lesson' && (mode !== 'practiceTest' || !key)) return;
  const controls = document.createElement('div');
  controls.className = 'print-actions';
  const addButton = (label, title, text, printMode) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'secondary';
    button.textContent = label;
    button.addEventListener('click', () => printSchoolDocument({ title, text, mode: printMode }));
    controls.append(button);
  };
  if (mode === 'lesson') addButton('Print lesson plan', 'Lesson plan', answer, 'lesson');
  else {
    addButton('Print student test', 'Practice test', answer, 'practiceTest');
    addButton('Print answer key', 'Teacher answer key', key, 'practiceTest');
  }
  container.append(controls);
}
