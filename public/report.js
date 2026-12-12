import { reportAnswer, reportReasons } from './storage.js';

export function addReportControl(container, { id, workspace, mode }) {
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'secondary report-control';
  trigger.textContent = 'Report this answer';
  trigger.setAttribute('aria-haspopup', 'dialog');
  let reported = false;

  trigger.addEventListener('click', () => {
    const dialog = document.createElement('dialog');
    dialog.className = 'report-dialog';
    const title = document.createElement('h2');
    title.id = `report-title-${crypto.randomUUID()}`;
    title.textContent = 'Report this answer';
    dialog.setAttribute('aria-labelledby', title.id);
    const form = document.createElement('form');
    const reasons = document.createElement('fieldset');
    const legend = document.createElement('legend');
    legend.textContent = 'What was wrong?';
    reasons.append(legend);
    const options = reportReasons.map((reason) => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'report-reason';
      input.value = reason;
      input.required = true;
      const text = document.createElement('span');
      text.textContent = reason;
      label.append(input, text);
      reasons.append(label);
      return input;
    });
    const notice = document.createElement('p');
    notice.className = 'report-notice';
    notice.id = `report-notice-${crypto.randomUUID()}`;
    notice.textContent = 'This report stays in this browser. It is not sent to a teacher or moderator. If you feel unsafe, tell a trusted adult right away.';
    dialog.setAttribute('aria-describedby', notice.id);
    const result = document.createElement('p');
    result.className = 'status';
    result.setAttribute('role', 'status');
    const actions = document.createElement('div');
    actions.className = 'report-actions';
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'secondary';
    close.textContent = 'Cancel';
    const submit = document.createElement('button');
    submit.type = 'submit';
    submit.className = 'primary';
    submit.textContent = 'Save report';
    const showSaved = () => {
      result.textContent = 'Saved here. No answer text was included.';
      reasons.disabled = true;
      submit.hidden = true;
      close.textContent = 'Done';
    };
    if (reported) showSaved();
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      dialog.remove();
      trigger.focus();
    });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (reported) return;
      const reason = options.find((input) => input.checked)?.value;
      if (!reason) { result.textContent = 'Choose a reason first.'; return; }
      try {
        reportAnswer({ id, workspace, mode, reason });
        reported = true;
        trigger.textContent = 'Report saved';
        showSaved();
        close.focus();
      } catch {
        result.textContent = 'This browser could not save the report. Please try again.';
      }
    });
    actions.append(close, submit);
    form.append(reasons, notice, result, actions);
    dialog.append(title, form);
    document.body.append(dialog);
    dialog.showModal();
  });
  container.append(trigger);
}
