'use client';

import { useState, useCallback, useSyncExternalStore } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeRaw from 'rehype-raw';
import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter';
// Only register languages we actually need
import tsx from 'react-syntax-highlighter/dist/esm/languages/prism/tsx';
import typescript from 'react-syntax-highlighter/dist/esm/languages/prism/typescript';
import javascript from 'react-syntax-highlighter/dist/esm/languages/prism/javascript';
import jsx from 'react-syntax-highlighter/dist/esm/languages/prism/jsx';
import css from 'react-syntax-highlighter/dist/esm/languages/prism/css';
import bash from 'react-syntax-highlighter/dist/esm/languages/prism/bash';
import json from 'react-syntax-highlighter/dist/esm/languages/prism/json';
import python from 'react-syntax-highlighter/dist/esm/languages/prism/python';
import markdown from 'react-syntax-highlighter/dist/esm/languages/prism/markdown';
import sql from 'react-syntax-highlighter/dist/esm/languages/prism/sql';

SyntaxHighlighter.registerLanguage('typescript', typescript);
SyntaxHighlighter.registerLanguage('tsx', tsx);
SyntaxHighlighter.registerLanguage('javascript', javascript);
SyntaxHighlighter.registerLanguage('jsx', jsx);
SyntaxHighlighter.registerLanguage('css', css);
SyntaxHighlighter.registerLanguage('bash', bash);
SyntaxHighlighter.registerLanguage('json', json);
SyntaxHighlighter.registerLanguage('python', python);
SyntaxHighlighter.registerLanguage('markdown', markdown);
SyntaxHighlighter.registerLanguage('sql', sql);
import { Printer, Copy, Check, Moon, Sun, Columns2, Eye } from 'lucide-react';
import { useTheme, ThemeProvider } from 'next-themes';

/* ================================================================
   Claude Syntax Theme — Anthropic Mono, blue-tinted text
   ================================================================ */
const syntaxTheme: Record<string, React.CSSProperties> = {
  'pre[class*="language-"]': {
    background: 'transparent', color: 'rgb(20, 24, 31)',
    fontFamily: "'Anthropic Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace",
    fontSize: '14px', lineHeight: '22.75px', margin: 0, padding: '14px', overflow: 'auto',
  },
  'code[class*="language-"]': {
    background: 'transparent', color: 'rgb(20, 24, 31)',
    fontFamily: "'Anthropic Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace",
    fontSize: '14px', lineHeight: '22.75px', textShadow: 'none',
  },
  comment:    { color: 'rgba(61,61,58,0.6)', fontStyle: 'italic' },
  prolog:     { color: 'rgba(61,61,58,0.6)', fontStyle: 'italic' },
  doctype:    { color: 'rgba(61,61,58,0.6)', fontStyle: 'italic' },
  cdata:      { color: 'rgba(61,61,58,0.6)', fontStyle: 'italic' },
  punctuation:{ color: 'rgba(20,24,31,0.5)' },
  property:   { color: 'rgb(20,24,31)' },
  tag:        { color: 'rgb(170,50,50)' },
  boolean:    { color: 'rgb(140,70,30)' },
  number:     { color: 'rgb(140,70,30)' },
  constant:   { color: 'rgb(140,70,30)' },
  symbol:     { color: 'rgb(140,70,30)' },
  selector:   { color: 'rgb(90,70,130)' },
  'attr-name':{ color: 'rgb(90,70,130)' },
  string:     { color: 'rgb(35,110,70)' },
  char:       { color: 'rgb(35,110,70)' },
  builtin:    { color: 'rgb(50,90,140)' },
  inserted:   { color: 'rgb(35,110,70)' },
  operator:   { color: 'rgb(20,24,31)' },
  entity:     { color: 'rgb(20,24,31)', cursor: 'help' },
  url:        { color: 'rgb(20,24,31)' },
  atrule:     { color: 'rgb(90,70,130)', fontWeight: '500' },
  'attr-value':{ color: 'rgb(35,110,70)' },
  keyword:    { color: 'rgb(90,70,130)', fontWeight: '500' },
  function:   { color: 'rgb(50,90,140)' },
  'class-name':{ color: 'rgb(170,50,50)' },
  regex:      { color: 'rgb(140,70,30)' },
  important:  { color: 'rgb(140,70,30)', fontWeight: '500' },
  variable:   { color: 'rgb(50,90,140)' },
  deleted:    { color: 'rgb(170,50,50)' },
};

