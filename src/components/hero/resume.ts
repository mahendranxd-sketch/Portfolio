/**
 * What the desk printer prints — taken line for line from Mahendran's résumé
 * (public/resume/Mahendran_S_Resume.pdf, supplied by him). Nothing invented.
 */
export const RESUME_PDF = '/resume/Mahendran_S_Resume.pdf'
/** Page 1 of the PDF rendered to an image (macOS PDFKit, 1240 px wide) — what the printer prints. */
export const RESUME_PAGE = '/resume/resume-page.webp'
/** Smaller copy for the paper on the 3D desk printer. */
export const RESUME_PAGE_SMALL = '/resume/resume-page-600.webp'

export const RESUME = {
  name: 'MAHENDRAN S',
  role: 'Visual Designer',
  location: 'Bengaluru, India',
  email: 'mahendranxd@gmail.com',
  linkedin: { href: 'https://www.linkedin.com/in/mahendranuxd/', label: 'linkedin.com/in/mahendranuxd' },
  experience: [
    { company: 'Rocketium', role: 'Visual Design Consultant', dates: 'May 2026 – Present' },
    { company: 'Kissflow', role: 'Visual Design Intern', dates: 'Jan – Apr 2026' },
    { company: 'QuickAppStudio', role: 'UI/UX Design Intern', dates: 'Jul 2024 – Mar 2025' },
  ],
  highlights: [
    { label: 'Visual assets · Rocketium', value: '75+' },
    { label: 'Framer website pages', value: '14+' },
    { label: 'Blog covers', value: '50+' },
    { label: 'Campaign assets · Kissflow', value: '30+' },
  ],
  skills: ['Visual Design', 'Campaign Design', 'Brand Communication', 'UI/UX Design', 'Design Systems', 'AI Workflows'],
  tools: 'Figma · Illustrator · Photoshop · Framer · After Effects · Premiere Pro · Lottie · Canva · Spline',
  education: { school: 'K.S. Rangasamy College of Technology', degree: 'B.Tech. Biotechnology', dates: '2022 – 2026' },
  certifications: ['Google UX Design Professional Certificate', 'IBM Enterprise Design Thinking', 'NPTEL Interaction Design (Elite)'],
}
