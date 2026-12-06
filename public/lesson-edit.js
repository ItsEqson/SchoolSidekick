import { renderDocument } from './documents.js';
import { saveAnswer } from './storage.js';
import { printSchoolDocument } from './print.js';

export function addLessonEditor(container, documentShell, original, onSaved) {
  const paper = documentShell.children[1];
  paper.className += ' editable-lesson';
  paper.setAttribute('role', 'button');
  paper.setAttribute('tabindex', '0');
  paper.setAttribute('aria-label', 'Edit lesson plan');
  const hint = document.createElement('span');
  hint.className = 'document-edit-hint';
  hint.textContent = 'Click the lesson to edit';
  documentShell.children[0].append(hint);
  const editor = document.createElement('section');
  editor.className = 'lesson-editor';
  editor.hidden = true;
  const label = document.createElement('label');
  label.textContent = 'Review and change the lesson before teaching it';
  const field = document.createElement('textarea');
  field.value = original;
  field.maxLength = 12000;
  field.rows = 14;
  label.append(field);
  const note = document.createElement('p');
  note.textContent = 'Check facts, timing, and materials before use. Edits stay in this browser and are not sent to the AI.';
  const previewButton = document.createElement('button');
  previewButton.type = 'button';
  previewButton.textContent = 'Preview edits';
  const saveButton = document.createElement('button');
  saveButton.type = 'button';
  saveButton.textContent = 'Save edited copy';
  const printButton = document.createElement('button');
  printButton.type = 'button';
  printButton.textContent = 'Print edited lesson';
  const preview = document.createElement('div');
  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.textContent = 'Back to lesson';
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  const open = () => { documentShell.hidden = true; editor.hidden = false; field.focus(); };
  paper.addEventListener('click', open);
  paper.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); }
  });
  cancel.addEventListener('click', () => { editor.hidden = true; documentShell.hidden = false; paper.focus(); });
  previewButton.addEventListener('click', () => {
    if (!field.value.trim()) { status.textContent = 'Add some lesson text first.'; return; }
    renderDocument(preview, { title: 'Edited lesson preview', text: field.value.trim(), mode: 'lesson' });
    status.textContent = 'Preview updated. Review it before teaching.';
  });
  printButton.addEventListener('click', () => {
    const text = field.value.trim();
    if (!text) { status.textContent = 'Add some lesson text first.'; return; }
    printSchoolDocument({ title: 'Edited lesson plan', text, mode: 'lesson' });
  });
  saveButton.addEventListener('click', () => {
    const answer = field.value.trim();
    if (!answer || answer.length > 12000) { status.textContent = 'Enter a lesson of up to 12,000 characters.'; return; }
    try {
      saveAnswer({ id: crypto.randomUUID(), workspace: 'teacher', mode: 'lesson', label: 'Edited lesson plan',
        title: 'Teacher-edited lesson plan', answer });
      status.textContent = 'Edited copy saved in Saved work on this browser. Review it before teaching.';
      onSaved();
    } catch {
      status.textContent = 'This browser could not save the edited lesson.';
    }
  });
  editor.append(label, note, previewButton, saveButton, printButton, cancel, status, preview);
  container.append(editor);
}
