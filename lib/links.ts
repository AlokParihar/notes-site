// Outside links used around the site. Change the address here and it updates everywhere.

// SISTec's MILE student portal. It opens in a new tab and keeps its own login:
// our site never sees or stores anyone's password.
//   "/login"       always works (and usually skips ahead if you're already signed in)
//   "/leaderboard" goes straight to the leaderboard if you're signed in
export const MILE_URL = "https://mile.sistec.ac.in/login";

// SISTec's POD portal. Also opens in a new tab.
export const POD_URL = "https://sistec.pod.ai/";

// Google Form that collects feedback; change this one line if the form ever moves.
export const FEEDBACK_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSevkSCL84IfSkEyvhz8xvtPWzJpoT8VbOvqJPbbADNzRwhE-Q/viewform";

// OPTIONAL: a separate Google Form just for papers, with a "File upload" question.
// Paste its link between the quotes. While it is empty, "Send a paper" uses the
// feedback form above instead.
export const PAPER_FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSdtm4pRmu4BMReCmFH8LadHAe6mRhwnXB6K5SroRwh0YTl1nA/viewform?usp=publish-editor";

// OPTIONAL: pre-filling the form. Create two questions in your Google Form:
//   1. "What is this about?"  (multiple choice: "Send a paper", "Report a mistake", "Other")
//   2. "Which page or subject?"  (short answer)
// Then in the form: three-dots menu > "Get pre-filled link", fill both with any text,
// press "Get link", and look at the link: it contains entry.NUMBERS=... for each question.
// Paste those two names below, for example "entry.1234567890".
// While these are empty the buttons still work, they just don't pre-fill the form.
export const FEEDBACK_ENTRY_TYPE = "";
export const FEEDBACK_ENTRY_PAGE = "";

export const FEEDBACK_TYPES = {
  paper: "Send a paper",
  mistake: "Report a mistake",
} as const;

// Builds a link to the form with the "type" and "page" answers already filled in.
export function feedbackLink(type: string, page: string): string {
  if (!FEEDBACK_ENTRY_TYPE || !FEEDBACK_ENTRY_PAGE) return FEEDBACK_URL;
  const params = new URLSearchParams({
    usp: "pp_url",
    [FEEDBACK_ENTRY_TYPE]: type,
    [FEEDBACK_ENTRY_PAGE]: page,
  });
  return `${FEEDBACK_URL}?${params.toString()}`;
}

// Where the "Send a paper" button goes.
export function paperLink(subjectName: string): string {
  return PAPER_FORM_URL || feedbackLink(FEEDBACK_TYPES.paper, subjectName);
}

export const FEEDBACK_PREFILLS = Boolean(FEEDBACK_ENTRY_TYPE && FEEDBACK_ENTRY_PAGE);