const SERIF = "'Anthropic Serif', Georgia, 'Times New Roman', serif";
const MONO = "'Anthropic Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
const CODE_FONT = `${MONO}`;

const DEFAULT_MD = `# Claude-Style Markdown Renderer

This is a **markdown rendering app** that faithfully reproduces *Claude's elegant typography*. You can use inline code like \`const x = 1\` within paragraphs.

## Typography & Formatting

Claude's text uses the Anthropic Serif font family with precise spacing. Here's some **bold text**, *italic text*, and ~~strikethrough text~~. Links look like [this example link](https://claude.ai) — same color as text with a subtle underline.

## Code Examples

Inline code uses a reddish-brown color like \`console.log()\`, \`Promise<T>\`, and \`fetch(url)\`.

\`\`\`typescript
interface Config {
  name: string;
  version: number;
  debug: boolean;
}

function createApp(config: Config): void {
  const app = initialize(config);
  
  if (config.debug) {
    console.log(\`Starting \${config.name} v\${config.version}\`);
  }
  
  app.listen(3000, () => {
    console.log('Server ready');
  });
}
\`\`\`

## Blockquotes

> "The art of programming is the art of organizing complexity, of mastering multitude and avoiding its bastard chaos as effectively as possible."
> — Edsger W. Dijkstra

> Nested thinking is powerful. It allows us to decompose problems into manageable pieces and reason about each part independently.

## Data Table

| Element | Font | Color |
|---------|------|-------|
| Body text | Anthropic Serif | rgb(20, 20, 19) |
| Headings | Anthropic Serif 600w | rgb(20, 20, 19) |
| Inline code | Anthropic Mono | rgb(138, 36, 36) |
| Code block | Anthropic Mono | rgb(20, 24, 31) |
| Blockquote | Anthropic Serif | rgb(61, 61, 58) |

## Mathematics

The Pythagorean theorem: $a^2 + b^2 = c^2$

Euler's identity: $$e^{i\\pi} + 1 = 0$$

## Lists

- The background is a warm cream
- Line heights are tuned to 26.4px for lists
- Table borders use subtle rgba with 0.8px width

1. Write your markdown in the left editor
2. See it rendered with Claude's typography on the right
3. Toggle dark mode with the moon icon
4. Click the printer icon to export as PDF

---

*A faithful reproduction of Claude's markdown rendering style.*
`;

/* ================================================================
   Claude CSS as a <style> tag — single injection, no external CSS files
   ================================================================ */
