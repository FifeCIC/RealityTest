import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createExportPayload,
  createInitialState,
  getCurrentView,
  parseStoredState,
  recordAnswer,
  undoLastAnswer,
} from './state.js';

const firstAnswer = {
  subject: 's1',
  factor: 'truthful',
  answer: 'yes',
  at: '2026-12-07T12:00:00.000Z',
};

test('valid saved progress resumes the same deck', () => {
  const state = { factorId: 'truthful', index: 1, answers: [firstAnswer] };

  assert.deepEqual(parseStoredState(JSON.stringify(state)), { state, notice: '' });
  assert.equal(getCurrentView(state), 'deck');
});

test('malformed saved progress is rejected with a visible notice', () => {
  const result = parseStoredState('{not json');

  assert.deepEqual(result.state, createInitialState());
  assert.match(result.notice, /could not be read/i);
});

test('answering advances exactly one figure and undo restores it', () => {
  const next = recordAnswer(createInitialState('truthful'), firstAnswer);

  assert.equal(next.index, 1);
  assert.deepEqual(next.answers, [firstAnswer]);
  assert.deepEqual(undoLastAnswer(next), createInitialState('truthful'));
});

test('export keeps the established schema and sample threshold', () => {
  const payload = createExportPayload(
    { ...createInitialState('truthful'), index: 1, answers: [firstAnswer] },
    '2026-12-07T12:01:00.000Z',
  );

  assert.equal(payload.schema, 'pp.factor-deck/v1');
  assert.equal(payload.minSampleForAggregate, 30);
  assert.equal(payload.factor, 'truthful');
  assert.deepEqual(payload.answers, [firstAnswer]);
});

test('answering a different factor is refused', () => {
  assert.throws(
    () => recordAnswer(createInitialState('truthful'), { ...firstAnswer, factor: 'corrupt' }),
    /current deck/,
  );
});
