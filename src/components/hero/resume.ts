/**
 * What the desk printer prints. Every line is already on the site (About, Professional Work) —
 * nothing invented. Swap `RESUME_PDF` to the real file (public/resume/…) to enable the download.
 */
export const RESUME_PDF: string | null = null

export const RESUME = {
  name: 'MAHENDRAN S',
  role: 'Visual Designer & Creative Technologist',
  experience: [
    { company: 'Rocketium', role: 'Visual Designer' },
    { company: 'Kissflow', role: 'Visual Design Intern' },
    { company: 'QuickApp Studio', role: 'UX Designer' },
  ],
  crafts: ['Design', 'Motion', 'Web & App', '3D Scenes', 'AI Workflows'],
  // Verified Rocketium figures (companies.ts).
  numbers: [
    { label: 'Assets shipped', value: '75+' },
    { label: 'Framer websites', value: '14+' },
    { label: 'Blog covers', value: '50+' },
  ],
  linkedin: { href: 'https://www.linkedin.com/in/mahendranuxd/', label: 'linkedin.com/in/mahendranuxd' },
}
