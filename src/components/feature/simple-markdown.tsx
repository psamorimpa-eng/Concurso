/**
 * Renderizador minimalista e seguro para o conteúdo dos guias públicos.
 * Suporta apenas: títulos (## e ###), listas (-) e parágrafos. Não usa
 * dangerouslySetInnerHTML — todo texto passa pelo escapamento padrão do React.
 */
export function SimpleMarkdown({ content }: { content: string }) {
  const blocks = content.trim().split(/\n{2,}/);

  return (
    <div className="space-y-4 text-sm leading-relaxed text-foreground/90">
      {blocks.map((block, i) => {
        const trimmed = block.trim();

        if (trimmed.startsWith("### ")) {
          return (
            <h3 key={i} className="text-lg font-semibold">
              {trimmed.slice(4)}
            </h3>
          );
        }
        if (trimmed.startsWith("## ")) {
          return (
            <h2 key={i} className="text-xl font-semibold">
              {trimmed.slice(3)}
            </h2>
          );
        }
        if (trimmed.split("\n").every((line) => line.trim().startsWith("- "))) {
          const items = trimmed.split("\n").map((line) => line.trim().slice(2));
          return (
            <ul key={i} className="list-disc space-y-1 pl-5">
              {items.map((item, j) => (
                <li key={j}>{item}</li>
              ))}
            </ul>
          );
        }
        return <p key={i}>{trimmed}</p>;
      })}
    </div>
  );
}
