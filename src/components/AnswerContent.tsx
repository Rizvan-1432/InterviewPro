import type { ReactNode } from 'react';

type AnswerContentProps = {
  text: string;
  className?: string;
};

type Part =
  | { kind: 'text'; value: string }
  | { kind: 'inline'; value: string }
  | { kind: 'block'; value: string };

const TECH_WORDS = new Set([
  'git', 'commit', 'branch', 'merge', 'rebase', 'push', 'pull', 'clone', 'fetch',
  'let', 'const', 'var', 'async', 'await', 'promise', 'callback', 'closure',
  'flex', 'grid', 'margin', 'padding', 'border', 'display', 'viewport', 'index',
  'docker', 'kubernetes', 'postgres', 'postgresql', 'redis', 'kafka', 'rabbitmq',
  'react', 'vue', 'angular', 'svelte', 'typescript', 'javascript', 'html', 'css',
  'npm', 'node', 'express', 'nestjs', 'vite', 'webpack', 'babel', 'eslint',
  'sql', 'join', 'vacuum', 'transaction', 'replica', 'shard', 'cache', 'cdn',
]);

/** Латинские фрагменты, CSS-значения и явные `кавычки` / ```блоки``` */
const SNIPPET_RE =
  /```(?:[\w-]+)?\n?([\s\S]*?)```|`([^`]+)`|(\b[a-z][\w-]*\s*:\s*[^,;.\s][^,;.]{0,40})|(\bO\([^)]+\))|(\b\d+(?:\.\d+)?(?:px|rem|em|fr|vh|dvh|ms|s|%)\b)|(\b@[\w-]+(?:\([^)]*\))?)|(\b\$:?[\w-]+)|(\b[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*\([^)]*\))|(\b[A-Za-z][A-Za-z0-9_$#./:-]*[A-Za-z0-9_$#]|\b[A-Z]{2,})\b/g;

function parseParts(source: string): Part[] {
  const parts: Part[] = [];
  const fenceRe = /```(?:[\w-]+)?\n?([\s\S]*?)```|`([^`]+)`/g;
  let last = 0;
  let match: RegExpExecArray | null;

  while ((match = fenceRe.exec(source)) !== null) {
    if (match.index > last) {
      parts.push({ kind: 'text', value: source.slice(last, match.index) });
    }
    if (match[1] !== undefined) {
      parts.push({ kind: 'block', value: match[1].trimEnd() });
    } else if (match[2] !== undefined) {
      parts.push({ kind: 'inline', value: match[2] });
    }
    last = fenceRe.lastIndex;
  }

  if (last < source.length) {
    parts.push({ kind: 'text', value: source.slice(last) });
  }

  return parts.length > 0 ? parts : [{ kind: 'text', value: source }];
}

function isCodeSnippet(raw: string): boolean {
  const token = raw.trim();
  if (token.length < 2) return false;
  if (!/[A-Za-z_$@#:0-9]/.test(token)) return false;

  if (token.includes(':') || token.includes('(') || token.includes('@') || token.includes('$')) {
    return true;
  }
  if (/^[A-Z]{2,}$/.test(token)) return true;
  if (/^use[A-Z]/.test(token)) return true;
  if (/[._-]/.test(token)) return true;
  if (/[a-z][A-Z]/.test(token)) return true;
  if (TECH_WORDS.has(token.toLowerCase())) return true;
  if (/^[A-Z][a-z]+(?:[A-Z][a-z0-9]+)+$/.test(token)) return true;

  return /^[a-z][a-z0-9]*$/i.test(token) && token.length >= 3;
}

function renderTextChunk(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  let i = 0;
  const re = new RegExp(SNIPPET_RE.source, SNIPPET_RE.flags);

  while ((match = re.exec(text)) !== null) {
    const hit = match[0].trim();
    if (!hit || !isCodeSnippet(hit)) {
      if (match.index >= last) {
        re.lastIndex = match.index + 1;
      }
      continue;
    }
    if (match.index > last) {
      nodes.push(
        <span key={`${keyPrefix}-t-${i++}`} className="answer-content__text">
          {text.slice(last, match.index)}
        </span>,
      );
    }
    nodes.push(
      <code key={`${keyPrefix}-c-${i++}`} className="answer-code answer-code--inline">
        {hit}
      </code>,
    );
    last = match.index + match[0].length;
  }

  if (last < text.length) {
    nodes.push(
      <span key={`${keyPrefix}-t-${i}`} className="answer-content__text">
        {text.slice(last)}
      </span>,
    );
  }

  if (nodes.length === 0) {
    nodes.push(
      <span key={`${keyPrefix}-all`} className="answer-content__text">
        {text}
      </span>,
    );
  }

  return nodes;
}

export function AnswerContent({ text, className }: AnswerContentProps) {
  const parts = parseParts(text);

  return (
    <div className={className ? `answer-content ${className}` : 'answer-content'}>
      {parts.map((part, index) => {
        if (part.kind === 'inline') {
          return (
            <code key={`in-${index}`} className="answer-code answer-code--inline">
              {part.value}
            </code>
          );
        }
        if (part.kind === 'block') {
          return (
            <pre key={`blk-${index}`} className="answer-code answer-code--block">
              <code>{part.value}</code>
            </pre>
          );
        }
        return (
          <p key={`txt-${index}`} className="answer-content__p">
            {renderTextChunk(part.value, `p-${index}`)}
          </p>
        );
      })}
    </div>
  );
}