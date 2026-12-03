import type { Achievement, Category, Profile, Status } from '../types'

/** A wholly invented person, to show the feature works for someone else. */
function item(
  id: string,
  month: number,
  category: Category,
  status: Status,
  title: string,
  what: string,
  why: string,
  quote: string,
  extra: Partial<Achievement> = {},
): Achievement {
  return { id, month, category, status, title, what, why, evidence: [{ kind: 'sample', text: quote }], ...extra }
}

const achievements: Achievement[] = [
  item('talk', 2, 'Career', 'completed', 'Gave your first team presentation',
    'You presented your work to your team after rehearsing it with Gemini.',
    'You did it even though you said you were nervous.',
    '“It’s done. My voice shook at the start but they asked good questions.”', { overlooked: true }),
  item('course', 3, 'Academic', 'completed', 'Finished a data visualisation course',
    'You completed an online course and applied it to a chart at work.',
    'Finishing a course alongside a job takes follow-through.',
    '“Submitted the last assignment tonight. Can you check my final chart?”'),
  item('dinner', 4, 'Personal', 'completed', 'Cooked dinner for friends',
    'You planned and cooked a three-course dinner for the first time.',
    'A small win you never mentioned again, and a real one.',
    '“Everyone had seconds. I can’t believe the risotto worked.”', { overlooked: true }),
  item('garden', 5, 'Project', 'completed', 'Launched a website for a community garden',
    'You built and published a volunteer site with a planting calendar.',
    'Other people now use something you made.',
    '“The garden site is live and the volunteers have the link.”'),
  item('run', 6, 'Personal', 'completed', 'Ran your first 5 km',
    'You finished a 5 km run after building up over several weeks.',
    'You kept going after a slow start.',
    '“5 km without stopping this morning!”'),
  item('support', 7, 'Personal', 'completed', 'Asked for support in a busy stretch',
    'You spoke to someone you trust about pressure at work.',
    'Asking for help is easy to overlook and hard to do.',
    '“I finally told my manager I was overloaded.”', { sensitive: true, overlooked: true }),
  item('bug', 9, 'Skills', 'completed', 'Solved a bug that had blocked you for a week',
    'You traced a date-handling error and fixed it yourself.',
    'You stayed with a problem and learned how to debug it.',
    '“Found it. The timezone was wrong the whole time.”', { overlooked: true }),
  item('portfolio', 10, 'Career', 'ongoing', 'Putting together a design portfolio',
    'You started collecting case studies, and two are drafted.',
    'Underway, not finished, so it is not counted yet.',
    '“Here is my second case study draft. Two more to go.”'),
  item('spanish', 11, 'Skills', 'planned', 'Take a Spanish course',
    'You said you want to join a Spanish class next year.',
    'An intention, kept separate from what you have done.',
    '“I’d love to take a Spanish class next year.”'),
]

