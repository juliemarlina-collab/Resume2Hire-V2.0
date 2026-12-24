import { ReasonCode } from './reasons';

export interface AutoCheckResult {
  ready: boolean;
  checks: { id: string; label: string; pass: boolean; details?: string }[];
  suggestedReasonCodes: ReasonCode[];
}

export const autoCheckSubmission = (missions: any, keywordsJson: string = '[]'): AutoCheckResult => {
  const checks = [];
  const suggestedCodes: ReasonCode[] = [];
  
  let keywordBank: { text: string }[] = [];
  try {
    keywordBank = JSON.parse(keywordsJson);
  } catch (e) {
    keywordBank = [];
  }

  const allText = Object.values(missions).join(' ').toLowerCase();
  const wordCount = allText.split(/\s+/).filter(Boolean).length;

  // A) References (Exactly 2)
  const refText = (missions.references || '').trim();
  const refLines = refText.split('\n').filter((l: string) => l.includes('|'));
  const refPass = refLines.length === 2;
  checks.push({ id: 'refs', label: 'References Count (2)', pass: refPass, details: `Found ${refLines.length}` });
  if (!refPass) suggestedCodes.push('REF_NOT_2');

  // B) Contact (Phone + Email + LinkedIn)
  const contact = (missions.contact || '').toLowerCase();
  const hasPhone = /\d{7,}/.test(contact);
  const hasEmail = /@/.test(contact);
  const hasLinkedIn = /linkedin/i.test(contact);
  const contactPass = hasPhone && hasEmail && hasLinkedIn;
  checks.push({ 
    id: 'contact', 
    label: 'Contact Essentials', 
    pass: contactPass, 
    details: `${!hasPhone ? 'Missing Phone. ' : ''}${!hasEmail ? 'Missing Email. ' : ''}${!hasLinkedIn ? 'Missing LinkedIn.' : ''}` 
  });
  if (!hasPhone) suggestedCodes.push('CONTACT_MISSING_PHONE');
  if (!hasEmail) suggestedCodes.push('CONTACT_MISSING_EMAIL');
  if (!hasLinkedIn) suggestedCodes.push('CONTACT_MISSING_LINKEDIN');

  // C) Word count range 350–750
  const wordPass = wordCount >= 350 && wordCount <= 750;
  checks.push({ id: 'words', label: 'Submission Density', pass: wordPass, details: `${wordCount} words` });
  if (!wordPass) suggestedCodes.push('WORDCOUNT_OUT_OF_RANGE');

  // D) Placeholder detection
  const placeholders = ['tbd', 'lorem', 'ipsum', 'xxx', 'placeholder', '[city]'];
  const foundPlaceholders = placeholders.filter(p => allText.includes(p));
  const placeholderPass = foundPlaceholders.length === 0;
  checks.push({ id: 'placeholders', label: 'Placeholder Cleanliness', pass: placeholderPass, details: foundPlaceholders.join(', ') });
  if (!placeholderPass) suggestedCodes.push('PLACEHOLDER_TEXT');

  // E) Keyword usage >= 7
  const usedKeywords = keywordBank.filter(k => allText.includes(k.text.toLowerCase()));
  const kwPass = usedKeywords.length >= 7;
  checks.push({ id: 'keywords', label: 'Keyword Saturation', pass: kwPass, details: `${usedKeywords.length} used` });
  if (!kwPass) suggestedCodes.push('KEYWORDS_TOO_FEW');

  // F) Keyword stuffing (> 8)
  const stuffedKeywords = keywordBank.filter(k => {
    const regex = new RegExp(`\\b${k.text.toLowerCase()}\\b`, 'g');
    const matches = allText.match(regex);
    return matches && matches.length > 8;
  });
  const stuffingPass = stuffedKeywords.length === 0;
  checks.push({ id: 'stuffing', label: 'Natural Writing', pass: stuffingPass, details: stuffedKeywords.map(k => k.text).join(', ') });
  if (!stuffingPass) suggestedCodes.push('KEYWORD_STUFFING');

  return {
    ready: suggestedCodes.length === 0,
    checks,
    suggestedReasonCodes: suggestedCodes
  };
};
