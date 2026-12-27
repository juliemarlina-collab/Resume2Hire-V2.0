import { getStudentToken } from './apiService';
export interface ExtractionResult {
  contact: string;
  objective: string;
  education: string;
  projects: string;
  work: string;
  activities: string;
  skills: string;
  references: string;
  keywordBank: {
    text: string;
    category: 'Skills/Tools' | 'Responsibilities' | 'Soft Skills' | 'Industry Terms';
  }[];
}

export interface SectionOptimizationResult {
  optimizedText: string;
  matchedKeywords: string[];
  missingKeywords: string[];
  coachAdvice: string[];
  atsStrengthScore: number;
}

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(',')[1]);
    };
    reader.onerror = reject;
  });
};

export const GeminiService = {
  async extractAll(
    allFiles: { category: string; file: File }[],
    studentName: string
  ): Promise<ExtractionResult> {
    throw new Error("AI is unavailable in the manual workshop edition.");
    const token = getStudentToken();
    if (!token) throw new Error("Sign in before extracting files.");
    if (allFiles.length > 10 || allFiles.some(i=>i.file.size>5*1024*1024) || allFiles.reduce((n,i)=>n+i.file.size,0)>10*1024*1024) throw new Error('Upload at most 10 files, 5 MB each and 10 MB total.');
    const filesPayload = await Promise.all(
      allFiles.map(async (item) => {
        const base64Data = await fileToBase64(item.file);
        let mimeType = item.file.type || 'application/octet-stream';
        if (item.file.name.toLowerCase().endsWith('.pdf')) mimeType = 'application/pdf';
        if (item.file.name.toLowerCase().endsWith('.png')) mimeType = 'image/png';
        if (
          item.file.name.toLowerCase().endsWith('.jpg') ||
          item.file.name.toLowerCase().endsWith('.jpeg')
        ) {
          mimeType = 'image/jpeg';
        }

        return {
          category: item.category,
          name: item.file.name,
          mimeType,
          data: base64Data,
        };
      })
    );

    if (token !== getStudentToken()) throw new Error('Session changed. Sign in again.');
    const response = await fetch('/api/gemini/extract', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer '+token },
      body: JSON.stringify({ files: filesPayload, studentName }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (response.status === 429) {
        throw new Error(
          data.error ||
            '🚦 AI QUOTA EXCEEDED\n\nPlease wait a few minutes before trying extraction again. The system is currently overloaded.'
        );
      }
      throw new Error(data.error || 'Extraction failed.');
    }

    return data as ExtractionResult;
  },

  async optimizeSection(
    sectionTitle: string,
    currentContent: string,
    keywords: string[]
  ): Promise<SectionOptimizationResult> {
    throw new Error('AI is unavailable in the manual workshop edition.');
    const response = await fetch('/api/gemini/optimize-section', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer '+getStudentToken() },
      body: JSON.stringify({ sectionTitle, currentContent, keywords }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || 'Optimization failed.');
    }

    return data as SectionOptimizationResult;
  },

  async getCoachFeedback(activeTab: string, content: string): Promise<string> {
    throw new Error('AI is unavailable in the manual workshop edition.');
    const response = await fetch('/api/gemini/coach-feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer '+getStudentToken() },
      body: JSON.stringify({ activeTab, content }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || 'Coach feedback failed.');
    }

    return data.tip || 'Looking good! Keep focusing on results.';
  },
};
