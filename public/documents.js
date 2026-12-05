const documentModes = new Set(['practice', 'practiceFeedback', 'notes', 'essay', 'feedback', 'lesson', 'test', 'practiceTest']);
export const usesDocument = (mode) => documentModes.has(mode);

const clean = (text) => text.replace(/\*\*(.+?)\*\*/g, '$1').replace(/__(.+?)__/g, '$1');
const knownHeading = /^(quick review|example|practice questions|learning goal|learning goals|materials|activities|lesson plan|warm[- ]up|introduction|guided practice|independent practice|assessment|exit ticket|quick check(?: for understanding)?|key terms|class notes|general background|summary|strengths?|suggested improvements|spelling|grammar|clarity|next steps|activity|test|instructions|questions)(?:\s*[—–:-]\s*(.*))?$/i;

// Interpret only simple document structure. All AI content is rendered as text.
export function parseDocument(text) {
  const sections = [{ title: '', blocks: [] }];
  let paragraph = [];
  const current = () => sections.at(-1);
  const flush = () => {
    if (paragraph.length) current().blocks.push({ type: 'paragraph', text: paragraph.join('\n') });
    paragraph = [];
  };
  for (const raw of text.replace(/\r\n/g, '\n').split('\n')) {
    const line = raw.trim();
    if (!line) { flush(); continue; }
    const plain = clean(line).replace(/^#{1,6}\s+/, '');
    const heading = /^#{1,6}\s+/.test(line) || /^\*\*[^*]+\*\*\s*:?$/.test(line);
    const known = knownHeading.exec(plain.replace(/:$/, ''));
    if (heading || known) {
      flush();
      sections.push({ title: known ? known[1] : plain.replace(/:$/, ''), blocks: [] });
      if (known?.[2]) current().blocks.push({ type: 'paragraph', text: known[2] });
      continue;
    }
    const numbered = /^(\d+)[.)]\s+(.+)$/.exec(plain);
    const bullet = /^[-•*]\s+(.+)$/.exec(plain);
    if (numbered || bullet) {
      flush();
      current().blocks.push({ type: numbered ? 'numbered' : 'bullet',
        number: numbered ? Number(numbered[1]) : undefined, text: numbered ? numbered[2] : bullet[1] });
    } else paragraph.push(plain);
  }
  flush();
  return sections.filter((section) => section.title || section.blocks.length);
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function renderSection(section, index, mode) {
  const panel = element('section', undefined, 'document-section');
  if (section.title) panel.append(element('h4', section.title));
  let list;
  let previousType;
  let previousNumber;
  for (const block of section.blocks) {
    if (block.type === 'paragraph') {
      const paragraph = element('p', block.text);
      if (mode === 'practiceFeedback') {
        if (/^Correct(?:!|\.|\s|\s*[-—:])/i.test(block.text)) paragraph.className = 'practice-correct';
        else if (/^(?:Keep practicing|Not quite|Incorrect|Try again)(?:!|\.|\s|\s*[-—:])/i.test(block.text)) paragraph.className = 'practice-incorrect';
      }
      panel.append(paragraph);
      list = null;
    } else {
      if (!list || previousType !== block.type
        || (block.type === 'numbered' && block.number !== previousNumber + 1)) {
        list = element(block.type === 'numbered' ? 'ol' : 'ul');
        if (block.type === 'numbered') list.setAttribute('start', String(block.number));
        panel.append(list);
      }
      const item = element('li', block.text);
      if (mode === 'practiceFeedback') {
        if (/^Correct(?:!|\.|\s|\s*[-—:])/i.test(block.text)) item.className = 'practice-correct';
        else if (/^(?:Keep practicing|Not quite|Incorrect|Try again)(?:!|\.|\s|\s*[-—:])/i.test(block.text)) item.className = 'practice-incorrect';
      }
      list.append(item);
    }
    previousType = block.type;
    previousNumber = block.number;
  }
  panel.setAttribute('aria-label', section.title || `Section ${index + 1}`);
  return panel;
}

export function renderDocument(container, { title, text, mode }) {
  const sections = parseDocument(text);
  const shell = element('article', undefined, 'study-document');
  shell.setAttribute('aria-label', title);
  const toolbar = element('div', undefined, 'document-toolbar');
  toolbar.append(element('span', 'SchoolSidekick · Document', 'document-label'));
  const paper = element('div', undefined, 'document-paper');
  paper.append(element('h3', title, 'document-title'));
  const pages = sections.map((section, index) => renderSection(section, index, mode));
  paper.append(...pages);
  shell.append(toolbar, paper);
  // Slides reuse the same content, never summarize away details or reveal keys.
  if (['practice', 'notes', 'lesson'].includes(mode) && pages.length > 1) {
    const views = element('div', undefined, 'document-views');
    const doc = element('button', 'Document');
    const slides = element('button', 'Slides');
    const navigation = element('div', undefined, 'slide-navigation');
    const previous = element('button', 'Previous');
    const position = element('span');
    position.setAttribute('aria-live', 'polite');
    const next = element('button', 'Next');
    let slide = 0;
    let slideView = false;
    const update = () => {
      shell.setAttribute('data-view', slideView ? 'slides' : 'document');
      doc.setAttribute('aria-pressed', String(!slideView));
      slides.setAttribute('aria-pressed', String(slideView));
      pages.forEach((page, index) => { page.hidden = slideView && index !== slide; });
      navigation.hidden = !slideView;
      previous.disabled = slide === 0;
      next.disabled = slide === pages.length - 1;
      position.textContent = `Slide ${slide + 1} of ${pages.length}`;
    };
    for (const button of [doc, slides, previous, next]) button.type = 'button';
    doc.addEventListener('click', () => { slideView = false; update(); });
    slides.addEventListener('click', () => { slideView = true; update(); });
    previous.addEventListener('click', () => { slide = Math.max(0, slide - 1); update(); });
    next.addEventListener('click', () => { slide = Math.min(pages.length - 1, slide + 1); update(); });
    views.append(doc, slides);
    toolbar.append(views);
    navigation.append(previous, position, next);
    shell.append(navigation);
    update();
  }
  container.replaceChildren(shell);
  return shell;
}
