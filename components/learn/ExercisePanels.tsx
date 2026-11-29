"use client";

import { useId, useState, type DragEvent } from "react";
import type { Exercise, OrderExercise, RewriteExercise, ScenarioQuestion, SpotMistakeExercise } from "@/lib/learn-map";

const BUTTON =
  "rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-white/15 transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 aria-disabled:opacity-40";

export function ExercisePanels({ exercises }: { exercises: Exercise[] }) {
  if (exercises.length === 0) return null;
  return (
    <div className="space-y-6">
      <h3 className="text-sm font-semibold text-white">Practice</h3>
      {exercises.map((exercise) => {
        switch (exercise.kind) {
          case "rewrite":
            return <RewritePanel key={exercise.id} exercise={exercise} />;
          case "spot-mistake":
            return <SpotMistakePanel key={exercise.id} exercise={exercise} />;
          case "order":
            return <OrderPanel key={exercise.id} exercise={exercise} />;
        }
      })}
    </div>
  );
}

function RewritePanel({ exercise }: { exercise: RewriteExercise }) {
  const [draft, setDraft] = useState("");
  const [revealed, setRevealed] = useState(false);
  const textId = `rewrite-${exercise.id}`;
  return (
    <section aria-labelledby={`${textId}-title`} className="space-y-2">
      <h4 id={`${textId}-title`} className="text-sm font-semibold text-slate-100">{exercise.title}</h4>
      <p className="text-sm text-slate-300">{exercise.prompt}</p>
      <blockquote className="rounded-lg bg-white/5 p-3 text-sm text-slate-200 ring-1 ring-white/10">{exercise.weakText}</blockquote>
      <label htmlFor={textId} className="sr-only">Your rewrite</label>
      <textarea
        id={textId}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        rows={4}
        className="w-full rounded-xl bg-slate-950/60 p-3 text-sm text-slate-100 ring-1 ring-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
        placeholder="Write your version here"
      />
      <button type="button" onClick={() => setRevealed((v) => !v)} aria-expanded={revealed} className={`${BUTTON} text-cyan-200`}>
        {revealed ? "Hide example rewrite" : "Reveal example rewrite"}
      </button>
      {revealed && (
        <p className="rounded-lg bg-emerald-400/10 p-3 text-sm text-emerald-200 ring-1 ring-emerald-400/30">{exercise.answerKey}</p>
      )}
    </section>
  );
}

function SpotMistakePanel({ exercise }: { exercise: SpotMistakeExercise }) {
  const [picked, setPicked] = useState<number | null>(null);
  const groupName = `spot-${exercise.id}`;
  const answered = picked !== null;
  const correct = answered && exercise.choices[picked].correct;
  return (
    <section aria-labelledby={`${groupName}-title`} className="space-y-2">
      <h4 id={`${groupName}-title`} className="text-sm font-semibold text-slate-100">{exercise.title}</h4>
      <p className="text-sm text-slate-300">{exercise.prompt}</p>
      <p className="text-xs text-slate-400">
        <code className="font-mono text-cyan-300">{exercise.file}</code>
      </p>
      <pre className="overflow-x-auto rounded-xl bg-slate-950/70 p-4 text-xs leading-relaxed text-slate-200 ring-1 ring-white/10">
        <code>{exercise.code}</code>
      </pre>
      <fieldset disabled={answered} className="space-y-2">
        <legend className="sr-only">Which line is wrong?</legend>
        {exercise.choices.map((choice, i) => (
          <label key={choice.text} className="flex cursor-pointer items-start gap-2 text-sm text-slate-300 has-[:disabled]:cursor-default">
            <input
              type="radio"
              name={groupName}
              checked={picked === i}
              onChange={() => setPicked(i)}
              className="mt-1 accent-cyan-400"
            />
            <span>{choice.text}</span>
          </label>
        ))}
      </fieldset>
      {answered && (
        <p role="status" className={`text-sm ${correct ? "text-emerald-300" : "text-amber-300"}`}>
          <span className="font-semibold">{correct ? "Correct." : "Not quite."}</span> {exercise.explanation}
        </p>
      )}
    </section>
  );
}

function OrderPanel({ exercise }: { exercise: OrderExercise }) {
  const [order, setOrder] = useState<string[]>(exercise.items);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [checked, setChecked] = useState<null | boolean>(null);
  const [message, setMessage] = useState("");
  const headingId = `order-${exercise.id}-title`;

  const move = (from: number, to: number) => {
    if (to < 0 || to >= order.length) return;
    const next = [...order];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    setOrder(next);
    setChecked(null);
    setMessage(`${item} moved to position ${to + 1} of ${next.length}.`);
  };

  const check = () => {
    const ok = order.every((item, i) => item === exercise.answerKey[i]);
    setChecked(ok);
    setMessage(ok ? "Correct order." : "Not the right order yet. Keep adjusting.");
  };

  const onDrop = (e: DragEvent<HTMLLIElement>, to: number) => {
    e.preventDefault();
    if (dragIndex !== null) move(dragIndex, to);
    setDragIndex(null);
  };

  return (
    <section aria-labelledby={headingId} className="space-y-2">
      <h4 id={headingId} className="text-sm font-semibold text-slate-100">{exercise.title}</h4>
      <p className="text-sm text-slate-300">{exercise.prompt}</p>
      <ol className="space-y-2">
        {order.map((item, i) => (
          <li
            key={item}
            draggable
            onDragStart={() => setDragIndex(i)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => onDrop(e, i)}
            className="flex items-center gap-2 rounded-xl bg-white/5 p-3 text-sm text-slate-200 ring-1 ring-white/10"
          >
            <span className="flex-1">{i + 1}. {item}</span>
            <button type="button" onClick={() => move(i, i - 1)} aria-disabled={i === 0} aria-label={`Move ${item} up`} className={BUTTON}>↑</button>
            <button type="button" onClick={() => move(i, i + 1)} aria-disabled={i === order.length - 1} aria-label={`Move ${item} down`} className={BUTTON}>↓</button>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={check} className={`${BUTTON} text-cyan-200`}>Check order</button>
        <p role="status" aria-live="polite" className={`text-sm ${checked ? "text-emerald-300" : "text-amber-300"}`}>{message}</p>
      </div>
    </section>
  );
}

export function ScenarioPanel({ scenario }: { scenario: ScenarioQuestion }) {
  const [picked, setPicked] = useState<number | null>(null);
  const groupName = useId();
  return (
    <section className="space-y-2">
      <p className="rounded-lg bg-white/5 p-3 text-sm text-slate-300 ring-1 ring-white/10">{scenario.scenario}</p>
      <fieldset disabled={picked !== null} className="space-y-2">
        <legend className="text-sm font-medium text-slate-200">{scenario.question}</legend>
        {scenario.choices.map((choice, i) => (
          <label key={choice.text} className="flex cursor-pointer items-start gap-2 text-sm text-slate-300 has-[:disabled]:cursor-default">
            <input type="radio" name={groupName} checked={picked === i} onChange={() => setPicked(i)} className="mt-1 accent-cyan-400" />
            <span>{choice.text}</span>
          </label>
        ))}
      </fieldset>
      {picked !== null && (
        <p role="status" className={`text-sm ${scenario.choices[picked].correct ? "text-emerald-300" : "text-amber-300"}`}>
          {scenario.choices[picked].feedback}
        </p>
      )}
      <p className="text-xs text-slate-400">
        Source:{" "}
        <a href={scenario.source.url} target="_blank" rel="noopener noreferrer" className="text-cyan-300 underline-offset-4 hover:underline">
          {scenario.source.label}
        </a>
      </p>
    </section>
  );
}
