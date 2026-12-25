import type { Strings } from './tr';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export const en: Strings = {
  units: { second: 's', minute: 'min', hour: 'h' },
  tabs: {
    study: 'Study',
    archive: 'Mistakes',
    report: 'Report',
  },
  study: {
    title: 'Study',
    noSubject: 'No subject selected',
    noSubjectHint: 'Choose a subject and topic before you start',
    change: 'Change',
    choose: 'Choose',
    changeA11y: 'Change subject and topic',
    start: 'Start',
    today: 'Today',
    todaySummary: (duration, questions) => `${duration} · ${plural(questions, 'question', 'questions')}`,
    emptyToday: 'No sessions yet today. Tap Start and your first record will show up here.',
    questionCount: (n) => plural(n, 'question', 'questions'),
    topicStudy: 'Topic study',
    noResult: 'No result yet',
    edit: 'Edit',
    editHint: 'Tap to fix the result and time',
  },
  picker: {
    subject: 'Subject',
    topic: 'Topic',
    noSubjects: 'No subjects yet. Type your first one and add it.',
    topicOptional: 'Choosing a topic is optional.',
    newSubject: 'New subject',
    newTopic: 'New topic',
    placeholder: 'Type a new one',
    addSubject: 'Add subject',
    addTopic: 'Add topic',
  },
  archive: {
    title: 'Mistakes',
  },
  report: {
    title: 'Report',
  },
  common: {
    underConstruction: 'This section is under construction.',
    comingSoonTitle: 'Coming soon',
    comingSoonBody: 'The session screen comes in the next step.',
    ok: 'OK',
    close: 'Close',
    errorTitle: 'Something went wrong',
    loadError: 'Could not open your subjects. Try again.',
    saveError: 'Could not save. Try again.',
  },
};
