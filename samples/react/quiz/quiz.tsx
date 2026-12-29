/** @jsxImportSource react */
/** A quiz for children: one thing on the screen at a time, large, and with the words and not only a color. */
import {
  AppLayout,
  Button,
  Card,
  ChoiceCard,
  Choices,
  Heading,
  Muted,
  Notice,
  Progress,
  Rating,
  Stack,
} from '@najimu/ui/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

import { useTexts } from '../shown';
import { QUESTIONS, QUIZ_TEXTS, RIGHT, type Answer, type Question } from './questions';

const ANSWERS = ['a', 'b', 'c'] as const;

/** The focus goes to the new heading, so that a screen reader starts there. Not when the page opens. */
function FocusedHeading({ skip, children }: { skip: boolean; children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const skipRef = useRef(skip);
  useEffect(() => {
    if (!skipRef.current) ref.current?.focus();
  }, []);
  return (
    <Heading level={1} ref={ref} tabIndex={-1}>
      {children}
    </Heading>
  );
}

type AskProps = {
  question: Question;
  first: boolean;
  last: boolean;
  onNext: (wasRight: boolean) => void;
};

function Ask({ question, first, last, onNext }: AskProps) {
  const t = useTexts(QUIZ_TEXTS);
  const [answer, setAnswer] = useState<Answer>();
  const [checked, setChecked] = useState(false);
  const [missing, setMissing] = useState(false);
  const isRight = answer === question.right;
  return (
    <Stack gap="xl">
      <FocusedHeading skip={first}>{question.ask}</FocusedHeading>
      <Choices role="radiogroup" label={question.ask}>
        {ANSWERS.map((id) => (
          <ChoiceCard
            key={id}
            type="radio"
            name="answer"
            title={question.answers[id]}
            checked={answer === id}
            disabled={checked ? answer !== id : false}
            onChange={() => {
              if (!checked) setAnswer(id);
              setMissing(false);
            }}
          />
        ))}
      </Choices>
      <div role="status">
        {checked ? (
          <Notice
            tone={isRight ? 'success' : 'warning'}
            title={isRight ? t.right : t.wrong(question.answers[question.right])}
          >
            {question.why}
          </Notice>
        ) : missing ? (
          <Notice>{t.choose}</Notice>
        ) : null}
      </div>
      <Button
        emphasis="strong"
        size="l"
        onClick={() => {
          if (checked) onNext(isRight);
          else if (answer === undefined) setMissing(true);
          else setChecked(true);
        }}
      >
        {checked ? (last ? t.finish : t.next) : t.check}
      </Button>
    </Stack>
  );
}

function Result({ right, onAgain }: { right: number; onAgain: () => void }) {
  const t = useTexts(QUIZ_TEXTS);
  return (
    <Card>
      <Stack gap="xl">
        <FocusedHeading skip={false}>{t.done}</FocusedHeading>
        <Rating label={t.stars} value={right} max={RIGHT.length} readOnly size="l" />
        <p>{right === RIGHT.length ? t.perfect : t.score(right, RIGHT.length)}</p>
        <Button emphasis="strong" size="l" onClick={onAgain}>
          {t.again}
        </Button>
      </Stack>
    </Card>
  );
}

export function Quiz() {
  const t = useTexts(QUIZ_TEXTS);
  const questions = useTexts(QUESTIONS);
  const [round, setRound] = useState(0);
  const [results, setResults] = useState<readonly boolean[]>([]);
  const at = results.length;
  const text = questions[at];
  const right = RIGHT[at];
  return (
    <AppLayout title={t.title} width="m">
      <Stack gap="xl">
        <Progress
          label={t.progress}
          value={at}
          max={RIGHT.length}
          text={t.of(Math.min(at + 1, RIGHT.length), RIGHT.length)}
        />
        {text === undefined || right === undefined ? (
          <Result
            right={results.filter(Boolean).length}
            onAgain={() => {
              setResults([]);
              setRound((now) => now + 1);
            }}
          />
        ) : (
          <Ask
            key={`${String(round)}-${String(at)}`}
            question={{ ...text, right }}
            first={round === 0 && at === 0}
            last={at === RIGHT.length - 1}
            onNext={(wasRight) => setResults((all) => [...all, wasRight])}
          />
        )}
        <Muted>{t.made}</Muted>
      </Stack>
    </AppLayout>
  );
}