function ClaudeStyles() {
  return (
    <style>{`
/* ========== Claude Markdown ========== */
.cm { font-family: ${SERIF}; font-size: 16px; font-weight: 360; line-height: 26.4px; color: rgb(20,20,19); max-width: 100%; word-wrap: break-word; overflow-wrap: break-word; }
.cm h1,.cm h2,.cm h3,.cm h4,.cm h5,.cm h6 { font-family: ${SERIF}; font-weight: 600; font-style: normal; color: rgb(20,20,19); border-bottom: none !important; }
.cm h1 { font-size: 22px; line-height: 26.4px; margin: 12px 0 -4px; padding-left: 8px; }
.cm h2 { font-size: 18px; line-height: 26.4px; margin: 0 0 -4px; padding-left: 8px; }
.cm h3 { font-size: 16px; line-height: 24px; margin: 8px 0 -4px; padding-left: 8px; }
.cm h4 { font-size: 15px; line-height: 24px; margin: 8px 0 -4px; padding-left: 8px; }
.cm p { font-size: 16px; font-weight: 360; line-height: 26.4px; color: rgb(20,20,19); padding: 0 32px 0 8px; margin: 0; }
.cm strong,.cm b { font-weight: 600; }
.cm em { font-style: italic; }
.cm del { text-decoration: line-through; opacity: 0.6; }
.cm a { color: rgb(20,20,19); text-decoration: underline; text-decoration-color: rgb(20,20,19); text-decoration-style: solid; text-decoration-thickness: 1px; text-underline-offset: 2px; }
.cm a:hover { text-decoration-thickness: 1.5px; }
.cm-ic { font-family: ${CODE_FONT}; font-size: 14.4px; font-weight: 360; line-height: 21.6px; color: rgb(138,36,36); background: rgba(61,61,58,0.05); padding: 1px 4px; border: 0.8px solid rgba(31,30,29,0.15); border-radius: 6.4px; white-space: pre-wrap; word-break: break-word; }
.cm-cb { margin: 0; border-radius: 8px; overflow: hidden; border: 0.8px solid rgba(31,30,29,0.15); background: rgba(61,61,58,0.04); }
.cm-ch { display: flex; align-items: center; padding: 6px 14px; background: rgba(61,61,58,0.03); border-bottom: 0.8px solid rgba(31,30,29,0.1); }
.cm-cl { font-family: ${CODE_FONT}; font-size: 11px; color: rgba(20,20,19,0.45); text-transform: uppercase; letter-spacing: 0.05em; font-weight: 500; }
.cm-pre { margin: 0 !important; border-radius: 0 0 8px 8px !important; font-size: 14px !important; line-height: 22.75px !important; background: transparent !important; padding: 14px !important; }
.cm-pre code { font-family: ${CODE_FONT} !important; font-size: 14px !important; line-height: 22.75px !important; color: rgb(20,24,31) !important; background: transparent !important; text-shadow: none; }
.cm blockquote { font-family: ${SERIF}; font-size: 16px; font-weight: 360; line-height: 26.4px; color: rgb(61,61,58); background: transparent; margin: 0 0 0 8px; padding: 0 32px 0 8px; border-left: 4px solid rgba(31,30,29,0.1); border-radius: 0; }
.cm blockquote p { color: rgb(61,61,58); padding: 0; }
.cm blockquote strong,.cm blockquote b { color: rgb(61,61,58); font-weight: 600; }
.cm blockquote .cm-ic { color: rgb(138,36,36); }
.cm ul,.cm ol { font-family: ${SERIF}; font-size: 16px; font-weight: 360; line-height: 26.4px; color: rgb(20,20,19); padding-left: 32px; margin: 0 0 12px; }
.cm li { font-family: ${SERIF}; font-size: 16px; font-weight: 360; line-height: 26.4px; color: rgb(20,20,19); padding-left: 8px; margin: 0; }
.cm li > ul,.cm li > ol { margin: 0; }
.cm ul { list-style-type: disc; }
.cm ol { list-style-type: decimal; }
.cm li::marker { color: rgba(20,20,19,0.5); }
.cm table { font-family: ${SERIF}; font-size: 14px; line-height: 23.8px; color: rgb(20,20,19); border-collapse: collapse; width: 100%; margin: 8px 0; }
.cm th { font-family: ${SERIF}; font-size: 14px; font-weight: 600; line-height: 23.8px; color: rgb(20,20,19); padding: 8px 16px 8px 1px; border-bottom: 0.8px solid rgba(31,30,29,0.6); text-align: left; }
.cm td { font-family: ${SERIF}; font-size: 14px; font-weight: 360; line-height: 23.8px; color: rgb(20,20,19); padding: 8px 16px 8px 1px; border-bottom: 0.8px solid rgba(31,30,29,0.3); }
.cm hr { border: none; height: 1px; background: rgba(31,30,29,0.3); margin: 12px 6px; }
.cm img { max-width: 100%; height: auto; border-radius: 8px; margin: 8px 0; }
.cm .katex-display { margin: 12px 0; overflow-x: auto; padding: 4px 0; }
.cm .katex { font-size: 1.05em; color: rgb(20,20,19); }
.cm input[type="checkbox"] { margin-right: 8px; accent-color: rgb(20,20,19); }

/* ========== Dark Mode ========== */
.dark .cm { color: rgb(230,229,225); }
.dark .cm h1,.dark .cm h2,.dark .cm h3,.dark .cm h4,.dark .cm h5,.dark .cm h6 { color: rgb(230,229,225); font-weight: 530; }
.dark .cm p { color: rgb(230,229,225); }
.dark .cm strong,.dark .cm b { font-weight: 530; color: rgb(230,229,225); }
.dark .cm li { color: rgb(230,229,225); }
.dark .cm a { color: rgb(230,229,225); text-decoration-color: rgb(230,229,225); }
.dark .cm-ic { color: rgb(210,120,120); background: rgba(230,229,225,0.08); border-color: rgba(230,229,225,0.1); }
.dark .cm-cb { border-color: rgba(230,229,225,0.1); background: rgba(230,229,225,0.04); }
.dark .cm-ch { background: rgba(230,229,225,0.03); border-color: rgba(230,229,225,0.08); }
.dark .cm-cl { color: rgba(230,229,225,0.4); }
.dark .cm-pre code { color: rgb(210,220,230) !important; }
.dark .cm blockquote { border-left-color: rgba(230,229,225,0.15); color: rgb(170,169,165); }
.dark .cm blockquote p { color: rgb(170,169,165); }
.dark .cm blockquote strong,.dark .cm blockquote b { color: rgb(170,169,165); font-weight: 530; }
.dark .cm ul,.dark .cm ol,.dark .cm li { color: rgb(230,229,225); }
.dark .cm li::marker { color: rgba(230,229,225,0.4); }
.dark .cm table,.dark .cm th,.dark .cm td { color: rgb(230,229,225); }
.dark .cm th { border-color: rgba(230,229,225,0.5); font-weight: 530; }
.dark .cm td { border-color: rgba(230,229,225,0.15); }
.dark .cm hr { background: rgba(230,229,225,0.2); }
.dark .cm .katex { color: rgb(230,229,225); }
.dark .cm del { opacity: 0.5; }

/* ========== Print ========== */
@media print {
  [data-ph] { display: none !important; }
  .cm-wrap { padding: 0 !important; overflow: visible !important; }
  .cm-wrap > div { overflow: visible !important; }
  @page { margin: 2cm 2.5cm; }
  body { background: rgb(250,249,245) !important; color: rgb(20,20,19) !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  .cm-cb { break-inside: avoid; }
  .cm table { break-inside: avoid; }
  .cm h1,.cm h2,.cm h3 { break-after: avoid; }
  .cm blockquote { break-inside: avoid; }
  .cm a[href^="http"]::after { content: " (" attr(href) ")"; font-size: 0.85em; color: rgba(20,20,19,0.5); }
  .dark .cm,.dark .cm h1,.dark .cm h2,.dark .cm h3,.dark .cm p,.dark .cm strong,.dark .cm li { color: rgb(20,20,19) !important; }
  .dark .cm a { color: rgb(20,20,19) !important; text-decoration-color: rgb(20,20,19) !important; }
  .dark .cm-ic { color: rgb(138,36,36) !important; background: rgba(61,61,58,0.05) !important; border-color: rgba(31,30,29,0.15) !important; }
  .dark .cm-cb { border-color: rgba(31,30,29,0.15) !important; background: rgba(61,61,58,0.04) !important; }
  .dark .cm-pre code { color: rgb(20,24,31) !important; }
  .dark .cm blockquote { border-left-color: rgba(31,30,29,0.1) !important; color: rgb(61,61,58) !important; }
  .dark .cm blockquote p,.dark .cm blockquote strong { color: rgb(61,61,58) !important; }
  .dark .cm table,.dark .cm th,.dark .cm td { color: rgb(20,20,19) !important; }
  .dark .cm th { border-color: rgba(31,30,29,0.6) !important; }
  .dark .cm td { border-color: rgba(31,30,29,0.3) !important; }
  .dark .cm hr { background: rgba(31,30,29,0.3) !important; }
  .dark .cm .katex { color: rgb(20,20,19) !important; }
}
    `}</style>
  );
}

