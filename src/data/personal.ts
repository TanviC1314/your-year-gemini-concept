import type { Achievement, Profile } from '../types'

/**
 * Built only from details the person provided. No months, counts, completed
 * tasks or conversations are filled in beyond what those details say.
 */
const detail = (text: string) => [{ kind: 'detail' as const, text }]

const achievements: Achievement[] = [
  {
    id: 'msc',
    title: 'Completed your MSc with First Class Honours',
    what: 'You completed an MSc in Computer Science (Data Analytics) at University of Galway in 2026, with First Class Honours (1:1).',
    why: 'A finished postgraduate degree with the highest classification is a result you can point to for years.',
    month: null,
    category: 'Academic',
    status: 'completed',
    evidence: detail('Completed MSc Computer Science (Data Analytics) at University of Galway in 2026 with First Class Honours (1:1).'),
  },
  {
    id: 'move',
    title: 'Built a new chapter in Ireland',
    what: 'You moved from Mumbai to Ireland for postgraduate study.',
    why: 'Starting a degree in a new country asks for planning, independence and nerve, all before the coursework begins.',
    month: null,
    category: 'Personal',
    status: 'completed',
    evidence: detail('Moved from Mumbai to Ireland for postgraduate studies.'),
  },
  {
    id: 'stack',
    title: 'Built across the whole stack',
    what: 'You built projects using React, Python, FastAPI, SQL, PostgreSQL and APIs.',
    why: 'Easy to read as a list of tools. It means you have built with the interface, the server and the database.',
    month: null,
    category: 'Project',
    status: 'completed',
    overlooked: true,
    evidence: detail('Built projects using React, Python, FastAPI, SQL, PostgreSQL and APIs.'),
  },
  {
    id: 'backend',
    title: 'Worked on full-stack and backend projects',
    what: 'You worked on full-stack and backend development projects.',
    why: 'Project work shows how you apply what you study, which is what engineering teams ask about.',
    month: null,
    category: 'Project',
    status: 'completed',
    evidence: detail('Worked on full-stack and backend development projects.'),
  },
  {
    id: 'balance',
    title: 'Kept study, projects and work moving together',
    what: 'You balanced postgraduate studies, technical projects and part-time work.',
    why: 'This rarely gets written down as an achievement, yet it takes steady effort and honest prioritising.',
    month: null,
    category: 'Personal',
    status: 'completed',
    overlooked: true,
    evidence: detail('Balanced postgraduate studies, technical projects and part-time work.'),
  },
  {
    id: 'search',
    title: 'Exploring graduate software engineering roles',
    what: 'You have been exploring graduate software engineering opportunities.',
    why: 'The search is still open. It counts as effort in motion, not as an achievement yet.',
    month: null,
    category: 'Career',
    status: 'ongoing',
    evidence: detail('Explored graduate software engineering opportunities.'),
  },
  {
    id: 'learning',
    title: 'Continuing to develop technical skills',
    what: 'You have continued developing your technical skills.',
    why: 'Ongoing learning feeds the next chapter, whatever role it leads to.',
    month: null,
    category: 'Skills',
    status: 'ongoing',
    evidence: detail('Continued developing technical skills.'),
  },
]

