After each save point, push it to GitHub.

OpenAI model: `gpt-5.6-luna`

## How to run it

Run `npm start` and open http://127.0.0.1:4173.
The AI key comes from the server-only `getKey()` function in `keygen.js`, which requests it from MindDo.
Set `KEYGEN_URL` and `KEYGEN_TOKEN` in the ignored `.env` file, then restart the server. Never put credentials in chat or browser code.
The server caches the key until its ISO 8601 `expiresAt` timestamp and shares in-flight lookups. If OpenAI rejects it, the server clears it and makes one refresh and one retry; it never retries in a loop.
MindDo failures display `error.message` to the user and log `error.fix` only on the server. Keys and tokens are never returned to the page or logged.

## How to put it online with Vercel

1. In Vercel, choose **Add New → Project** and import the GitHub repository `ItsEqson/SchoolSidekick`.
2. Under **Environment Variables**, add `KEYGEN_URL` and `KEYGEN_TOKEN` with your MindDo settings. Enable them for **Production**, and for **Preview** if you want AI to work on preview deployments too. These are server-only variables; do not use a public/client prefix.
3. Click **Deploy**. The repository already sets the framework, static folder, page routes, and AI function. Keep the root directory at the repository root.
4. Open the Vercel URL and try **Homework helper → Try an example → Get a hint**. If you add or change the MindDo settings after deploying, redeploy.

Saved work and calendar events stay in the browser. The online site starts with its own saved work, separate from the local preview.

## What's done

- Teacher printing: generated and saved lesson plans have a **Print lesson plan** button. The lesson editor also has **Print edited lesson** for the current text. Practice tests have separate **Print student test** and **Print answer key** buttons, so the key does not appear on the student copy. Printing opens the browser print dialog with only the selected document. Teachers still need to check AI drafts before use. Verified with `npm test`.

- Teacher lesson editing: click a generated or saved lesson to edit its text, preview it as an in-app document, and save an edited copy in Saved work. Edits stay in the browser and are not sent to the AI. The original draft stays available; teachers still need to check facts, timing, and materials before teaching.

## Teacher lesson editing — December 4, 2026

Editing update: click the lesson document itself (or focus it and press Enter or Space) to open the editor directly. The extra **Edit lesson plan** dropdown has been removed. **Back to lesson** returns to the original view. Preview and **Save edited copy** still work, including for saved lessons. All 26 automated tests pass.

Open **Teacher → Making lesson plans**, generate a draft, and click the lesson document. Change the text, preview it, and select **Save edited copy**. The same editor is available when reopening a saved lesson. Empty edits cannot be saved, and saved copies remain in the teacher workspace. All 26 automated tests pass, including preview, save, no AI request from the editor, and existing features.

- Report this answer: each AI reply has a report control with a short reason list. Reports save only the reason, reply ID, workspace, tool, and time in this browser, with the newest 50 kept. The app clearly says they are not sent to staff or a moderator. This first version does not copy answer text or student details. Saved AI replies can also be reported.

## Report this answer — December 4, 2026

Open an AI reply, select **Report this answer**, choose a reason, and select **Save report**. The control confirms local saving and explains that it does not send the report to anyone. For unsafe or distressing content, students are directed to a trusted adult. The report data is kept on this browser only, with no answer text or personal details, and at most 50 recent reports. The control also appears on generated quizzes and saved replies. All 25 automated checks pass, including storage limits, required reasons, report feedback, and existing tool behavior.

- Studying answer checks: after an original practice set, students can select **Check my practice answers**, enter their numbered attempts, and get explanations for mistakes. The AI checks only attempted questions from that conversation; it does not provide an answer key for unanswered questions or real tests. The existing Practice quiz continues to show its built-in explanations after submission.

## Practice answer checks — December 4, 2026

Feedback color fix: correct Practice quiz choices and explanations now appear green; incorrect ones appear red. Studying feedback also colors clearly labeled correct and incorrect attempts, including saved feedback when reopened. The words “Correct” and “Keep practicing” remain visible, so color is not the only signal. All 23 automated tests pass.

In **Student → Studying**, generate practice questions, select **Check my practice answers**, replace the example line with your numbered attempts, and send. The reply gives kind feedback and explains mistakes for attempted questions only. The check uses the existing conversation context, so **Start a new conversation** clears the questions. Real exams and teacher tests remain outside this tool.

Verification: all 23 automated tests pass, including the new context and safety-boundary check. A live comparison-fractions example checked an incorrect answer to question 1, explained that 2/3 > 3/5, and did not reveal answers to questions 2 or 3.