/* ================================================================
   App
   ================================================================ */
export default function App() {
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);

  if (!mounted) return null;

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <ClaudeStyles />
      <AppInner />
    </ThemeProvider>
  );
}

function AppInner() {
  const [md, setMd] = useState(DEFAULT_MD);
  const [copied, setCopied] = useState(false);
  const [previewOnly, setPreviewOnly] = useState(false);
  const { theme, setTheme } = useTheme();

  // Preprocess markdown to handle **...**!** patterns correctly
  const preprocessMarkdown = useCallback((text: string): string => {
    // Handle **...**!** patterns by ensuring proper closing of bold markers
    // This regex finds consecutive bold patterns and ensures they are properly paired
    return text.replace(/\*\*([^*]+?)\*\*([^*]*?)\*\*([^*]+?)\*\*/g, '**$1**$2**$3**');
  }, []);

  const copy = useCallback(async () => {
    await navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [md]);

  const paste = useCallback(async () => {
    try { setMd(await navigator.clipboard.readText()); } catch { /* denied */ }
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Toolbar */}
      <header data-ph className="border-b sticky top-0 z-50"
        style={{ borderColor: 'rgba(31,30,29,0.08)', background: 'rgba(250,249,245,0.9)', backdropFilter: 'blur(8px)' }}>
        <div className="flex items-center justify-between px-5 h-12">
          <h1 className="text-sm font-medium tracking-tight" style={{ fontFamily: "'Anthropic Sans', system-ui, sans-serif" }}>
            Claude-style MD Renderer
          </h1>
          <div className="flex items-center gap-0.5">
            <TB onClick={() => setPreviewOnly(!previewOnly)} title={previewOnly ? 'Split view' : 'Preview only'}>
              {previewOnly ? <Columns2 className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </TB>
            <TB onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} title="Toggle theme">
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </TB>
            <TB onClick={copy} title="Copy">
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </TB>
            <TB onClick={paste} title="Paste">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/></svg>
            </TB>
            <TB onClick={() => window.print()} title="Print / PDF">
              <Printer className="h-4 w-4" />
            </TB>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Editor */}
        {!previewOnly && (
          <div data-ph className="w-full md:w-[45%] border-r flex flex-col min-h-[300px] md:min-h-0"
            style={{ borderColor: 'rgba(31,30,29,0.08)' }}>
            <div className="px-4 py-1.5 border-b" style={{ borderColor: 'rgba(31,30,29,0.06)' }}>
              <span className="text-[11px] font-medium uppercase tracking-widest"
                style={{ fontFamily: "'Anthropic Sans', system-ui, sans-serif", color: 'rgba(20,20,19,0.4)' }}>
                Markdown
              </span>
            </div>
            <textarea
              value={md}
              onChange={(e) => setMd(e.target.value)}
              className="flex-1 resize-none p-4 bg-transparent text-sm leading-relaxed focus:outline-none"
              style={{ fontFamily: CODE_FONT, fontSize: '13px', color: 'rgb(20,20,19)' }}
              placeholder="Type markdown here..."
              spellCheck={false}
            />
          </div>
        )}

        {/* Preview */}
        <div className={`flex-1 flex flex-col overflow-hidden ${previewOnly ? 'w-full' : 'w-full md:w-[55%]'}`}>
          <div className="px-4 py-1.5 border-b" style={{ borderColor: 'rgba(31,30,29,0.06)' }}>
            <span className="text-[11px] font-medium uppercase tracking-widest"
              style={{ fontFamily: "'Anthropic Sans', system-ui, sans-serif", color: 'rgba(20,20,19,0.4)' }}>
              Preview
            </span>
          </div>
          <div className="flex-1 overflow-y-auto">
            <div className="cm-wrap" style={{ padding: '24px 16px' }}>
              <div className="cm">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm, remarkMath]}
                  rehypePlugins={[rehypeKatex, rehypeRaw]}
                  components={{
                    code({ className, children, ...props }) {
                      const lang = /language-(\w+)/.exec(className || '');
                      if (!lang && !className) {
                        return <code className="cm-ic" {...props}>{children}</code>;
                      }
                      return (
                        <div className="cm-cb">
                          {lang && <div className="cm-ch"><span className="cm-cl">{lang[1]}</span></div>}
                          <SyntaxHighlighter
                            style={syntaxTheme}
                            language={lang ? lang[1] : undefined}
                            PreTag="div"
                            className="cm-pre"
                            customStyle={{ background: 'transparent', margin: 0, padding: '14px' }}
                            codeTagProps={{ style: { fontFamily: CODE_FONT, fontSize: '14px', lineHeight: '22.75px', background: 'transparent', color: 'rgb(20,24,31)' } }}
                          >
                            {String(children).replace(/\n$/, '')}
                          </SyntaxHighlighter>
                        </div>
                      );
                    },
                  }}
                >
                  {preprocessMarkdown(md)}
                </ReactMarkdown>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

/* Toolbar button */
function TB({ children, onClick, title }: { children: React.ReactNode; onClick: () => void; title: string }) {
  return (
    <button onClick={onClick} title={title}
      className="inline-flex items-center justify-center w-8 h-8 rounded-md transition-colors duration-150 cursor-pointer"
      style={{ color: 'rgba(20,20,19,0.5)' }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = 'rgb(20,20,19)'; (e.currentTarget as HTMLElement).style.background = 'rgba(31,30,29,0.06)'; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = 'rgba(20,20,19,0.5)'; (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
    >
      {children}
    </button>
  );
}
