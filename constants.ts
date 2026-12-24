import { BootcampStep } from './types';

export const ACTION_VERBS = [
  'Managed', 'Produced', 'Led', 'Created', 'Coordinated', 'Designed', 
  'Developed', 'Achieved', 'Increased', 'Implemented', 'Organized', 
  'Leveraged', 'Executed', 'Oversaw', 'Facilitated', 'Analyzed', 
  'Engineered', 'Researched', 'Strengthened', 'Optimized', 'Drafted'
];

export const BOOTCAMP_DATA: BootcampStep[] = [
  {
    title: "1. CONTACT INFORMATION",
    desc: "Establish your professional identity using the Piped Blueprint.",
    coach: "• Format: Full Name | Phone | Email | Full Address\n• Use a professional email (no nicknames)\n• Include your full residential address for local hiring",
    example: "EXAMPLE STUDENT | +60 [phone] | student@example.com | Port Dickson, Negeri Sembilan, Malaysia",
    do: "Include full residential address for local job applications.",
    dont: "Don't use nicknames or informal email addresses."
  },
  {
    title: "2. CAREER OBJECTIVE",
    desc: "Draft a high-impact summary for your target industrial role.",
    coach: "• Structure: Background + Strengths + Target Role\n• Use action verbs (Seeking, Applying, Leveraging)\n• Keep it under 4 lines for maximum impact",
    example: "Motivated Diploma in Architecture student | Expert in AutoCAD drafting, 2D drawings, and spatial planning. Seeking Junior 2D Interior Designer position at Balens Group to apply a 'Zero-Error' mindset in technical documentation.",
    do: "Target the specific role and company.",
    dont: "Don't use passive language like 'I hope to find a job'."
  },
  {
    title: "3. EDUCATION BACKGROUND",
    desc: "List academic milestones using the Reverse-Chronological format.",
    coach: "• Format: Year | Qualification | Institution | Highlights\n• Include CGPA if above 3.0\n• List relevant core technical modules",
    example: "2024 – 2026 | Diploma in Architecture | Politeknik Port Dickson | CGPA 3.85 | Core: CAD, Building Construction\n\n2021 – 2023 | Architectural Technology Certificate (SKM) | Jasin Community College | Distinction",
    do: "List latest qualification first.",
    dont: "Don't include primary school results."
  },
  {
    title: "4. TECHNICAL PROJECTS",
    desc: "Demonstrate your technical precision through academic projects.",
    coach: "• Format: Year | Project Title | Results\n• Use bullet points for specific tasks\n• Highlight software tools used (Revit, CAD, etc.)",
    example: "2024 – 2025 | Academic Design Studio Portfolio | Politeknik Port Dickson\n\n• Produced detailed 2D technical drawings and construction sections using AutoCAD.\n• Applied 'Zero-Error' principles for industry compliance.\n• Managed digital files for team workflow efficiency.",
    do: "Focus on precision and specific software.",
    dont: "Don't just list project names without task descriptions."
  },
  {
    title: "5. WORK EXPERIENCE",
    desc: "Prove your reliability and professional mindset in a workplace.",
    coach: "• Format: Period | Position | Company | Location\n• Highlight 'Transferable Professionalism'\n• Mention punctuality, accuracy, or customer service wins",
    example: "2023 – 2025 | Retail Assistant / Cashier | Clothing Store | Petaling Jaya\n\n• Managed high-volume cash transactions with 'Zero-Error' accuracy.\n• Optimized stock documentation and data entry precision.\n• Maintained 100% compliance with quality control checklists.",
    do: "Use retail/part-time roles to prove reliability.",
    dont: "Don't minimize part-time roles; highlight soft skills."
  },
  {
    title: "6. CURRICULAR ACTIVITIES",
    desc: "Showcase leadership, teamwork, and collaborative impact.",
    coach: "• Format: Year | Role | Organization | Impact\n• Use leadership verbs (Coordinated, Directed, Led)\n• Highlight soft skills gained from events",
    example: "2024 – 2026 | Member | Architecture Society | Politeknik Port Dickson\n\n• Collaborated on design exhibitions involving 100+ attendees.\n• Coordinated logistics for department seminars and events.",
    do: "Describe your specific contribution to the event.",
    dont: "Don't just list 'Member' without details."
  },
  {
    title: "7. SKILLS & STRENGTHS",
    desc: "Categorize technical and soft skills for AI scanner optimization.",
    coach: "• Group skills by Category (Technical, Language, Soft)\n• List proficiency level (Expert, Advanced, Intermediate)\n• Avoid visual progress bars; use plain text",
    example: "Technical Tools — Expert — AutoCAD, Revit, ArchiCAD\nTechnical Drafting — Advanced — 2D Construction, BIM Workflow\nSoft Skills — Expert — Detail-Oriented, Analytical, Precision",
    do: "Use text-based categories for ATS readability.",
    dont: "Don't use visual bars or star ratings."
  },
  {
    title: "8. REFERENCES",
    desc: "Provide two professional contacts for verification.",
    coach: "• Format: Name | Position | Company | Contact\n• Must be academic or work-related (not friends)\n• Include official email and phone number",
    example: "1. Nur Nawar Laili | Lecturer | Politeknik Port Dickson | 013-4232506 | nornawar@polipd.edu.my\n2. Nor Azliza | Lecturer | Kolej Komuniti Jasin | 06-2631616 | norazliza@kkjs.edu.my",
    do: "Ensure contact details are up to date.",
    dont: "Don't use family members as references."
  }
];