/**
 * FAQ answers are always in the server HTML. Closed accordions drop the
 * answer from the DOM, so schema and visible text would not match.
 */
export function VisibleFaq({
  items,
  className = "",
  questionClassName = "",
  answerClassName = "",
  linkPhrase,
}: {
  items: { q: string; a: string }[];
  className?: string;
  questionClassName?: string;
  answerClassName?: string;
  linkPhrase?: { phrase: string; href: string; onlyWhen: string };
}) {
  return (
    <div className={className}>
      {items.map((item) => (
        <article
          key={item.q}
          id={item.q === "How do I get a bonus entry?" ? "bonus-faq" : undefined}
          className="border-b border-current/15 py-6"
        >
          <h3 className={questionClassName}>{item.q}</h3>
          <p className={answerClassName}>
            {linkPhrase && item.a.includes(linkPhrase.onlyWhen) ? (
              <LinkedPhrase text={item.a} phrase={linkPhrase.phrase} href={linkPhrase.href} />
            ) : (
              item.a
            )}
          </p>
        </article>
      ))}
    </div>
  );
}

function LinkedPhrase({ text, phrase, href }: { text: string; phrase: string; href: string }) {
  const parts = text.split(phrase);
  return parts.map((part, index) => (
    <span key={index}>
      {part}
      {index < parts.length - 1 ? (
        <a href={href} className="underline">
          {phrase}
        </a>
      ) : null}
    </span>
  ));
}
