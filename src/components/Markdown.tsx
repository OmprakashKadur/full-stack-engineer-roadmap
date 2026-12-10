import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** Renders content markdown. Usable from server and client components. */
export function Markdown({ children, className = "" }: { children: string; className?: string }) {
  return (
    <div className={`prose-notes ${className}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  );
}
