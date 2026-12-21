import React from 'react';

/**
 * Normalizes common LaTeX tokens into crisp, mobile-friendly Unicode math/chem text
 * so students never see raw `\rightarrow`, `\cdot`, `$...$`, or `\\text{...}`.
 */
function normalizeMathTokens(raw: string): string {
  let s = raw;
  // Remove stray double backslashes inside LaTeX strings
  s = s.replace(/\\text\{([^}]*)\}/g, '$1');
  s = s.replace(/\\mathrm\{([^}]*)\}/g, '$1');
  s = s.replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '($1)/($2)');
  s = s.replace(/\\stackrel\{([^}]*)\}\{\\rightleftharpoons\}/g, '⇌ ($1)');
  s = s.replace(/\\xrightarrow\{([^}]*)\}/g, '→ ($1)');
  s = s.replace(/\\rightleftharpoons/g, '⇌');
  s = s.replace(/\\Leftrightarrow/g, '⇔');
  s = s.replace(/\\Rightarrow/g, '⇒');
  s = s.replace(/\\rightarrow/g, '→');
  s = s.replace(/\\to\b/g, '→');
  s = s.replace(/\\cdot/g, '·');
  s = s.replace(/\\times/g, '×');
  s = s.replace(/\\div/g, '÷');
  s = s.replace(/\\pm/g, '±');
  s = s.replace(/\\leq|\\le\b/g, '≤');
  s = s.replace(/\\geq|\\ge\b/g, '≥');
  s = s.replace(/\\neq|\\ne\b/g, '≠');
  s = s.replace(/\\approx/g, '≈');
  s = s.replace(/\\infty/g, '∞');
  s = s.replace(/\\pi\b/g, 'π');
  s = s.replace(/\\alpha/g, 'α');
  s = s.replace(/\\beta/g, 'β');
  s = s.replace(/\\Delta/g, 'Δ');
  s = s.replace(/\^\\circ/g, '°');
  s = s.replace(/\\circ/g, '°');
  // Strip wrapping $$...$$ or $...$ while preserving content
  s = s.replace(/\$\$([\s\S]*?)\$\$/g, (_, inner) => inner.trim());
  s = s.replace(/\$([^$\n]+)\$/g, (_, inner) => inner.trim());
  return s;
}

/**
 * Safely converts inline Markdown (**bold**, *italic*, `code`, chemical subscripts like H_2O)
 * into React nodes without dangerouslySetInnerHTML.
 */
function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const cleaned = normalizeMathTokens(text);
  const tokens = cleaned.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*\n]+\*)/g);

  return tokens.map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={key} className="font-extrabold text-slate-900">
          {renderSubSup(part.slice(2, -2), key)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={key}
          className="px-1.5 py-0.5 rounded-md bg-purple-100/80 text-purple-900 font-mono text-[12px] font-semibold"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={key} className="italic text-slate-700">
          {renderSubSup(part.slice(1, -1), key)}
        </em>
      );
    }
    return <React.Fragment key={key}>{renderSubSup(part, key)}</React.Fragment>;
  });
}

function renderSubSup(text: string, keyPrefix: string): React.ReactNode[] {
  const parts = text.split(/(_\{[^}]+\}|_[0-9a-zA-Z]+|\^\{[^}]+\}|\^[0-9+-]+)/g);
  return parts.map((p, idx) => {
    const k = `${keyPrefix}-ss-${idx}`;
    if (p.startsWith('_{') && p.endsWith('}')) {
      return <sub key={k} className="text-[0.75em]">{p.slice(2, -1)}</sub>;
    }
    if (p.startsWith('_') && p.length > 1 && /[0-9]/.test(p[1])) {
      return <sub key={k} className="text-[0.75em]">{p.slice(1)}</sub>;
    }
    if (p.startsWith('^{') && p.endsWith('}')) {
      return <sup key={k} className="text-[0.75em]">{p.slice(2, -1)}</sup>;
    }
    if (p.startsWith('^') && p.length > 1) {
      return <sup key={k} className="text-[0.75em]">{p.slice(1)}</sup>;
    }
    return <React.Fragment key={k}>{p}</React.Fragment>;
  });
}

interface RichTutorMessageProps {
  content: string;
}

