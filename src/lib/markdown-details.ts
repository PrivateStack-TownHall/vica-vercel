export type MarkdownSegment =
  | { kind: "markdown"; content: string }
  | { kind: "details"; summary: string; body: string };

const CODE_FENCE_REGEX = /^\s*(`{3,}|~{3,})/;
const DETAILS_OPEN_REGEX = /^\s*<details>\s*$/i;
const DETAILS_CLOSE_REGEX = /^\s*<\/details>\s*$/i;
const SUMMARY_SINGLE_LINE_REGEX = /^\s*<summary>([\s\S]*?)<\/summary>\s*$/i;

function cleanSummaryHtml(rawSummary: string): string {
  return rawSummary
    .replace(/<\s*(?:strong|b)\s*>([\s\S]*?)<\s*\/\s*(?:strong|b)\s*>/gi, "**$1**")
    .replace(/<\s*(?:em|i)\s*>([\s\S]*?)<\s*\/\s*(?:em|i)\s*>/gi, "*$1*")
    .replace(/<\s*code\s*>([\s\S]*?)<\s*\/\s*code\s*>/gi, "`$1`")
    .replace(/<\s*br\s*\/?\s*>/gi, " ")
    .trim();
}

function cleanDetailsBody(lines: readonly string[]): string {
  const cleaned: string[] = [];
  for (const line of lines) {
    if (/^\s*<br\s*\/?\s*>\s*$/i.test(line)) {
      continue;
    }
    cleaned.push(line);
  }
  return cleaned.join("\n").trim();
}

/**
 * Splits Markdown into standard Markdown chunks and collapsible `<details>` blocks
 * while respecting fenced code blocks so HTML/code examples are never altered.
 */
export function parseMarkdownSegments(markdown: string): MarkdownSegment[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const segments: MarkdownSegment[] = [];

  let mdBuffer: string[] = [];
  let inFence = false;
  let fenceMarker = "";

  let inDetails = false;
  let detailsDepth = 0;
  let detailsLines: string[] = [];

  const flushMarkdown = () => {
    if (mdBuffer.length > 0) {
      const text = mdBuffer.join("\n").trim();
      if (text) {
        segments.push({ kind: "markdown", content: text });
      }
      mdBuffer = [];
    }
  };

  for (const line of lines) {
    const fenceMatch = CODE_FENCE_REGEX.exec(line);
    if (fenceMatch) {
      const markerChar = fenceMatch[1][0];
      const markerLen = fenceMatch[1].length;
      if (!inFence) {
        inFence = true;
        fenceMarker = markerChar.repeat(markerLen);
      } else if (
        line.trimStart().startsWith(fenceMarker) &&
        line.trim().replaceAll(fenceMarker[0], "") === ""
      ) {
        inFence = false;
        fenceMarker = "";
      }
    }

    if (!inFence && !inDetails && DETAILS_OPEN_REGEX.test(line)) {
      flushMarkdown();
      inDetails = true;
      detailsDepth = 1;
      detailsLines = [];
      continue;
    }

    if (inDetails) {
      if (!inFence && DETAILS_OPEN_REGEX.test(line)) {
        detailsDepth += 1;
        detailsLines.push(line);
        continue;
      }

      if (!inFence && DETAILS_CLOSE_REGEX.test(line)) {
        detailsDepth -= 1;
        if (detailsDepth === 0) {
          inDetails = false;

          let summary = "Detail";
          const bodyLines: string[] = [];
          let summaryExtracted = false;

          for (const dLine of detailsLines) {
            if (!summaryExtracted) {
              const sMatch = SUMMARY_SINGLE_LINE_REGEX.exec(dLine);
              if (sMatch) {
                summary = cleanSummaryHtml(sMatch[1]) || "Detail";
                summaryExtracted = true;
                continue;
              }
            }
            bodyLines.push(dLine);
          }

          segments.push({
            kind: "details",
            summary,
            body: cleanDetailsBody(bodyLines),
          });
          detailsLines = [];
          continue;
        }
      }

      detailsLines.push(line);
      continue;
    }

    mdBuffer.push(line);
  }

  // Unclosed <details> fallback: treat back as plain markdown
  if (inDetails && detailsLines.length > 0) {
    mdBuffer.push("<details>", ...detailsLines);
  }

  flushMarkdown();

  return segments;
}
