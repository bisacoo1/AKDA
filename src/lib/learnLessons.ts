export type Lesson = {
  id: string;
  title: string;
  summary: string;
  category: string;
  detail: string;
  studyExample: {
    before: string;
    after: string;
    note: string;
  };
  prompt: string;
  acceptedAnswers: string[];
  hint: string;
  explanation: string;
  points: number;
};

export type Stage = {
  id: string;
  level: string;
  title: string;
  description: string;
  lessons: Lesson[];
};

export const stages: Stage[] = [
  {
    id: 'b1',
    level: 'B1 / INTERMEDIATE',
    title: 'Time and tense control',
    description: 'Choose tenses for real timelines and catch spelling slips.',
    lessons: [
      {
        id: 'b1-present-perfect',
        title: 'Past simple or present perfect?',
        summary: 'Match the tense to the time expression.',
        category: 'B1 TENSES',
        detail: 'Use the past simple with a finished time expression such as "last Friday." Use the present perfect when the time period is unfinished or not specified. First decide whether the time period is over; then choose the tense that matches it.',
        studyExample: {
          before: 'We have opened the gallery last April.',
          after: 'We opened the gallery last April.',
          note: '"Last April" is a finished time, so the past simple is the natural choice.',
        },
        prompt: 'I have sent the proposal to the client last Friday.',
        acceptedAnswers: ['I sent the proposal to the client last Friday.'],
        hint: 'The sentence names a finished time in the past.',
        explanation: '"Last Friday" is finished, so use the past simple "sent."',
        points: 20,
      },
      {
        id: 'b1-narrative-tenses',
        title: 'Tell a story with past tenses',
        summary: 'Show an action in progress and an event that interrupts it.',
        category: 'B1 NARRATIVE TENSES',
        detail: 'Use the past continuous to set the scene for an action already in progress. Use the past simple for a shorter event that happens during it. The two tenses help readers see which action is the background and which one moves the story forward.',
        studyExample: {
          before: 'I cooked dinner when the guests arrived.',
          after: 'I was cooking dinner when the guests arrived.',
          note: 'Cooking was already in progress; the guests arriving was the shorter event.',
        },
        prompt: 'At 8 p.m. yesterday, I read the report when the alarm rang.',
        acceptedAnswers: ['At 8 p.m. yesterday, I was reading the report when the alarm rang.'],
        hint: 'The reading was already in progress when the alarm rang.',
        explanation: 'The past continuous "was reading" sets the scene; "rang" is the interrupting event.',
        points: 20,
      },
      {
        id: 'b1-spelling',
        title: 'Spot the spelling slips',
        summary: 'Correct two words that are easy to miss.',
        category: 'AKDA SPELLING BOOST',
        detail: 'Tense is not the only thing to check when editing. Some common words are easy to miss because their spelling does not match the way they sound. Read the whole sentence once for meaning, then scan carefully for familiar spelling traps.',
        studyExample: {
          before: 'The adress definately looks familiar.',
          after: 'The address definitely looks familiar.',
          note: '"Address" has two d letters, and "definitely" contains "finite."',
        },
        prompt: 'I definately sent the seperate files last Friday.',
        acceptedAnswers: ['I definitely sent the separate files last Friday.'],
        hint: 'Check the middle of both misspelled words.',
        explanation: 'The correct spellings are "definitely" and "separate."',
        points: 20,
      },
    ],
  },
  {
    id: 'b2',
    level: 'B2 / UPPER-INTERMEDIATE',
    title: 'Link ideas with precision',
    description: 'Use complex conditions, reporting, and deduction.',
    lessons: [
      {
        id: 'b2-mixed-conditional',
        title: 'Connect a past choice to now',
        summary: 'Use a mixed conditional for a present result.',
        category: 'B2 MIXED CONDITIONALS',
        detail: 'A mixed conditional connects an unreal past condition to a present result. Use the past perfect in the if-clause and "would" plus a base verb for the result. The if-clause answers what did not happen; the main clause describes how things are now.',
        studyExample: {
          before: 'If I had taken the internship, I would have worked in Berlin now.',
          after: 'If I had taken the internship, I would work in Berlin now.',
          note: 'The missed choice is in the past, but the result is about the present.',
        },
        prompt: 'If Dana had taken the transfer, she would have lived in Paris now.',
        acceptedAnswers: ['If Dana had taken the transfer, she would live in Paris now.'],
        hint: 'The result is true now, not at a past time.',
        explanation: 'The past choice uses "had taken"; its present result uses "would live."',
        points: 30,
      },
      {
        id: 'b2-reporting-passive',
        title: 'Report what people believe',
        summary: 'Turn a reporting sentence into a passive structure.',
        category: 'B2 REPORTING PASSIVES',
        detail: 'Reporting passives let you focus on the person or thing being described instead of who holds the opinion. For a belief about an earlier event, use "is believed to have been" followed by the past participle.',
        studyExample: {
          before: 'People say the sculpture was created in 1890.',
          after: 'The sculpture is said to have been created in 1890.',
          note: '"To have been created" shows that the creation happened before the present report.',
        },
        prompt: 'People believe the painting was stolen in 1998.',
        acceptedAnswers: [
          'The painting is believed to have been stolen in 1998.',
          'It is believed that the painting was stolen in 1998.',
        ],
        hint: 'Try starting with "The painting..." and use a perfect infinitive for the earlier event.',
        explanation: 'The reporting passive places the painting first and uses "to have been stolen" for the past event.',
        points: 30,
      },
      {
        id: 'b2-past-deduction',
        title: 'Make a deduction about the past',
        summary: 'Choose a modal form for a likely past event.',
        category: 'B2 MODAL DEDUCTION',
        detail: 'Use "must have" plus a past participle when clues make you almost certain that something happened. This is a deduction, not an obligation: it describes what you think is true about the past.',
        studyExample: {
          before: 'The kitchen smells wonderful; Dad must cook dinner already.',
          after: 'The kitchen smells wonderful; Dad must have cooked dinner already.',
          note: '"Must have cooked" is a confident guess about an action that has already happened.',
        },
        prompt: 'The lights are off, so the family must leave already.',
        acceptedAnswers: ['The lights are off, so the family must have left already.'],
        hint: 'The sentence makes a conclusion about an action that has already happened.',
        explanation: '"Must have left" expresses a strong deduction about the past.',
        points: 30,
      },
    ],
  },
  {
    id: 'c1',
    level: 'C1 / ADVANCED',
    title: 'Shape advanced sentences',
    description: 'Master formal structures and compact clauses.',
    lessons: [
      {
        id: 'c1-subjunctive',
        title: 'Use the subjunctive in a recommendation',
        summary: 'Choose the formal verb form after a recommendation.',
        category: 'C1 SUBJUNCTIVE',
        detail: 'After expressions such as "recommend that" or "insist that," formal English can use the base form of the verb. This subjunctive form stays the same even when the subject is singular.',
        studyExample: {
          before: 'The board insisted that the report is revised before release.',
          after: 'The board insisted that the report be revised before release.',
          note: 'The base form "be" follows "insisted that" in this formal recommendation.',
        },
        prompt: 'The committee recommended that each applicant submits two references.',
        acceptedAnswers: [
          'The committee recommended that each applicant submit two references.',
        ],
        hint: 'After "recommended that," use the base form of the verb.',
        explanation: 'The subjunctive uses "submit," not "submits," after "recommended that."',
        points: 40,
      },
      {
        id: 'c1-participle-clause',
        title: 'Attach a participle clause clearly',
        summary: 'Keep the implied subject of the opening clause clear.',
        category: 'C1 PARTICIPLE CLAUSES',
        detail: 'An opening participle clause leaves its subject unstated. The reader assumes it is the subject of the main clause, so make sure the same person or thing performs both actions.',
        studyExample: {
          before: 'After completing the survey, the responses were analyzed by the team.',
          after: 'After completing the survey, the team analyzed the responses.',
          note: 'The team completed the survey and analyzed the responses, so the subject is clear.',
        },
        prompt: 'Having reviewed the data, the final summary was written by the researcher.',
        acceptedAnswers: [
          'Having reviewed the data, the researcher wrote the final summary.',
          'After reviewing the data, the researcher wrote the final summary.',
        ],
        hint: 'Who reviewed the data? Make that person the subject of the main clause.',
        explanation: 'The researcher now performs both actions, so the opening clause is attached clearly.',
        points: 40,
      },
      {
        id: 'c1-inversion',
        title: 'Use inversion for emphasis',
        summary: 'Reorder the auxiliary after a limiting adverb.',
        category: 'C1 ADVANCED WORD ORDER',
        detail: 'When a restrictive or negative expression such as "rarely" or "only after" begins a sentence, put the auxiliary before the subject. If there is no auxiliary, add "do," "does," or "did" and keep the main verb in its base form.',
        studyExample: {
          before: 'Only after the meeting ended, we understood the decision.',
          after: 'Only after the meeting ended did we understand the decision.',
          note: '"Only after..." moves to the front, so "did" comes before the subject "we."',
        },
        prompt: 'Rarely we encounter such a persuasive argument.',
        acceptedAnswers: ['Rarely do we encounter such a persuasive argument.'],
        hint: 'Move an auxiliary before the subject after the opening word "Rarely."',
        explanation: 'The auxiliary "do" comes before "we" after the fronted adverb "Rarely."',
        points: 40,
      },
    ],
  },
];

export const allLessons = stages.flatMap((stage) => stage.lessons);
export const lessonIds = new Set(allLessons.map((lesson) => lesson.id));
export const maxPoints = allLessons.reduce((total, lesson) => total + lesson.points, 0);

export function findLesson(lessonId: string) {
  return allLessons.find((lesson) => lesson.id === lessonId);
}

export function findLessonStage(lessonId: string) {
  return stages.find((stage) => stage.lessons.some((lesson) => lesson.id === lessonId));
}

export function normalizeAnswer(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[.!?]+$/, '');
}
