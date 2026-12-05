import { renderDocument } from './documents.js';
import { saveAnswer } from './storage.js';

export function addLessonEditor(container, original, onSaved) {
  const details = document.createElement('details');
  details.className = 'lesson-editor';
  const summary = document.createElement('summary');
  summary.textContent = 'Edit lesson plan';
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
  const preview = document.createElement('div');
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  previewButton.addEventListener('click', () => {
    if (!field.value.trim()) { status.textContent = 'Add some lesson text first.'; return; }
    renderDocument(preview, { title: 'Edited lesson preview', text: field.value.trim(), mode: 'lesson' });
    status.textContent = 'Preview updated. Review it before teaching.';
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
  details.append(summary, label, note, previewButton, saveButton, status, preview);
  container.append(details);
}