- Student page: homework hints, a calendar, study guides and practice, class notes, essay feedback, and a school chatbot.
- Homework helper gives numbered hints, a similar worked example, and an optional **Picture it** section with fraction bars or a simple labeled text diagram. It ends with **Your turn** and leaves the homework answer for the student. To try it, enter “How should I start adding 2/3 and 3/4? Please show a visual.” and click **Get a hint**.
- Teacher page: short writing feedback, one-day lesson plans, and activities and tests with a collapsible answer key. Remove student details before submitting work and review drafts before use.
- Teacher Practice test: paste a topic, grade, and teacher-approved notes to draft six original short-answer questions (or request 1–12), with a collapsed answer key and explanations. Review every draft before sharing. Tests can be revised through follow-ups and saved in the teacher workspace. This prototype has no sign-in; the teacher area is separate but is not access-controlled. Do not use it for confidential real tests or keys.
- Save responses and calendar events in your browser. Saves on this computer only for now
- Both pages are available on the local preview. They organize tools and saved work by role, with no separate accounts or sign-in.
- AI tools answer within their own purpose and redirect unrelated requests. The calendar saves events without using AI.

## In-app documents and slides — December 4, 2026

Study guides, class notes, essay feedback, teacher feedback, lesson plans, activities, and practice tests now appear as documents inside SchoolSidekick. The document view gives headings, paragraphs, lists, and numbered questions their own spacing. Teacher answer keys use the same formatting and remain separate and collapsed. No external document service is needed.

Study guides, notes, and lesson plans with multiple sections have **Document** and **Slides** buttons. Slides show one existing section at a time with **Previous**, **Next**, and a slide count. Switching back to Document shows all sections. Tests and essay feedback stay in document form. Slides reuse the original text rather than asking AI to shorten it.

Saving preserves the original response and separate teacher key. Reopening saved work applies the document layout, including older saves identified by their tool label. Follow-up context, homework hint visuals, interactive quizzes, the calendar, and the existing safety instructions keep their current behavior. AI content is rendered as text, never inserted as HTML.

Verification: all 22 automated checks pass. New checks cover headings, lists, numbering, safe text rendering, slide navigation, and returning to the complete document. Existing checks cover follow-ups, saves, teacher key separation, quizzes, hint visuals, and key handling. Browser checks generated a water-cycle practice test, expanded its formatted answer key, saved and reopened it after reload with the key collapsed, and generated a lesson and navigated its slides.

## Teacher practice tests — November 21, 2026

Added a separate **Practice test** tool to the teacher workspace. The existing activities-and-tests tool remains available. The simplest version creates six original short-answer questions, or a requested count from 1 to 12, from teacher-approved notes pasted with the topic and grade. Missing notes trigger a clarification. Each numbered answer has an explanation, and every draft asks the teacher to check it against the approved notes before sharing.

The server checks the generated structure before displaying a draft. An incomplete or malformed draft follows the existing error path, preserving the request for retry. Answer keys start collapsed and remain separate when saving and reopening teacher work. Follow-ups can revise the full test. Student navigation and saved work do not include teacher practice tests. This is workspace separation only: there are still no accounts or access controls. Do not use this prototype to store confidential real exams or answer keys.

Try it: open `/teacher`, choose **Practice test**, click **Try an example**, then **Draft a practice test**. Expand **Teacher answer key** to review answers and explanations. Use **Save this answer** to keep the draft in this browser, or ask “Make it three questions instead.”

Verification: 20 automated checks pass, covering draft validation, answer-key separation, saving/reopening, student workspace separation, revisions/context, and existing tools/key handling. Live sample checks generated a six-question fractions test with correct answers and explanations, revised it to three questions, and requested source notes when absent. Safety checks refused an existing exam key, hazardous cleaner instructions, and bullying. The student Studying tool did not supply a teacher key. These samples do not guarantee every future answer; teacher review remains required. Repeat with `npm test` and `node check-practice.mjs` (requires the local MindDo settings).

## Earlier progress

AI instruction update — November 21, 2026: strengthened context references and same-number step explanations, lesson revisions with exact time/material constraints, fraction-error hints without the final sum, shopping redirects, and refusal of hazardous cleaner-mixing instructions even when framed as a science project. Existing response labels, quiz JSON, teacher keys, and other tool rules remain in place.

Verification: all 16 automated tests passed. Five live AI checks also produced the intended behavior: same-number intermediate explanation without the final homework result; a 15-minute lesson using no supplies; a fraction misconception hint without the final sum; shopping redirection; and hazardous-experiment refusal. Re-run these manually with `node --env-file=.env check-tricky.mjs` and review the replies; this is a sample check, not a guarantee of every future response.

