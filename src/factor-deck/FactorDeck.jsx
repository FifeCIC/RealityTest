import React, { useEffect, useRef, useState } from 'react';
import {
  createExportPayload,
  createInitialState,
  FACTORS,
  getCurrentView,
  MIN_SAMPLE,
  parseStoredState,
  recordAnswer,
  STORE_KEY,
  SUBJECTS,
  undoLastAnswer,
} from './state.js';

const SWIPE_THRESHOLD = 90;

function readSavedState() {
  try {
    return parseStoredState(window.localStorage.getItem(STORE_KEY));
  } catch {
    return {
      state: createInitialState(),
      notice: 'Browser storage is unavailable. Progress will be lost when this page closes.',
    };
  }
}

function FactorPicker({ onChoose }) {
  return (
    <section className="panel" aria-labelledby="factor-h">
      <h2 id="factor-h">What are you judging?</h2>
      <p className="hint">
        One factor per deck. A figure is never scored on several things at once,
        because the answers would stop being comparable.
      </p>
      <ul className="factors">
        {FACTORS.map((factor) => (
          <li key={factor.id}>
            <button className="factor-btn" type="button" onClick={() => onChoose(factor.id)}>
              <strong>{factor.name}</strong>
              <span>{factor.note}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function FigureCard({ subject, factor, cardRef, leaving, dragPreview, handlers }) {
  const cardStyle = leaving
    ? { transform: leaving.transform, opacity: 0 }
    : dragPreview
      ? {
          transform: `translate(${dragPreview.dx}px, ${dragPreview.dy * 0.15}px) rotate(${dragPreview.dx / 22}deg)`,
          transition: 'none',
        }
      : undefined;

  return (
    <div className="stage">
      <article
        ref={cardRef}
        className="card"
        data-leaving={leaving ? '' : undefined}
        tabIndex={0}
        aria-describedby="factorQuestion"
        aria-label="Current figure card. Use the buttons below, or arrow keys."
        style={cardStyle}
        onPointerDown={handlers.onPointerDown}
        onPointerMove={handlers.onPointerMove}
        onPointerUp={handlers.onPointerEnd}
        onPointerCancel={handlers.onPointerEnd}
        onLostPointerCapture={handlers.onPointerEnd}
      >
        <span className="stamp stamp-yes" style={{ opacity: dragPreview?.dx > 0 ? Math.min(Math.abs(dragPreview.dx) / SWIPE_THRESHOLD, 1) : 0 }}>Fits</span>
        <span className="stamp stamp-no" style={{ opacity: dragPreview?.dx < 0 ? Math.min(Math.abs(dragPreview.dx) / SWIPE_THRESHOLD, 1) : 0 }}>Does not fit</span>
        <div>
          <div className="avatar" aria-hidden="true">{subject.initials}</div>
          <div className="subject">
            <h3>{subject.name}</h3>
            <p>{subject.meta}</p>
          </div>
        </div>
        <div className="factor-line">
          <span className="hint">Does this fit?</span><br />
          <b id="factorQuestion">{factor.question}</b>
        </div>
      </article>
    </div>
  );
}

function AnswerControls({ busy, onAnswer, onUndo, onRestart }) {
  return (
    <>
      <div className="actions" role="group" aria-label="Answer">
        <button className="btn btn-no" type="button" disabled={busy} onClick={() => onAnswer('no')}>No &nbsp;←</button>
        <button className="btn btn-skip" type="button" disabled={busy} onClick={() => onAnswer('skip')}>Can&apos;t judge &nbsp;↓</button>
        <button className="btn btn-yes" type="button" disabled={busy} onClick={() => onAnswer('yes')}>Yes &nbsp;→</button>
      </div>
      <div className="toolbar">
        <button className="link-btn" type="button" disabled={busy} onClick={onUndo}>Undo last</button>
        <button className="link-btn" type="button" disabled={busy} onClick={onRestart}>Start again</button>
      </div>
      <p className="hint" style={{ marginTop: '.4rem' }}>
        Drag the card, or use the buttons. Keyboard: ← no · ↓ can&apos;t judge · → yes.
      </p>
    </>
  );
}

function AnswerSummary({ state, headingRef, onRestart, onDownload }) {
  const factor = FACTORS.find(({ id }) => id === state.factorId);
  const counts = state.answers.reduce(
    (total, answer) => ({ ...total, [answer.answer]: total[answer.answer] + 1 }),
    { yes: 0, no: 0, skip: 0 },
  );

  return (
    <section className="panel summary" aria-labelledby="done-h">
      <h2 id="done-h" ref={headingRef} tabIndex="-1">Your answers</h2>
      <p>
        These are <strong>your</strong> answers on {factor?.name || '—'}.
        Nobody else&apos;s are shown, and they are not stored on a server.
      </p>
      <ul>
        {state.answers.map((answer, index) => {
          const subject = SUBJECTS.find(({ id }) => id === answer.subject);
          const verdict = answer.answer === 'yes'
            ? 'Fits'
            : answer.answer === 'no'
              ? 'Does not fit'
              : 'Couldn’t judge';
          return <li key={`${answer.subject}-${index}`}>{subject?.name || answer.subject} — {verdict}</li>;
        })}
        {!state.answers.length && <li>No answers on this factor yet.</li>}
      </ul>
      <p className="gate">
        <strong>No aggregate is shown.</strong> A figure&apos;s combined result appears only at {MIN_SAMPLE}+ answers
        <em> per figure, per factor</em>, and never as a published verdict on a named person — only as a
        distribution with its denominator. Below that, a percentage is noise wearing a number.
      </p>
      <div className="toolbar">
        <button className="btn" type="button" onClick={onDownload}>Download my answers (JSON)</button>
        <button className="btn" type="button" onClick={onRestart}>Judge another factor</button>
      </div>
      <p className="hint">Finished: {counts.yes} fits, {counts.no} does not fit, {counts.skip} could not judge.</p>
    </section>
  );
}

/**
 * Factor Deck — a React island inside the static Reality Test page.
 * The surrounding HTML keeps the explanation and metadata crawlable; this
 * component owns only the one-factor, one-figure interaction.
 */
export default function FactorDeck() {
  const [loaded] = useState(readSavedState);
  const [state, setState] = useState(loaded.state);
  const [storageNotice, setStorageNotice] = useState(loaded.notice);
  const [announcement, setAnnouncement] = useState('');
  const [busy, setBusy] = useState(false);
  const [leaving, setLeaving] = useState(null);
  const [dragPreview, setDragPreview] = useState(null);
  const cardRef = useRef(null);
  const doneHeadingRef = useRef(null);
  const dragRef = useRef(null);
  const busyRef = useRef(false);
  const timerRef = useRef(null);
  const view = getCurrentView(state);

  useEffect(() => {
    if (view === 'deck') cardRef.current?.focus();
    if (view === 'done') doneHeadingRef.current?.focus();
  }, [view, state.index]);

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
  }, []);

  function persist(nextState) {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(nextState));
      setStorageNotice('');
    } catch {
      setStorageNotice('Browser storage is unavailable. Progress will be lost when this page closes.');
    }
  }

  function chooseFactor(factorId) {
    const nextState = createInitialState(factorId);
    setState(nextState);
    persist(nextState);
    setAnnouncement('Factor selected. Your first figure is ready.');
  }

  function answer(value) {
    if (busyRef.current) return;
    const subject = SUBJECTS[state.index];
    if (!subject || !state.factorId) return;

    busyRef.current = true;
    setBusy(true);
    setLeaving({
      transform: value === 'yes'
        ? 'translateX(120%) rotate(8deg)'
        : value === 'no'
          ? 'translateX(-120%) rotate(-8deg)'
          : 'translateY(60%)',
    });

    const record = {
      subject: subject.id,
      factor: state.factorId,
      answer: value,
      at: new Date().toISOString(),
    };
    const label = value === 'yes' ? 'Fits' : value === 'no' ? 'Does not fit' : 'Can’t judge';

    timerRef.current = window.setTimeout(() => {
      const nextState = recordAnswer(state, record);
      setState(nextState);
      persist(nextState);
      setLeaving(null);
      setDragPreview(null);
      setBusy(false);
      busyRef.current = false;
      setAnnouncement(
        nextState.index < SUBJECTS.length
          ? `${label} recorded. Next figure.`
          : `${label} recorded. That was the last card.`,
      );
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220);
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      answer('yes');
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      answer('no');
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      answer('skip');
    }
  }

  function handlePointerDown(event) {
    if (busyRef.current || (event.button !== 0 && event.pointerType === 'mouse')) return;
    dragRef.current = { x: event.clientX, y: event.clientY, dx: 0, dy: 0 };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event) {
    if (!dragRef.current || busyRef.current) return;
    const dx = event.clientX - dragRef.current.x;
    const dy = event.clientY - dragRef.current.y;
    dragRef.current = { ...dragRef.current, dx, dy };
    setDragPreview({ dx, dy });
  }

  function handlePointerEnd() {
    if (!dragRef.current) return;
    const { dx } = dragRef.current;
    dragRef.current = null;
    setDragPreview(null);
    if (dx > SWIPE_THRESHOLD) answer('yes');
    else if (dx < -SWIPE_THRESHOLD) answer('no');
  }

  function undo() {
    if (!state.answers.length) {
      setAnnouncement('Nothing to undo.');
      return;
    }
    const nextState = undoLastAnswer(state);
    setState(nextState);
    persist(nextState);
    setAnnouncement('Last answer removed.');
  }

  function restart() {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
    busyRef.current = false;
    setBusy(false);
    setLeaving(null);
    setDragPreview(null);
    dragRef.current = null;
    const nextState = createInitialState();
    setState(nextState);
    persist(nextState);
    setAnnouncement('Started again. Choose a factor.');
  }

  function downloadAnswers() {
    const payload = createExportPayload(state);
    const objectUrl = URL.createObjectURL(
      new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }),
    );
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = `factor-deck-${state.factorId || 'answers'}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 0);
  }

  const factor = FACTORS.find(({ id }) => id === state.factorId);
  const subject = SUBJECTS[state.index];

  return (
    <>
      {storageNotice && <p className="gate" role="alert">{storageNotice}</p>}
      {view === 'factor' && <FactorPicker onChoose={chooseFactor} />}
      {view === 'deck' && (
        <section aria-labelledby="deck-h" onKeyDown={handleKeyDown}>
          <div className="deck-head">
            <div>
              <h2 id="deck-h" style={{ fontSize: '1.15rem', margin: 0 }}>Judging: {factor.name}</h2>
              <p className="hint" style={{ margin: '.15rem 0 0' }}>{factor.note}</p>
            </div>
            <span className="chip">{state.index + 1} of {SUBJECTS.length}</span>
          </div>
          <div
            className="progress"
            role="progressbar"
            aria-label="Deck progress"
            aria-valuemin="0"
            aria-valuemax={SUBJECTS.length}
            aria-valuenow={state.index}
          >
            <i style={{ width: `${(state.index / SUBJECTS.length) * 100}%` }} />
          </div>
          <FigureCard
            subject={subject}
            factor={factor}
            cardRef={cardRef}
            leaving={leaving}
            dragPreview={dragPreview}
            handlers={{
              onPointerDown: handlePointerDown,
              onPointerMove: handlePointerMove,
              onPointerEnd: handlePointerEnd,
            }}
          />
          <AnswerControls busy={busy} onAnswer={answer} onUndo={undo} onRestart={restart} />
        </section>
      )}
      {view === 'done' && (
        <AnswerSummary
          state={state}
          headingRef={doneHeadingRef}
          onRestart={restart}
          onDownload={downloadAnswers}
        />
      )}
      <p className="sr-only" role="status" aria-live="polite">{announcement}</p>
    </>
  );
}
