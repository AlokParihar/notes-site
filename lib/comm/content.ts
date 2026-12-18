// All the practice content for the Communication Lab. To add more, copy a line
// and change the text: nothing else in the code needs to change.

export type SpeakPrompt = { kind: "Introduce yourself" | "Explain" | "Opinion" | "Interview"; text: string; secs: number; tip: string };

export const SPEAK: SpeakPrompt[] = [
  { kind: "Introduce yourself", text: "Tell me about yourself.", secs: 60, tip: "Present, past, future: who you are now, what you have done, what you want next." },
  { kind: "Introduce yourself", text: "Introduce yourself to a recruiter in 45 seconds.", secs: 45, tip: "Name, college and branch, one strength, one project, one goal." },
  { kind: "Interview", text: "Walk me through a project you are proud of.", secs: 90, tip: "Problem, what you built, what was hard, what you learned." },
  { kind: "Interview", text: "What is your biggest weakness?", secs: 45, tip: "Name a real one, then say what you are doing to fix it." },
  { kind: "Interview", text: "Why should we hire you?", secs: 45, tip: "Two skills plus one proof (a project or result). Avoid 'I am hardworking'." },
  { kind: "Interview", text: "Where do you see yourself in five years?", secs: 45, tip: "Growth in skills and responsibility, not a job title." },
  { kind: "Interview", text: "Tell me about a time you worked in a team.", secs: 60, tip: "Your specific part, one problem, how it ended." },
  { kind: "Interview", text: "Tell me about a time you failed.", secs: 60, tip: "Own it, say what changed afterwards." },
  { kind: "Explain", text: "Explain what an operating system does to a school student.", secs: 60, tip: "Use one everyday comparison, no jargon." },
  { kind: "Explain", text: "Explain the difference between an array and a linked list.", secs: 60, tip: "One sentence each, then one example of when to use which." },
  { kind: "Explain", text: "Explain what happens when you type a website address in a browser.", secs: 90, tip: "Go in order: address, server, page comes back, browser shows it." },
  { kind: "Explain", text: "Explain what a database is without using the word 'data'.", secs: 45, tip: "Pretend you are talking to your grandparent." },
  { kind: "Opinion", text: "Should mobile phones be allowed in classrooms?", secs: 60, tip: "Opinion, two reasons, one point for the other side." },
  { kind: "Opinion", text: "Is AI a threat to jobs for engineers?", secs: 60, tip: "Take a position and back it with one example." },
  { kind: "Opinion", text: "Online classes or offline classes: which is better?", secs: 60, tip: "Pick one, give two reasons, admit one weakness." },
  { kind: "Opinion", text: "Describe your hostel in one minute to someone who has never seen one.", secs: 60, tip: "Be specific: sights, sounds, one funny detail." },
];

export const SPEAK_CHECKS = [
  "I started with a clear first sentence",
  "I had a clear order (beginning, middle, end)",
  "I spoke slowly enough to be understood",
  "I avoided 'um', 'like' and 'you know'",
  "I gave at least one specific example",
  "I finished on time with a clear last line",
];

export type Fix = { title: string; bad: string; better: string; why: string[] };

export const FIXES: Fix[] = [
  {
    title: "Asking for an internship",
    bad: "hi sir i want internship pls give me. i am good in coding. reply fast",
    better: "Subject: Internship application: web development\n\nDear Mr. Sharma,\n\nI am Alok, a second-year CSE student at SISTec Bhopal. I have built a notes website using Next.js and would like to apply for a web development internship at your company.\n\nMy résumé is attached. I would be glad to share my project link or take a short test.\n\nThank you for your time.\n\nRegards,\nAlok",
    why: ["A subject line says what the email is about", "A greeting with a name, not 'hi sir'", "Proof (the project) instead of 'good in coding'", "A polite close, no 'reply fast'"],
  },
  {
    title: "Telling a teacher you will miss class",
    bad: "Sir I am not coming tomorrow because of some work. Please mark attendance.",
    better: "Subject: Leave request for 18 December\n\nDear Sir,\n\nI will not be able to attend your class on 18 December because of a family function. I will complete the topics I miss from my classmates' notes.\n\nPlease let me know if I need to submit anything.\n\nThank you,\nAlok, CSE 3rd Sem",
    why: ["Say the date and a clear reason", "Show you will catch up", "Never ask a teacher to 'mark attendance'"],
  },
  {
    title: "Following up after an interview",
    bad: "Did you see my interview? What is the result??",
    better: "Subject: Following up on my interview on 10 December\n\nDear Ms. Gupta,\n\nThank you for interviewing me for the software trainee role last week. I enjoyed learning about your team's work.\n\nI wanted to ask if there is any update on the next steps.\n\nRegards,\nAlok",
    why: ["Thank them first", "Name the role and date", "Ask about next steps instead of demanding a result", "One question mark, not two"],
  },
  {
    title: "A group chat message that sounds rude",
    bad: "Nobody is doing anything. Do your part today or I will tell sir.",
    better: "Hi all, we have the submission on Friday and two sections are still open. Can everyone share their part by tomorrow evening? Tell me if you are stuck and I will help.",
    why: ["Say the problem, not who is to blame", "Give a clear deadline", "Offer help instead of a threat"],
  },
  {
    title: "Resume bullet",
    bad: "Made a website for notes and it was good.",
    better: "Built a notes website with Next.js that serves syllabus and question banks for 5 semesters, deployed on Vercel.",
    why: ["Start with a strong verb (Built)", "Name the tools you used", "Add something countable (5 semesters)", "Cut vague words like 'good'"],
  },
  {
    title: "Asking a senior for help",
    bad: "Bhaiya help me with placements.",
    better: "Hi Bhaiya, I am in 2nd year CSE and want to prepare for product-company placements. Could you spare 15 minutes to tell me what you did in your second year? I have a few specific questions ready.",
    why: ["Say who you are", "Ask for a small, clear thing (15 minutes)", "Show you did some thinking already"],
  },
  {
    title: "Saying no politely",
    bad: "I can't do this. I am busy.",
    better: "Thanks for thinking of me. I am tied up with exams this week, so I can't take this on properly. I could help after the 25th if that still works.",
    why: ["Thank them", "Give a short real reason", "Offer another option"],
  },
  {
    title: "Introducing a project in an interview",
    bad: "I made a project. It has many features. It is very useful.",
    better: "I built a study website for my college. Students can search syllabus and past papers, and it has had visitors from my batch. The hardest part was organising the content so search stays fast.",
    why: ["Say what it is in one line", "Say who uses it", "Mention one real difficulty"],
  },
];
