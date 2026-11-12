import type { ReactNode } from "react";

// A small Markdown renderer for vault entries: headings, paragraphs, lists,
// quotes, bold / italic / code and links. It builds React elements (no innerHTML),
// so the content can't inject markup or scripts.

type Block =
  | { type: "heading"; level: 1 | 2 | 3; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "quote"; text: string }
  | { type: "rule" };

function parseBlocks(source: string): Block[] {
  const blocks: Block[] = [];
  let paragraph: string[] = [];

  const flush = () => {
    if (paragraph.length) blocks.push({ type: "paragraph", text: paragraph.join(" ") });
    paragraph = [];
  };

  for (const rawLine of source.replace(/\r\n/g, "\n").split("\n")) {
    const line = rawLine.trimEnd();
    const heading = /^\s*(#{1,6})\s+(.*)$/.exec(line);
    const bullet = /^\s*[-*•]\s+(.*)$/.exec(line);
    const numbered = /^\s*\d+[.)]\s+(.*)$/.exec(line);
    const quote = /^\s*>\s?(.*)$/.exec(line);

    if (!line.trim()) {
      flush();
    } else if (/^\s*(-{3,}|\*{3,}|_{3,}|={3,})\s*$/.test(line)) {
      flush();
      blocks.push({ type: "rule" });
    } else if (heading) {
      flush();
      blocks.push({ type: "heading", level: Math.min(heading[1].length, 3) as 1 | 2 | 3, text: heading[2] });
    } else if (bullet || numbered) {
      flush();
      const ordered = Boolean(numbered);
      const text = (bullet ?? numbered)![1];
      const last = blocks[blocks.length - 1];
      if (last?.type === "list" && last.ordered === ordered) last.items.push(text);
      else blocks.push({ type: "list", ordered, items: [text] });
    } else if (quote) {
      flush();
      blocks.push({ type: "quote", text: quote[1] });
    } else {
      paragraph.push(line.trim());
    }
  }
  flush();
  return blocks;
}

const INLINE =
  /(\*\*[^*]+\*\*|__[^_]+__|\[[^\]]+\]\((?:https?:\/\/[^)\s]+)\)|https?:\/\/[^\s<]+[^<.,:;"')\]\s]|`[^`]+`|\*[^*\s][^*]*\*|_[^_\s][^_]*_)/g;

function renderInline(text: string): ReactNode[] {
  return text.split(INLINE).map((part, index) => {
    if (!part) return null;
    if ((part.startsWith("**") && part.endsWith("**")) || (part.startsWith("__") && part.endsWith("__"))) {
      return (
        <strong key={index} className="font-semibold text-fg">
          {renderInline(part.slice(2, -2))}
        </strong>
      );
    }
    const link = /^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/.exec(part);
    if (link) {
      return (
        <a key={index} href={link[2]} target="_blank" rel="noopener noreferrer" className="text-accent-text underline underline-offset-2">
          {link[1]}
        </a>
      );
    }
    if (/^https?:\/\//.test(part)) {
      return (
        <a key={index} href={part} target="_blank" rel="noopener noreferrer" className="break-all text-accent-text underline underline-offset-2">
          {part}
        </a>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={index} className="rounded-md bg-surface-2 px-1.5 py-0.5 text-[0.9em]">
          {part.slice(1, -1)}
        </code>
      );
    }
    if ((part.startsWith("*") && part.endsWith("*")) || (part.startsWith("_") && part.endsWith("_"))) {
      return <em key={index}>{renderInline(part.slice(1, -1))}</em>;
    }
    return part;
  });
}

export default function Markdown({ source }: { source: string }) {
  return (
    <div className="flex flex-col gap-4 text-[15px] leading-[24px] text-fg-soft">
      {parseBlocks(source).map((block, index) => {
        switch (block.type) {
          case "heading":
            return block.level === 1 ? (
              <h2 key={index} className="type-title mt-2 text-fg">
                {renderInline(block.text)}
              </h2>
            ) : (
              <h3 key={index} className={`mt-1 font-display font-bold text-fg ${block.level === 2 ? "text-lg" : "text-base"}`}>
                {renderInline(block.text)}
              </h3>
            );
          case "list": {
            const ListTag = block.ordered ? "ol" : "ul";
            return (
              <ListTag key={index} className={`flex flex-col gap-1.5 pl-5 ${block.ordered ? "list-decimal" : "list-disc"} marker:text-fg-3`}>
                {block.items.map((item, itemIndex) => (
                  <li key={itemIndex} className="pl-1">
                    {renderInline(item)}
                  </li>
                ))}
              </ListTag>
            );
          }
          case "quote":
            return (
              <blockquote key={index} className="rounded-field bg-surface px-4 py-3 text-fg-2">
                {renderInline(block.text)}
              </blockquote>
            );
          case "rule":
            return <hr key={index} className="border-line" />;
          default:
            return <p key={index}>{renderInline(block.text)}</p>;
        }
      })}
    </div>
  );
}

/** Plain text for previews ("**1. Set Clear Goals**" → "1. Set Clear Goals"). */
export function stripMarkdown(source: string): string {
  return source
    .replace(/\r\n/g, "\n")
    .replace(/^\s*(#{1,6}|>|[-*•]|\d+[.)])\s+/gm, "")
    .replace(/^\s*(-{3,}|\*{3,}|_{3,}|={3,})\s*$/gm, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/(\*\*|__|`)/g, "")
    .replace(/(^|\s)[*_]([^*_\s][^*_]*)[*_]/g, "$1$2")
    .replace(/\s+/g, " ")
    .trim();
}
