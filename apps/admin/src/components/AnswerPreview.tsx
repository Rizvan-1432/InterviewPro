type AnswerPreviewProps = {
  title: string;
  answer: string;
};

type Part =
  | { kind: 'text'; value: string }
  | { kind: 'inline'; value: string }
  | { kind: 'block'; value: string };

function parseParts(source: string): Part[] {
  const parts: Part[] = [];
  const fenceRe = /```(?:[\w-]+)?\n?([\s\S]*?)```|`([^`]+)`/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = fenceRe.exec(source)) !== null) {
    if (match.index > last) parts.push({ kind: 'text', value: source.slice(last, match.index) });
    if (match[1] !== undefined) parts.push({ kind: 'block', value: match[1].trimEnd() });
    else if (match[2] !== undefined) parts.push({ kind: 'inline', value: match[2] });
    last = fenceRe.lastIndex;
  }
  if (last < source.length) parts.push({ kind: 'text', value: source.slice(last) });
  return parts.length > 0 ? parts : [{ kind: 'text', value: source }];
}

function PreviewBody({ text }: { text: string }) {
  return (
    <div className="answer-preview__body">
      {parseParts(text).map((part, index) => {
        if (part.kind === 'block') {
          return (
            <pre key={index} className="answer-preview__block">
              <code>{part.value}</code>
            </pre>
          );
        }
        if (part.kind === 'inline') {
          return (
            <code key={index} className="answer-preview__inline">
              {part.value}
            </code>
          );
        }
        return (
          <p key={index} className="answer-preview__p">
            {part.value}
          </p>
        );
      })}
    </div>
  );
}

export function AnswerPreview({ title, answer }: AnswerPreviewProps) {
  return (
    <section className="answer-preview" aria-label="Предпросмотр вопроса">
      <h3 className="answer-preview__title">Предпросмотр</h3>
      <PreviewBody text={title || 'Заголовок появится здесь'} />
      <PreviewBody text={answer || 'Ответ появится здесь'} />
    </section>
  );
}
