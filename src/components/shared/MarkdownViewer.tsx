"use client";

import { useEffect, useId, useMemo, useState } from "react";
import Link from "next/link";

import { ChevronRight } from "lucide-react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

import { parseMarkdownSegments } from "@/lib/markdown-details";
import { resolveSyllabusMarkdownUrl } from "@/lib/markdown-links";

interface MarkdownViewerProps {
  content: string;
  basePath?: string;
}

interface MermaidApi {
  initialize: (config: Record<string, unknown>) => void;
  render: (
    id: string,
    text: string,
  ) => Promise<{ svg: string }>;
}

declare global {
  interface Window {
    mermaid?: MermaidApi;
  }
}

let mermaidLoadPromise: Promise<MermaidApi> | null = null;

function loadMermaidFromCdn(): Promise<MermaidApi> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Mermaid requires browser environment"));
  }

  if (window.mermaid) {
    return Promise.resolve(window.mermaid);
  }

  if (mermaidLoadPromise) {
    return mermaidLoadPromise;
  }

  mermaidLoadPromise = new Promise<MermaidApi>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js";
    script.async = true;
    script.crossOrigin = "anonymous";

    script.onload = () => {
      if (window.mermaid) {
        window.mermaid.initialize({
          startOnLoad: false,
          theme: "neutral",
          securityLevel: "strict",
          fontFamily: "inherit",
        });
        resolve(window.mermaid);
      } else {
        mermaidLoadPromise = null;
        reject(new Error("Mermaid failed to initialize"));
      }
    };

    script.onerror = () => {
      mermaidLoadPromise = null;
      reject(new Error("Failed to load Mermaid script"));
    };

    document.head.appendChild(script);
  });

  return mermaidLoadPromise;
}

function MermaidDiagram({ chart }: { chart: string }) {
  const reactId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [svg, setSvg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    loadMermaidFromCdn()
      .then((mermaid) => mermaid.render(`vica-mermaid-${reactId}`, chart))
      .then((result) => {
        if (!cancelled) {
          setSvg(result.svg);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFailed(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [chart, reactId]);

  if (failed) {
    return (
      <pre className="rounded-xl bg-[#0D1B2A] p-5 text-slate-100">
        <code>{chart}</code>
      </pre>
    );
  }

  if (!svg) {
    return (
      <div className="my-4 h-36 w-full animate-pulse rounded-xl border border-[#D9E2F2] bg-white/80" />
    );
  }

  return (
    <div
      className="not-prose my-6 flex justify-center overflow-x-auto rounded-xl border border-[#D9E2F2] bg-white p-5 shadow-xs"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

const PROSE_CLASSES = `
  prose
  prose-slate
  max-w-none

  prose-headings:text-[#0D1B2A]

  prose-h1:mb-4
  prose-h1:text-2xl
  prose-h1:font-bold
  md:prose-h1:text-3xl

  prose-h2:mt-8
  prose-h2:mb-3
  prose-h2:text-xl
  prose-h2:font-semibold
  md:prose-h2:text-2xl

  prose-h3:mt-6
  prose-h3:mb-2.5
  prose-h3:text-lg
  prose-h3:font-semibold
  md:prose-h3:text-xl

  prose-h4:text-base
  prose-h4:font-semibold

  prose-p:text-slate-700
  prose-p:leading-7

  prose-strong:text-[#0D1B2A]

  prose-a:text-[#5477A6]
  prose-a:no-underline
  hover:prose-a:text-[#3E5F89]
  hover:prose-a:underline

  prose-ul:text-slate-700
  prose-ol:text-slate-700

  prose-li:marker:text-[#5477A6]

  prose-blockquote:border-l-[#5477A6]
  prose-blockquote:text-slate-600

  prose-code:rounded
  prose-code:bg-[#0D1B2A]
  prose-code:px-1.5
  prose-code:py-0.5
  prose-code:text-slate-100
  prose-code:before:content-none
  prose-code:after:content-none

  prose-pre:rounded-xl
  prose-pre:bg-[#0D1B2A]
  prose-pre:p-5
  prose-pre:text-slate-100

  prose-table:block
  prose-table:w-full
  prose-table:overflow-x-auto
  prose-table:rounded-xl
  prose-table:border

  prose-thead:bg-[#EDF2FF]

  prose-th:px-4
  prose-th:py-3
  prose-th:text-left
  prose-th:text-[#0D1B2A]

  prose-td:px-4
  prose-td:py-3

  prose-img:rounded-xl
  prose-img:shadow-sm
  [&_p_a_img]:my-1
  [&_p_a_img]:mr-2
  [&_p_a_img]:inline-block
  [&_p_a_img]:rounded-md
  [&_p_a_img]:shadow-none

  prose-hr:border-slate-200
`;

export default function MarkdownViewer({
  content,
  basePath,
}: MarkdownViewerProps) {
  const segments = useMemo(() => parseMarkdownSegments(content), [content]);

  const markdownComponents = useMemo<Components>(
    () => ({
      a({ href, children, ...props }) {
        if (!href) {
          return <span {...props}>{children}</span>;
        }

        if (href.startsWith("/") || href.startsWith("#")) {
          return (
            <Link href={href} {...props}>
              {children}
            </Link>
          );
        }

        return (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            {...props}
          >
            {children}
          </a>
        );
      },

      pre({ children, ...props }) {
        // Unwrap <pre> when its child <code> renders a MermaidDiagram block
        const child = Array.isArray(children) ? children[0] : children;
        if (
          child &&
          typeof child === "object" &&
          "props" in child &&
          typeof (child as { props?: { className?: unknown } }).props
            ?.className === "string" &&
          ((child as { props: { className: string } }).props.className).includes(
            "language-mermaid",
          )
        ) {
          return <>{children}</>;
        }
        return <pre {...props}>{children}</pre>;
      },

      code({ className, children, ...props }) {
        if (className?.includes("language-mermaid")) {
          const chart = String(children).replace(/\n$/, "");
          return <MermaidDiagram chart={chart} />;
        }
        return (
          <code className={className} {...props}>
            {children}
          </code>
        );
      },
    }),
    [],
  );

  const transformUrl = useMemo(
    () => (url: string) => resolveSyllabusMarkdownUrl(url, basePath),
    [basePath],
  );

  return (
    <article className={PROSE_CLASSES}>
      {segments.map((segment, index) => {
        if (segment.kind === "details") {
          return (
            <details
              key={`details-${index}`}
              className="group my-4 rounded-xl border border-[#D9E2F2] bg-white px-5 py-3.5 shadow-xs transition-colors open:bg-[#F8FAFF]"
            >
              <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-[#0D1B2A] select-none md:text-base [&::-webkit-details-marker]:hidden">
                <ChevronRight
                  size={18}
                  className="shrink-0 text-[#5477A6] transition-transform duration-200 group-open:rotate-90"
                />
                <span className="[&_p]:m-0 [&_p]:inline">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    urlTransform={transformUrl}
                    components={markdownComponents}
                  >
                    {segment.summary}
                  </ReactMarkdown>
                </span>
              </summary>

              {segment.body && (
                <div className="mt-3 border-t border-[#D9E2F2]/70 pt-3">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    urlTransform={transformUrl}
                    components={markdownComponents}
                  >
                    {segment.body}
                  </ReactMarkdown>
                </div>
              )}
            </details>
          );
        }

        return (
          <ReactMarkdown
            key={`md-${index}`}
            remarkPlugins={[remarkGfm]}
            urlTransform={transformUrl}
            components={markdownComponents}
          >
            {segment.content}
          </ReactMarkdown>
        );
      })}
    </article>
  );
}
