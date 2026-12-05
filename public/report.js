import { reportAnswer, reportReasons } from './storage.js';

export function addReportControl(container, { id, workspace, mode }) {
  const details = document.createElement('details');
  details.className = 'report-control';
  const summary = document.createElement('summary');
  summary.textContent = 'Report this answer';
  const form = document.createElement('form');
  const label = document.createElement('label');
  label.textContent = 'What was wrong?';
  const select = document.createElement('select');
  select.required = true;
  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = 'Choose a reason';
  select.append(placeholder);
  for (const reason of reportReasons) {
    const option = document.createElement('option');
    option.value = reason;
    option.textContent = reason;
    select.append(option);
  }
  label.append(select);
  const notice = document.createElement('p');
  notice.textContent = 'This report stays in this browser. It is not sent to a teacher or moderator. If you feel unsafe, tell a trusted adult right away.';
  const submit = document.createElement('button');
  submit.type = 'submit';
  submit.textContent = 'Save report';
  const result = document.createElement('p');
  result.setAttribute('role', 'status');
  form.append(label, notice, submit, result);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!select.value) { result.textContent = 'Choose a reason first.'; return; }
    try {
      reportAnswer({ id, workspace, mode, reason: select.value });
      summary.textContent = 'Reported on this browser';
      result.textContent = 'Saved here. No answer text was included.';
      submit.disabled = true;
      select.disabled = true;
    } catch {
      result.textContent = 'This browser could not save the report. Please try again.';
    }
  });
  details.append(summary, form);
  container.append(details);
}