export const RichTutorMessage: React.FC<RichTutorMessageProps> = ({ content }) => {
  if (!content) return null;

  // Normalize standalone $$ blocks into fenced formula lines
  const normalized = content.replace(/\$\$\s*([\s\S]*?)\s*\$\$/g, (_, expr) => {
    return `\n[[FORMULA]]${normalizeMathTokens(expr.trim())}[[/FORMULA]]\n`;
  });

  const lines = normalized.split('\n');
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const line = rawLine.trim();

    if (!line) {
      i += 1;
      continue;
    }

    // Formula block
    if (line.startsWith('[[FORMULA]]') && line.endsWith('[[/FORMULA]]')) {
      const expr = line.replace('[[FORMULA]]', '').replace('[[/FORMULA]]', '').trim();
      elements.push(
        <div
          key={`f-${i}`}
          className="my-2 px-3.5 py-2.5 rounded-xl bg-white border border-indigo-200 text-indigo-950 font-semibold text-[13px] overflow-x-auto shadow-2xs"
        >
          {renderSubSup(expr, `f-${i}`)}
        </div>
      );
      i += 1;
      continue;
    }

    // Horizontal rule
    if (/^[-*_]{3,}$/.test(line)) {
      elements.push(<hr key={`hr-${i}`} className="my-2.5 border-slate-200" />);
      i += 1;
      continue;
    }

    // Headings
    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      elements.push(
        <h4
          key={`h-${i}`}
          className={`font-black text-slate-900 mt-3 mb-1 ${
            level <= 2 ? 'text-[14px] text-indigo-950' : 'text-[13px] text-purple-900'
          }`}
        >
          {renderInline(text, `h-${i}`)}
        </h4>
      );
      i += 1;
      continue;
    }

    // Blockquote / Callout
    if (line.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      elements.push(
        <div
          key={`q-${i}`}
          className="my-2 px-3 py-2 rounded-xl bg-amber-50/90 border-l-4 border-amber-400 text-[12.5px] text-amber-950 space-y-1"
        >
          {quoteLines.map((ql, qIdx) => (
            <p key={qIdx}>{renderInline(ql, `q-${i}-${qIdx}`)}</p>
          ))}
        </div>
      );
      continue;
    }

    // Markdown table
    if (line.startsWith('|') && i + 1 < lines.length && /^\|?[\s:-]+\|/.test(lines[i + 1].trim())) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i].trim());
        i += 1;
      }
      const parseRow = (row: string) =>
        row
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());
      const headers = parseRow(tableLines[0]);
      const rows = tableLines.slice(2).map(parseRow);
      elements.push(
        <div key={`tbl-${i}`} className="my-2 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left border-collapse text-[12px]">
            <thead>
              <tr className="bg-slate-100 text-slate-800 border-b border-slate-200">
                {headers.map((h, hIdx) => (
                  <th key={hIdx} className="px-2.5 py-2 font-extrabold whitespace-nowrap">
                    {renderInline(h, `th-${i}-${hIdx}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r, rIdx) => (
                <tr key={rIdx}>
                  {r.map((cell, cIdx) => (
                    <td key={cIdx} className="px-2.5 py-2 text-slate-700">
                      {renderInline(cell, `td-${i}-${rIdx}-${cIdx}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Bullet list
    if (/^[-•+*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-•+*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-•+*]\s+/, ''));
        i += 1;
      }
      elements.push(
        <ul key={`ul-${i}`} className="my-1.5 space-y-1 pl-4 list-disc marker:text-purple-500">
          {items.map((it, idx) => (
            <li key={idx} className="text-[13px] leading-relaxed text-slate-800">
              {renderInline(it, `ul-${i}-${idx}`)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Numbered list
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      elements.push(
        <ol key={`ol-${i}`} className="my-1.5 space-y-1.5 pl-5 list-decimal marker:font-bold marker:text-indigo-600">
          {items.map((it, idx) => (
            <li key={idx} className="text-[13px] leading-relaxed text-slate-800">
              {renderInline(it, `ol-${i}-${idx}`)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Regular paragraph
    elements.push(
      <p key={`p-${i}`} className="text-[13px] leading-relaxed text-slate-800 my-1">
        {renderInline(line, `p-${i}`)}
      </p>
    );
    i += 1;
  }

  return <div className="space-y-0.5">{elements}</div>;
};
