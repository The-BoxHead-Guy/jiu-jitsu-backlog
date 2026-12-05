import type { ReactNode } from "react";

import { parseNoteLines } from "./lib/note-lines";

function renderInline(text: string): ReactNode[] {
  return text.split(/(\*\*.+?\*\*)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

export function ClassNoteBody({ body }: { body: string }) {
  const lines = parseNoteLines(body);
  if (lines.length === 0) {
    return <p className="class-note-body__empty">Sin contenido todavía.</p>;
  }

  const blocks: ReactNode[] = [];
  let index = 0;
  while (index < lines.length) {
    const line = lines[index]!;
    if (line.kind === "paragraph") {
      blocks.push(<p key={index}>{renderInline(line.text)}</p>);
      index += 1;
      continue;
    }

    const items = [];
    while (index < lines.length && lines[index]!.kind === line.kind) {
      const current = lines[index]!;
      if (items.length > 0 && current.blockStart) break;
      items.push(current);
      index += 1;
    }
    const entries = items.map((item, itemIndex) => (
      <li key={itemIndex}>{renderInline(item.text)}</li>
    ));
    blocks.push(
      line.kind === "bullet" ? (
        <ul key={`b-${index}`}>{entries}</ul>
      ) : (
        <ol key={`o-${index}`}>{entries}</ol>
      ),
    );
  }

  return <div className="note-prose">{blocks}</div>;
}
