import { Fragment } from 'react';

/**
 * Renders editable text: {word} becomes a highlighted span, a new line becomes <br>.
 * Text is never injected as HTML.
 */
export default function RichText({ text, highlightClass = 'text-primary-container' }: { text: string; highlightClass?: string }) {
  return text.split(/(\{[^}]*\})/g).map((part, i) => {
    if (part.startsWith('{') && part.endsWith('}')) {
      return (
        <span key={i} className={highlightClass}>
          {part.slice(1, -1)}
        </span>
      );
    }
    const lines = part.split('\n');
    return (
      <Fragment key={i}>
        {lines.map((line, j) => (
          <Fragment key={j}>
            {line}
            {j < lines.length - 1 && <br />}
          </Fragment>
        ))}
      </Fragment>
    );
  });
}
