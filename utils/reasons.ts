import { FeedbackItem } from '../types';

export type ReasonCode = 
  | 'REF_NOT_2' 
  | 'CONTACT_MISSING_PHONE' 
  | 'CONTACT_MISSING_EMAIL' 
  | 'CONTACT_MISSING_LINKEDIN' 
  | 'PROFILE_TOO_WEAK' 
  | 'WORK_NOT_MEASURABLE' 
  | 'SKILLS_NOT_ALIGNED' 
  | 'KEYWORDS_TOO_FEW' 
  | 'KEYWORD_STUFFING' 
  | 'PLACEHOLDER_TEXT' 
  | 'WORDCOUNT_OUT_OF_RANGE' 
  | 'AWARDS_MISSING' 
  | 'FORMAT_NOT_ATS';

export interface ReasonTemplate {
  code: ReasonCode;
  label: string;
  missionId: string;
  severity: 'must' | 'should';
  feedbackTemplate: string;
}

export const REASONS: ReasonTemplate[] = [
  { code: 'REF_NOT_2', label: 'References Count', missionId: 'references', severity: 'must', feedbackTemplate: 'Provide exactly two different referees with permission: Name | Position | Organisation | Email or Phone.' },
  { code: 'CONTACT_MISSING_PHONE', label: 'Contact Phone', missionId: 'contact', severity: 'must', feedbackTemplate: 'Add your contact phone number to the header.' },
  { code: 'CONTACT_MISSING_EMAIL', label: 'Contact Email', missionId: 'contact', severity: 'must', feedbackTemplate: 'Add a professional email address to the header.' },
  { code: 'CONTACT_MISSING_LINKEDIN', label: 'Contact LinkedIn', missionId: 'contact', severity: 'should', feedbackTemplate: 'Include your LinkedIn profile URL for recruiter verification.' },
  { code: 'PROFILE_TOO_WEAK', label: 'Profile Focus', missionId: 'objective', severity: 'must', feedbackTemplate: 'Rewrite Profile to target the job title + 2 key skills + 1 proof (project/achievement). Keep it 3–4 lines.' },
  { code: 'WORK_NOT_MEASURABLE', label: 'Work Measurability', missionId: 'work', severity: 'should', feedbackTemplate: 'Use numbers or measurable results in your work bullets (e.g., "Increased sales by 10%").' },
  { code: 'SKILLS_NOT_ALIGNED', label: 'Skill Alignment', missionId: 'skills', severity: 'should', feedbackTemplate: 'Align your skills section closer to the Job Advertisement keywords.' },
  { code: 'KEYWORDS_TOO_FEW', label: 'Keyword Density', missionId: 'general', severity: 'must', feedbackTemplate: 'Extract at least seven distinct terms from the actual job advertisement. Use relevant terms only where truthful.' },
  { code: 'KEYWORD_STUFFING', label: 'Keyword Stuffing', missionId: 'general', severity: 'must', feedbackTemplate: 'Remove repeated keywords (>8 times). It looks robotic and might get flagged.' },
  { code: 'PLACEHOLDER_TEXT', label: 'Placeholder Cleanup', missionId: 'general', severity: 'must', feedbackTemplate: 'Remove all placeholder text (e.g., [City], TBD, Lorem Ipsum, XXX).' },
  { code: 'WORDCOUNT_OUT_OF_RANGE', label: 'Submission Length', missionId: 'general', severity: 'should', feedbackTemplate: 'Adjust total word count to be between 350-750 words for optimal density.' },
  { code: 'AWARDS_MISSING', label: 'Awards Section', missionId: 'activities', severity: 'should', feedbackTemplate: 'List at least one academic or curricular achievement to show excellence.' },
  { code: 'FORMAT_NOT_ATS', label: 'ATS Blueprint', missionId: 'general', severity: 'must', feedbackTemplate: 'Use only the Piped Blueprint format. No tables or columns allowed.' }
];

export const buildFeedbackItems = (codes: ReasonCode[]): FeedbackItem[] => {
  return codes.map(code => {
    const template = REASONS.find(r => r.code === code);
    if (!template) throw new Error(`Invalid reason code: ${code}`);
    return {
      missionId: template.missionId,
      code: template.code,
      severity: template.severity,
      message: template.feedbackTemplate
    };
  });
};

export const buildFeedbackSummary = (items: FeedbackItem[], tone: 'supportive' | 'direct' | 'short'): string => {
  if (items.length === 0) return "GOOD: Excellent submission!\n\nFIX NOW: No issues detected.\n\nNEXT ATTEMPT: Ready for deployment.";

  const intros = {
    supportive: "Great effort on your mission! You've captured the core technical details well.",
    direct: "Your resume submission has been reviewed. Critical ATS issues were detected.",
    short: "Submission reviewed."
  };

  const outros = {
    supportive: "Keep pushing! Fix these points and you'll be job-ready in no time.",
    direct: "Fix all 'MUST' items before resubmitting for final approval.",
    short: "Resubmit after fixing."
  };

  const bullets = items.map(item => `- [${item.severity.toUpperCase()}] ${item.message}`).join('\n');

  return `GOOD: ${intros[tone]}\n\nFIX NOW:\n${bullets}\n\nNEXT ATTEMPT: ${outros[tone]}`;
};
