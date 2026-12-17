export const FACTORS = [
  {
    id: 'truthful',
    name: 'Truthful',
    note: 'Judged on statements that could be checked against a record.',
    question: 'Do they tell the truth when the truth is checkable?',
  },
  {
    id: 'corrupt',
    name: 'Corrupt',
    note: 'An opinion. Nothing here is a finding about a real person.',
    question: 'Do they use public office for private gain?',
  },
  {
    id: 'public',
    name: 'Acts in the public interest',
    note: 'Judged on outcomes, not on stated intentions.',
    question: 'Do their decisions serve the public, not the connected?',
  },
  {
    id: 'ownsup',
    name: 'Owns up when wrong',
    note: 'Judged on what happens after a documented error.',
    question: 'Do they correct themselves, or repeat the claim?',
  },
];

export const SUBJECTS = [
  { id: 's1', name: 'Minister of State — Education', meta: 'Placeholder subject · held office 2019–2024', initials: 'ME' },
  { id: 's2', name: 'Backbench MP — North constituency', meta: 'Placeholder subject · third term', initials: 'BM' },
  { id: 's3', name: 'Party spokesperson — Treasury', meta: 'Placeholder subject · opposition front bench', initials: 'TS' },
  { id: 's4', name: 'Peer — appointed 2016', meta: 'Placeholder subject · sits on a select committee', initials: 'PR' },
  { id: 's5', name: 'Chief executive — public body', meta: 'Placeholder subject · appointed by ministers', initials: 'CE' },
  { id: 's6', name: 'Elected mayor — city region', meta: 'Placeholder subject · second term', initials: 'EM' },
  { id: 's7', name: 'Business owner — media group', meta: 'Placeholder subject · owns three national titles', initials: 'BO' },
  { id: 's8', name: 'Former minister — resigned 2023', meta: 'Placeholder subject · now writes a column', initials: 'FM' },
];

export const STORE_KEY = 'pp.factordeck.v1';
export const MIN_SAMPLE = 30;

const FACTOR_IDS = new Set(FACTORS.map(({ id }) => id));
const SUBJECT_IDS = new Set(SUBJECTS.map(({ id }) => id));
const ANSWER_VALUES = new Set(['yes', 'no', 'skip']);

export function createInitialState(factorId = null) {
  return { factorId, index: 0, answers: [] };
}

function isValidState(value) {
  if (
    !value ||
    typeof value !== 'object' ||
    !Number.isInteger(value.index) ||
    !Array.isArray(value.answers) ||
    value.index !== value.answers.length ||
    value.index < 0 ||
    value.index > SUBJECTS.length
  ) {
    return false;
  }

  if (value.factorId === null) {
    return value.index === 0;
  }

  if (!FACTOR_IDS.has(value.factorId)) {
    return false;
  }

  return value.answers.every((answer) =>
    answer &&
    SUBJECT_IDS.has(answer.subject) &&
    answer.factor === value.factorId &&
    ANSWER_VALUES.has(answer.answer) &&
    typeof answer.at === 'string'
  );
}

export function parseStoredState(raw) {
  if (raw === null) {
    return { state: createInitialState(), notice: '' };
  }

  try {
    const value = JSON.parse(raw);
    if (isValidState(value)) {
      return {
        state: { factorId: value.factorId, index: value.index, answers: value.answers },
        notice: '',
      };
    }
  } catch {
    return {
      state: createInitialState(),
      notice: 'Saved progress could not be read. Choose a factor to start a new deck.',
    };
  }

  return {
    state: createInitialState(),
    notice: 'Saved progress was incomplete or invalid. Choose a factor to start a new deck.',
  };
}

export function getCurrentView(state) {
  if (!state.factorId) return 'factor';
  return state.index >= SUBJECTS.length ? 'done' : 'deck';
}

export function recordAnswer(state, answer) {
  if (
    !state.factorId ||
    state.index >= SUBJECTS.length ||
    answer.factor !== state.factorId ||
    !SUBJECT_IDS.has(answer.subject) ||
    !ANSWER_VALUES.has(answer.answer)
  ) {
    throw new Error('Cannot record an answer outside the current deck.');
  }

  return {
    ...state,
    index: state.index + 1,
    answers: [...state.answers, answer],
  };
}

export function undoLastAnswer(state) {
  if (!state.answers.length) return state;

  return {
    ...state,
    index: Math.max(0, state.index - 1),
    answers: state.answers.slice(0, -1),
  };
}

export function createExportPayload(state, exportedAt = new Date().toISOString()) {
  return {
    schema: 'pp.factor-deck/v1',
    exportedAt,
    minSampleForAggregate: MIN_SAMPLE,
    factor: state.factorId,
    answers: state.answers,
  };
}