export const sampleProfile: Profile = {
  id: 'sample',
  name: 'Sam',
  switcherLabel: 'Sam · illustrative sample',
  notice: 'Sam is invented. Every achievement and conversation quote in this profile is illustrative.',
  achievements,
  skills: [
    { name: 'Data visualisation', note: 'Learned through a course' },
    { name: 'Presenting', note: 'Practised for a team talk' },
    { name: 'Web publishing', note: 'Applied to the garden site' },
    { name: 'Debugging', note: 'Improved on a week-long bug' },
    { name: 'Running', note: 'Built up to 5 km' },
  ],
  themes: [
    { label: 'Showing your work', note: 'A talk, a site, a portfolio' },
    { label: 'Steady practice', note: 'Running and coursework' },
    { label: 'Looking after people', note: 'A garden site and a dinner' },
  ],
  goals: [
    { id: 'g-speak', earlier: '“I want to be less scared of presenting.” (February)', later: 'Presented to your team', reached: true, achievementId: 'talk' },
    { id: 'g-run', earlier: '“Maybe I could run 5 km by summer.” (March)', later: 'Ran 5 km in June', reached: true, achievementId: 'run' },
    { id: 'g-folio', earlier: '“I need a portfolio by the end of the year.” (May)', later: 'Two case studies drafted', reached: false, achievementId: 'portfolio' },
  ],
  challenges: [
    { id: 'c-nerves', challenge: 'Nerves about speaking up', progress: 'Rehearsed, then presented to your team.', achievementId: 'talk' },
    { id: 'c-bug', challenge: 'A bug that stalled you for a week', progress: 'Traced it to a timezone error and fixed it.', achievementId: 'bug' },
  ],
  plans: {
    Career: [
      {
        title: 'Finish your portfolio and apply for design work',
        basis: 'Your portfolio is underway with two case studies drafted.',
        milestones: [
          { month: 1, text: 'Finish the third and fourth case studies' },
          { month: 2, text: 'Get feedback from two people' },
          { month: 3, text: 'Send your first applications' },
        ],
        weekly: ['One portfolio session', 'Message one person in design'],
        daily: ['Improve one paragraph or screen'],
      },
      {
        title: 'Take on a design task at your current job',
        basis: 'You have presented and shipped work this year.',
        milestones: [
          { month: 1, text: 'Ask your manager for a design task' },
          { month: 3, text: 'Share the result with your team' },
        ],
        weekly: ['One hour on the task'],
        daily: ['Note one thing users struggle with'],
      },
    ],
    Fitness: [
      {
        title: 'Build from 5 km to 10 km',
        basis: 'You ran your first 5 km in June.',
        milestones: [
          { month: 2, text: 'Run 5 km comfortably twice a week' },
          { month: 4, text: 'Reach 8 km' },
          { month: 6, text: 'Run 10 km' },
        ],
        weekly: ['Two easy runs', 'One longer run'],
        daily: ['Five minutes of stretching'],
      },
      {
        title: 'Keep running enjoyable',
        basis: 'A gentler option that builds on your 5 km.',
        milestones: [{ month: 3, text: 'Join a weekend group run' }],
        weekly: ['Two relaxed 5 km runs'],
        daily: ['A short walk'],
      },
    ],
    Education: [
      {
        title: 'Go further with data visualisation',
        basis: 'You finished a course and used it at work.',
        milestones: [
          { month: 2, text: 'Build an interactive chart' },
          { month: 4, text: 'Publish one visual story' },
        ],
        weekly: ['One practice chart'],
        daily: ['Study one good chart'],
      },
      {
        title: 'Learn accessible web design',
        basis: 'You published a site other people use.',
        milestones: [{ month: 2, text: 'Audit the garden site and fix what you find' }],
        weekly: ['Read one accessibility guide'],
        daily: ['Check one screen with the keyboard only'],
      },
    ],
    Languages: [
      {
        title: 'Take the Spanish class you mentioned',
        basis: 'In November you said you want to join a Spanish class.',
        milestones: [
          { month: 1, text: 'Enrol in a beginner class' },
          { month: 4, text: 'Hold a five-minute conversation' },
        ],
        weekly: ['Attend class', 'Practise speaking for 20 minutes'],
        daily: ['Review 5 words'],
      },
      {
        title: 'Start Spanish with a speaking partner',
        basis: 'An option if class times do not suit.',
        milestones: [{ month: 2, text: 'Find a language exchange partner' }],
        weekly: ['One 30-minute exchange'],
        daily: ['Listen to Spanish for 5 minutes'],
      },
    ],
    Personal: [
      {
        title: 'Host a dinner every other month',
        basis: 'You cooked for friends in April and it went well.',
        milestones: [
          { month: 2, text: 'Host the first one' },
          { month: 6, text: 'Try a cuisine you have never cooked' },
        ],
        weekly: ['Try one new recipe'],
        daily: ['Message one friend'],
      },
      {
        title: 'Spend more time in the community garden',
        basis: 'You built the garden’s website.',
        milestones: [{ month: 3, text: 'Volunteer for the spring planting' }],
        weekly: ['One visit'],
        daily: ['Ten minutes outdoors'],
      },
    ],
  },
}
