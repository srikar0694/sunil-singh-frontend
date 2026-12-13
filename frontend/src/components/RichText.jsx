/** Plain text from the editor: a blank line starts a paragraph, a single line break stays, *text* is bold. */
export const RichText = ({ text, className }) =>
  String(text || '').trim().split(/\n\s*\n/).map((para, i) => (
    <p key={i} className={className}>
      {para.split('\n').map((line, j) => (
        <span key={j}>
          {j > 0 && <br />}
          {line.split(/(\*[^*\n]+\*)/).map((part, k) => (/^\*[^*]+\*$/.test(part) ? <strong key={k}>{part.slice(1, -1)}</strong> : part))}
        </span>
      ))}
    </p>
  ));

