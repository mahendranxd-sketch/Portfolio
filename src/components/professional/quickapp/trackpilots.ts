import type { Story, StoryImage } from '../caseStudyStory'

/**
 * TrackPilots.ai UX case study — a short, story-told edit of Mahendran's published case study
 * (behance.net/gallery/237716991). Facts, quotes and figures are from that case study; the copy
 * is condensed. Images are crops of its panels in public/work/professional/trackpilots/.
 */
const img = (name: string, w: number, h: number, alt: string, caption?: string): StoryImage => ({
  src: `/work/professional/trackpilots/${name}.webp`,
  w,
  h,
  alt,
  caption,
})

export const TRACKPILOTS_SOURCE = 'https://www.behance.net/gallery/237716991/Trackpilotsai-UX-Case-Study'

export const TRACKPILOTS_COVER = img('cover', 1600, 800, 'TrackPilots.ai landing page on a laptop')

export const TRACKPILOTS_STORY: Story = {
  intro: [
    {
      id: 'problem',
      title: 'The problem',
      blocks: [
        {
          kind: 'tension',
          sides: [
            { who: 'Managers', feels: 'Can’t see', says: 'No clear view of how work hours are spent — reports are slow, scattered and lack context.' },
            { who: 'Employees', feels: 'Feel watched', says: 'Tracking feels like surveillance, and deep work stays invisible.' },
          ],
          resolution: 'Existing tools were too complex, too intrusive, or offered data without insight. The real job: balance trust with efficiency.',
        },
        {
          kind: 'goals',
          title: 'So we set out to deliver',
          items: [
            { lead: 'Transparency', text: 'Real-time visibility into activity, attendance and app usage.' },
            { lead: 'Accountability', text: 'Performance patterns and inefficiencies, spotted early.' },
            { lead: 'Simplicity', text: 'Tracking and reporting that run without disrupting the workday.' },
          ],
        },
      ],
    },
  ],
  phases: [
    {
      id: 'empathize',
      name: 'Empathize',
      duration: '3 weeks',
      color: '#5b4ee6',
      blocks: [
        {
          kind: 'split',
          title: 'Listening first',
          body: 'Stakeholder interviews set the objective: more transparency and accountability without losing employee trust — moving beyond time tracking to actionable analytics.',
          image: img('interview', 680, 370, 'Remote stakeholder interview session'),
        },
        {
          kind: 'compare',
          title: 'Where the gap was',
          intro: 'Against ActivTrak, Hubstaff and Time Doctor, two things nobody offered stood out: AI activity categorization and an employee-controlled privacy toggle.',
          columns: ['TrackPilots.ai', 'ActivTrak', 'Hubstaff', 'Time Doctor'],
          highlight: 0,
          rows: [
            { label: 'Real-time productivity tracking', values: [true, true, true, true] },
            { label: 'AI-driven activity categorization', values: [true, false, false, false] },
            { label: 'Employee-managed privacy toggle', values: [true, false, false, false] },
            { label: 'Burnout / workload analytics', values: [true, true, true, false] },
            { label: 'Real-time policy alerts', values: [true, true, false, false] },
          ],
        },
        {
          kind: 'quotes',
          title: 'What people told us',
          intro: 'Managers wanted answers, not logs. Employees wanted help, not surveillance.',
          groups: [
            {
              label: 'Managers',
              tone: 'manager',
              items: [
                { title: 'Reporting overwhelm', quote: 'I spend hours just pulling data from different systems — I need a single source of truth.' },
                { title: 'No context', quote: 'My tools tell me what happened, but not why or what to do about it.' },
              ],
            },
            {
              label: 'Employees',
              tone: 'employee',
              items: [
                { title: 'Trust', quote: 'I want a tool that helps me improve, not just proves I’m working.' },
                { title: 'Invisible deep work', quote: 'Activity doesn’t always equal productivity. I need insights into my own patterns.' },
              ],
            },
          ],
        },
        {
          kind: 'survey',
          title: 'The numbers agreed',
          intro: 'An online survey of managers and employees.',
          items: [
            { question: 'Would prefer AI that detects burnout and excessive idle time', yes: 84 },
            { question: 'Struggle to aggregate data into performance reports', yes: 74 },
            { question: 'Believe their tool reflects quality of work, not just activity', yes: 52 },
          ],
        },
      ],
    },
    {
      id: 'define',
      name: 'Define',
      duration: '3 weeks',
      color: '#ec6aa8',
      blocks: [
        {
          kind: 'persona',
          name: 'Arjun Mehta',
          meta: '34 · Founder & CEO of a growing SaaS startup',
          photo: img('persona', 118, 120, 'Arjun Mehta, user persona'),
          traits: ['Visionary', 'Ambitious', 'Productive'],
          background: 'Scaling fast with remote teams, Arjun needs productivity and accountability — without micromanaging.',
          mainGoal: 'Real-time insight into team productivity, so he can make smarter decisions as the company grows.',
          goals: ['Spot bottlenecks quickly', 'Automated, accurate reporting', 'Dashboards that empower managers and employees'],
          painPoints: ['Inconsistent, delayed reports', 'Accountability without micromanaging', 'Teams feeling “monitored”, not “empowered”'],
        },
        {
          kind: 'journey',
          title: 'Arjun’s journey today',
          intro: 'From the empathy map: what he does to stay on top of his team — and how it feels.',
          stages: [
            { stage: 'Patch it together', does: 'Tracks performance with Excel, Slack updates and Jira.', feels: 'Frustrated with slow, manual processes', mood: -1 },
            { stage: 'Lose sight', does: 'Teams go remote; reports arrive late and inaccurate.', feels: 'Anxious about losing visibility', mood: -2 },
            { stage: 'Shop around', does: 'Researches tools, compares reviews, asks peers.', feels: 'Overwhelmed by the options', mood: -1 },
            { stage: 'Pilot', does: 'Tests with a small group before scaling across teams.', feels: 'Excited about real-time insights', mood: 2 },
          ],
        },
      ],
    },
    {
      id: 'ideate',
      name: 'Ideate',
      duration: '3 weeks',
      color: '#ff6a00',
      blocks: [
        {
          kind: 'split',
          title: 'Many ideas, one direction',
          body: 'Brainstorming sessions with sticky notes, sketches and whiteboard mapping — every idea checked against the user needs we’d found — produced directions from simplified reporting flows to visual productivity trackers.',
          image: img('brainstorm-1', 590, 320, 'Brainstorming session around the table'),
        },
        {
          kind: 'gallery',
          layout: 'pair',
          images: [
            img('user-flow', 1600, 2489, 'User flow for admins and employees', 'User flow — role-based journeys for admins and employees'),
            img('ia', 1600, 683, 'Information architecture of TrackPilots.ai', 'Information architecture — 13 top-level areas'),
          ],
        },
      ],
    },
    {
      id: 'design',
      name: 'Design',
      duration: '6 weeks',
      color: '#b9a6ff',
      blocks: [
        {
          kind: 'split',
          title: 'A system first',
          body: 'A clean style guide — Inter, a 16-column grid and a violet palette — then 40+ screens, from low-fidelity wireframes to the final dashboard, team and insight views.',
          image: img('style-guide', 1600, 1061, 'Style guide: typography, spacing and colours', 'Style guide'),
        },
        {
          kind: 'gallery',
          layout: 'mosaic',
          images: [
            img('hifi-dashboard', 1005, 1065, 'High-fidelity dashboard', 'Dashboard'),
            img('hifi-team', 819, 690, 'High-fidelity My Team screen', 'My Team'),
            img('hifi-insights', 819, 684, 'High-fidelity productivity insights', 'Insights'),
          ],
        },
      ],
    },
    {
      id: 'test',
      name: 'Test',
      duration: '4 weeks',
      color: '#2f9e76',
      blocks: [
        {
          kind: 'split',
          title: 'Refined by real users',
          body: 'Moderated sessions, demos and surveys with managers, HR and employees exposed unclear navigation and busy data. We sharpened hierarchy, simplified cards and validated the result before handoff.',
          image: img('testing', 850, 832, 'Initial version compared with the refined dashboard', 'First version → refined dashboard'),
          flip: true,
        },
      ],
    },
    {
      id: 'launch',
      name: 'Launch',
      color: '#d65555',
      blocks: [
        { kind: 'quote', text: 'Months of research, design and testing became a real SaaS product — TrackPilots.ai launched to help businesses work smarter and more transparently.' },
        {
          kind: 'gallery',
          layout: 'event',
          images: [
            img('launch-1', 1560, 1024, 'The team on stage at the launch event', 'The team'),
            img('launch-3', 908, 1012, 'Presenting “Our First SaaS Product”', 'On stage'),
            img('launch-2', 572, 1024, 'TrackPilots.ai mugs raised together', 'Cheers'),
            img('launch-4', 1576, 1028, 'Attendees with launch goodies', 'Launch day'),
            img('launch-5', 1576, 1040, 'The launch audience', 'The audience'),
          ],
        },
      ],
    },
  ],
}