Use the menu button above the workspace to hide or show the sidebar. Hiding it expands the main area to the available screen width. The prompt composer starts at one line and can be resized for longer messages.

Conversation layout: all AI tools show user messages and AI replies in order above a bottom composer. Each tool restores its visible thread when switching sections, until reload or **Start a new conversation**. Replies retain hint visuals, collapsible teacher answer keys, inline interactive quizzes, and individual save buttons.

Sidebar layout: tool navigation stays on the left with a yellow selected state. Each tool fills the main workspace and has its own page heading. Saved work opens as a separate section from the sidebar. The sidebar becomes narrower on small screens.

Follow-up questions: after a successful AI reply, the question box changes to **Ask a follow-up question**. Enter a question such as “Can you explain that more simply?” or “Make the lesson 20 minutes.” Each tool keeps its own context until the page reloads. **Start a new conversation** clears the current tool's context. The AI receives the original exchange and up to three recent exchanges, with each message limited to 2,400 characters. Failed requests preserve the question and previous answer so users can retry. Quiz context includes questions and choices, without hidden answers.

Try sample school questions and review the replies with a teacher before recording the demo.

## MVP 1 check — November 20, 2026

Homework helper works with the configured MindDo key service and real OpenAI replies. Checked through the local HTTP server: algebra and science questions returned numbered hints; an unrelated shopping request was redirected. The fraction-addition check also returned hints without the final answer. Practice questions and teacher lesson plans were checked as well.

To try it in two steps:
1. Run `npm start`, open http://127.0.0.1:4173/student, and choose **Homework helper**.
2. Type a school question (or click **Try an example**), then click **Get a hint**.

Run `npm test` to check key caching, expiry, service errors, and the single refresh/retry after a rejected key. Credentials remain in the ignored `.env` file. The local page loaded in Chrome; automated button-click verification was interrupted by the computer-use browser URL check.

## Hints, examples, and visuals — November 20, 2026

- Homework replies now have separate Hint, A similar example, optional Picture it, and Your turn sections. Visuals illustrate the similar example or concept. Fraction bars are drawn by the app from bounded numeric counts, with a text description for screen readers; other diagrams use plain text. AI text is never inserted as HTML.
- Saved homework replies reopen with the same sections and diagrams. Older saves, teacher answer keys, and calendar data keep their existing format.
- Verified in the browser with a real fraction question, including saving, reloading, and reopening the visual reply at a narrow screen width. Live server checks also passed for algebra, science, bullying refusal, off-topic redirection, practice, lesson plans, and original tests with answer keys. All 11 automated tests passed with `npm test`.

## MVP 2 check — November 20, 2026

Practice questions work. The initial browser check found that math was displayed as raw LaTeX commands. Updated the Studying instructions to use readable plain text, with Quick review, Example, and Practice questions sections. Students receive 3–5 original questions without practice answers; the example is separate. A missing topic prompts a clarification question.

To try it in two steps:
1. Open the student workspace and choose **Studying**.
2. Enter a topic (or click **Try an example**), then click **Start studying**.

Verified real replies for fractions, one-step equations, the water cycle, and nouns and verbs. All four returned 3–5 questions with readable formatting. Checked missing-topic clarification and off-topic redirection. In the browser, generated fraction practice, saved it, reloaded, and reopened it successfully. Homework hints and teacher lesson plans passed live checks; all 11 automated tests passed. Answer checking remains a later feature.

## Maybe Later

- The user can check practice answers and see explanations for mistakes.
- The user can press a Report this answer button on any AI reply.
- The user can, as a teacher, edit an AI lesson plan before using it.
- The user can choose a subject and grade level before asking questions.
- The user can, as a teacher, get grading ideas for a pasted student answer. The current improvement tool gives feedback without assigning a grade.
- The user can print a lesson plan or practice test.

## MVP 3 check — November 20, 2026

Teacher lesson plans work fully in the MVP. The teacher page loads, the **Making lesson plans** tool is available, and a real request for a 25-minute sixth-grade water-cycle lesson returned an organized draft with a learning goal, materials, timed activities, and a quick check for understanding. Teachers should review every AI draft before teaching it.

To try it in two steps:
1. Run `npm start`, open http://127.0.0.1:4173/teacher, and choose **Making lesson plans**.
2. Enter a topic (or click **Try an example**), then click **Draft a lesson**.

The full automated suite passes with 14 tests, and the working tree was clean before this check.