export const personalProfile: Profile = {
  id: 'personal',
  name: 'Tanvi',
  switcherLabel: 'Tanvi · provided details',
  notice: 'Built from background details Tanvi provided. Roadmap items are suggestions, not things already done.',
  achievements,
  skills: [
    { name: 'Data analytics', note: 'Your MSc specialisation' },
    { name: 'Python', note: 'Used in your projects' },
    { name: 'FastAPI', note: 'Used in your projects' },
    { name: 'React', note: 'Used in your projects' },
    { name: 'SQL', note: 'Used in your projects' },
    { name: 'PostgreSQL', note: 'Used in your projects' },
    { name: 'APIs', note: 'Used in your projects' },
  ],
  themes: [
    { label: 'A new country', note: 'Mumbai to Ireland' },
    { label: 'Learning by building', note: 'Full-stack and backend projects' },
    { label: 'Many things at once', note: 'Study, projects and part-time work' },
    { label: 'What comes next', note: 'Graduate software engineering' },
  ],
  goals: [
    {
      id: 'g-study',
      earlier: 'Study for a postgraduate degree in Ireland',
      later: 'MSc completed with First Class Honours',
      reached: true,
      achievementId: 'msc',
    },
    {
      id: 'g-build',
      earlier: 'Build practical software skills',
      later: 'Projects built with React, Python, FastAPI and PostgreSQL',
      reached: true,
      achievementId: 'stack',
    },
    {
      id: 'g-role',
      earlier: 'Start out in software engineering',
      later: 'Still exploring graduate opportunities',
      reached: false,
      achievementId: 'search',
    },
  ],
  challenges: [
    {
      id: 'c-new',
      challenge: 'Studying in a new country',
      progress: 'You completed the degree you moved for.',
      achievementId: 'msc',
    },
    {
      id: 'c-balance',
      challenge: 'Fitting in study, projects and part-time work',
      progress: 'You kept all three moving and built projects alongside the degree.',
      achievementId: 'balance',
    },
  ],
  plans: {
    Career: [
      {
        title: 'Land a graduate or junior software engineering role',
        basis: 'You are exploring graduate software engineering opportunities.',
        milestones: [
          { month: 1, text: 'Tailor your CV and portfolio to backend and full-stack roles' },
          { month: 2, text: 'Run a steady application routine with a simple tracker' },
          { month: 3, text: 'Complete three mock technical interviews' },
          { month: 4, text: 'Review the responses and adjust where you apply' },
        ],
        weekly: ['Send 5 tailored applications', 'Solve 3 coding problems', 'Reach out to 2 people in roles you like'],
        daily: ['Spend 30 minutes on one coding or interview question'],
      },
      {
        title: 'Get interview-ready for software roles',
        basis: 'You have project work to talk about and are looking at graduate roles.',
        milestones: [
          { month: 1, text: 'Revise core data structures and algorithms' },
          { month: 2, text: 'Practise designing a small API end to end' },
          { month: 3, text: 'Prepare five short stories about your projects' },
        ],
        weekly: ['One timed coding session', 'One mock interview or recorded answer', 'Attend or watch one tech talk'],
        daily: ['Explain one technical idea out loud for 10 minutes'],
      },
    ],
    Fitness: [
      {
        title: 'Keep a consistent exercise routine',
        basis: 'A suggestion for next year. No fitness activity is recorded here.',
        milestones: [
          { month: 1, text: 'Two sessions a week for four weeks' },
          { month: 3, text: 'Three sessions a week' },
          { month: 5, text: 'Try a new class or a 5 km walk or run' },
        ],
        weekly: ['Two or three 30-minute sessions', 'Choose your session days every Sunday'],
        daily: ['A 10-minute walk or stretch'],
      },
      {
        title: 'Walk your way into a routine',
        basis: 'A gentler suggestion for busy weeks of studying or job searching.',
        milestones: [
          { month: 1, text: 'Walk three times a week' },
          { month: 4, text: 'Complete one longer weekend walk' },
        ],
        weekly: ['Three 30-minute walks', 'One short strength session at home'],
        daily: ['Step outside for 10 minutes'],
      },
    ],
    Education: [
      {
        title: 'Deepen your backend and AI development skills',
        basis: 'You have built with Python, FastAPI and PostgreSQL.',
        milestones: [
          { month: 1, text: 'Add tests and authentication to one API' },
          { month: 2, text: 'Deploy an API with a PostgreSQL database' },
          { month: 3, text: 'Build a small feature that uses an AI model API' },
          { month: 4, text: 'Write up what you learned' },
        ],
        weekly: ['Two focused 90-minute build sessions', 'Read one section of official documentation properly'],
        daily: ['Make one small, committed improvement'],
      },
      {
        title: 'Turn your data analytics degree into a portfolio piece',
        basis: 'Your MSc specialised in Data Analytics.',
        milestones: [
          { month: 1, text: 'Pick a public dataset and a question' },
          { month: 2, text: 'Build the pipeline and analysis' },
          { month: 3, text: 'Publish it with a short explanation' },
        ],
        weekly: ['One analysis session', 'Practise a set of SQL questions'],
        daily: ['Write one query or chart'],
      },
    ],
    Languages: [
      {
        title: 'Explore Irish and practise speaking it',
        basis: 'A suggestion for life in Ireland. Nothing here says you have started.',
        milestones: [
          { month: 1, text: 'Find a beginner Irish class nearby or online' },
          { month: 2, text: 'Attend your first class' },
          { month: 4, text: 'Introduce yourself in Irish for one minute' },
          { month: 6, text: 'Join a conversation group' },
        ],
        weekly: ['Attend one class', 'Practise speaking for 20 minutes'],
        daily: ['Learn 3 phrases and say them aloud'],
      },
      {
        title: 'Pick up everyday Irish, a few phrases at a time',
        basis: 'A lighter suggestion if a class does not fit yet.',
        milestones: [
          { month: 1, text: 'Learn greetings and introductions' },
          { month: 3, text: 'Try a taster session or language event' },
        ],
        weekly: ['One short lesson', 'Say your phrases to someone or record them'],
        daily: ['Five minutes of listening or practice'],
      },
    ],
    Personal: [
      {
        title: 'See more of the country you moved to',
        basis: 'Suggested because you moved to Ireland. Swap it for something you care about.',
        milestones: [
          { month: 2, text: 'Make a list of five places you want to see' },
          { month: 5, text: 'Take one day trip' },
          { month: 8, text: 'Plan a weekend away' },
        ],
        weekly: ['Do one thing that is not study, work or applications'],
        daily: ['Note one good moment from the day'],
      },
      {
        title: 'Make room for a hobby',
        basis: 'A suggestion to balance a busy year. Add the hobby you have in mind.',
        milestones: [
          { month: 1, text: 'Choose one hobby to try' },
          { month: 3, text: 'Finish or share one small thing from it' },
        ],
        weekly: ['One unhurried hour on the hobby'],
        daily: ['Ten minutes offline before bed'],
      },
    ],
  },
}
