// Resume-writing quiz. Each row lists the RIGHT answer first; options() rotates them
// so the right one sits at position id % 4. Code.gs marks with the same rule.
export const ROUND = 10;
const BANK: [string, string[], string][] = [
['What is the main purpose of a resume?',['To get you invited to an interview','To tell your full life story','To replace your certificates','To ask for a salary'],'A resume shows why you are worth interviewing.'],
['What should you read before writing your resume?',['The job advertisement','A friend’s resume','Your old school magazine','The company’s share price'],'The ad tells you what the employer is looking for.'],
['What are keywords?',['Important words from the job ad, such as skills and duties','Words written in capital letters','Your name and matric number','Difficult English words'],'Use the ones that are true about you.'],
['A job ad asks for a skill you do not have. What should you do?',['Leave it out, or say honestly that you are learning it','Add it anyway','Copy it from a classmate','Write "expert" to stand out'],'Never claim what you cannot show in an interview.'],
['Which one belongs in your contact details?',['A professional email address','Your IC number','Your bank account number','Your parents’ salary'],'Employers only need a way to reach you.'],
['Which email address looks most professional?',['aisyah.rahman@example.com','cutiepie_99@example.com','gamerking007@example.com','xx.sleepy.xx@example.com'],'Use your name.'],
['What goes in a career objective?',['The role you want and what you can offer','Your hobbies','A list of every subject','Your family background'],'Keep it to one or two sentences.'],
['Which career objective is strongest?',['Accountancy diploma student seeking an Accounts Assistant role to apply bookkeeping and Excel skills','I want any job with a high salary','I am a good person and need money','Looking for work. Please hire me'],'It names the role and real skills.'],
['You have not graduated yet. What do you write under Education?',['Your current diploma and expected graduation date','Nothing until you graduate','Only your primary school','A guessed CGPA'],'Current studies count.'],
['You have no work experience. What can you include?',['Class projects, club roles and volunteering','An invented part-time job','Your friend’s internship','Nothing at all'],'Real activities show real skills.'],
['Which bullet point is strongest?',['Prepared a budget spreadsheet and checked totals for accuracy','Was there during the project','Did some stuff','Responsible for things'],'Start with an action and say what you did.'],
['Which word is a good way to start a bullet point?',['Organised','Maybe','Very','Basically'],'Action verbs show what you did.'],
['Which is a technical skill?',['Creating formulas in Excel','Being friendly','Being punctual','Being patient'],'Technical skills are specific things you can do with tools.'],
['Which is a transferable (soft) skill?',['Teamwork','AutoCAD drafting','Payroll software','Circuit testing'],'Transferable skills are useful in many jobs.'],
['How long should a first resume usually be?',['One or two pages','Five pages or more','Half a line','As long as possible'],'Recruiters read quickly.'],
['Which layout is easiest to read?',['Clear headings and consistent spacing','Many fonts and colours','One long paragraph','Tiny text to fit more'],'Simple layouts are also easier for screening software.'],
['What does ATS stand for?',['Applicant Tracking System','Automatic Typing Service','Academic Test Score','Annual Training Schedule'],'Some employers use one to sort applications.'],
['What helps a resume pass screening software?',['Simple headings and honest keywords from the ad','Text inside pictures','Hidden white keywords','Unusual symbols as headings'],'Software needs text it can read.'],
['Before naming someone as your referee, you should…',['Ask for their permission','Just add their number','Invent a title for them','Tell them after you are hired'],'Their contact details are theirs to share.'],
['Who is a suitable referee for a student?',['A lecturer or internship supervisor','Your best friend','Your younger sibling','A celebrity'],'Choose someone who knows your work.'],
['Before sending a certificate to an AI tool, you should…',['Cover your IC number, address and phone number','Add your password','Send the original with all details','Post it on social media first'],'Protect your personal information.'],
['AI writes that you led a team, but you did not. What do you do?',['Delete or correct it','Keep it because it sounds good','Add more like it','Submit without reading'],'You must be able to prove every claim.'],
['What should you do before submitting?',['Proofread spelling, dates and facts','Change to a fancy font','Remove your contact details','Add random keywords'],'Small mistakes leave a poor impression.'],
['Which file type usually keeps your layout when you send it?',['PDF','A screenshot of one page','A voice note','A video'],'Follow the job ad if it asks for another type.'],
['Why tailor your resume for each job?',['To show the skills that job needs','To make it longer','To hide your education','Because one resume expires daily'],'Put what matters for that job first.'],
['What is the best way to show a project?',['Name it, say what you did and what resulted','Only write "project"','List your group members’ IC numbers','Copy the question paper'],'Your own action matters most.'],
['What order do you usually list education?',['Most recent first','Oldest first','Alphabetical by teacher','Random'],'Readers want your latest qualification first.'],
['Which tense fits a task you finished last year?',['Past tense: Organised','Future tense: Will organise','No verb at all','Question form'],'Finished actions use the past tense.'],
['Your resume says "Excellent Excel". What makes it more convincing?',['An example of what you did with Excel','Writing it in bigger letters','Repeating it three times','Adding emojis'],'Evidence beats adjectives.'],
['After applying, an employer calls. Your resume should let you…',['Explain every point truthfully','Say a friend wrote it','Change your story','Avoid questions about it'],'Interviews often start from your resume.']
];
export type Question = { id: number; q: string; options: string[]; answer: number; why: string };
export const QUESTIONS: Question[] = BANK.map(([q, o, why], id) => {
  const answer = id % 4;
  return { id, q, why, answer, options: o.map((_, i) => o[(i - answer + 4) % 4]) };
});
export function pickRound(random = Math.random): Question[] {
  const pool = [...QUESTIONS];
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool.slice(0, ROUND);
}
