"use client";

import React, { useEffect, useRef, useState } from "react";
import { Loader2, AlertCircle } from "lucide-react";
import * as Babel from "@babel/standalone";

interface LivePreviewProps {
  code: string;
}

export default function LivePreview({ code }: LivePreviewProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCompiling, setIsCompiling] = useState(false);

  useEffect(() => {
    if (!code) return;

    const compileAndRender = async () => {
      setIsCompiling(true);
      setError(null);

      try {
        // Robust extraction: if the code looks like it contains markdown code blocks, extract them
        let extractedCode = code;
        const codeBlockRegex = /```(?:tsx|typescript|javascript|jsx)?\n([\s\S]*?)```/i;
        const match = code.match(codeBlockRegex);
        if (match && match[1]) {
          extractedCode = match[1].trim();
        } else if (code.includes('To optimize and refactor') || code.includes('// Refactored by UIForge AI')) {
           const startIndices = [
             code.indexOf('import '),
             code.indexOf('export '),
             code.indexOf('function '),
             code.indexOf('const ')
           ].filter(i => i !== -1);
           
           if (startIndices.length > 0) {
             extractedCode = code.substring(Math.min(...startIndices));
           }
        }

        // 1. Extract used icons from lucide-react imports
        const lucideMatch = extractedCode.match(/import\s+\{(.*)\}\s+from\s+['"]lucide-react['"]/);
        const icons = lucideMatch ? lucideMatch[1].split(',').map(i => i.trim().split(/\s+as\s+/)[0]) : [];

        // 2. Clean the code string (remove all imports)
        let cleanedCode = extractedCode.replace(/import\s+.*\s+from\s+['"].*['"];? ?/g, ''); 

        // 3. Inject icon mocks
        const iconMocks = icons.filter(i => i && i !== '').map(icon => `const ${icon} = (props) => React.createElement("span", { ...props, "data-icon": "${icon}", className: "lucide-icon " + (props.className || "") }, "[${icon}]");`).join('\n');
        cleanedCode = iconMocks + '\n' + cleanedCode;

        // Transpile JSX/TSX to JS using Babel with CommonJS modules
        const transpiled = Babel.transform(cleanedCode, {
          filename: "preview.tsx",
          presets: ["react", "typescript"],
          plugins: [
            ["transform-modules-commonjs", { "strict": false }]
          ]
        }).code;

        if (!transpiled) throw new Error("Transpilation failed");

        // Construct the iframe content (srcDoc)
        const srcDoc = `
          <!DOCTYPE html>
          <html class="h-full">
            <head>
              <meta charset="UTF-8" />
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <script src="https://cdn.tailwindcss.com"></script>
              <script>
                tailwind.config = {
                  darkMode: 'class',
                  theme: {
                    extend: {
                      colors: {
                        indigo: {
                          50: '#f5f7ff',
                          100: '#ebf0fe',
                          200: '#dae3fd',
                          300: '#bccaf9',
                          400: '#95a6f4',
                          500: '#6d7bee',
                          600: '#4f5ae5',
                          700: '#3e46d3',
                          800: '#353baa',
                          900: '#2f3588',
                          950: '#1c1e50',
                        },
                      },
                    },
                  },
                }
              </script>
              <script src="https://unpkg.com/react@18/umd/react.development.js"></script>
              <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
              <style>
                /* Base Reset for High Fidelity */
                * { box-sizing: border-box; }
                html, body { 
                  height: 100%; 
                  margin: 0; 
                  padding: 0; 
                  overflow-x: hidden;
                  font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif;
                }
                #preview-root { 
                  min-height: 100%; 
                  width: 100%;
                  display: flex;
                  flex-direction: column;
                }
                .lucide-icon { display: inline-flex; align-items: center; justify-content: center; font-size: 10px; font-weight: bold; color: #6366f1; border: 1px solid #e2e8f0; border-radius: 4px; padding: 2px; min-width: 24px; min-height: 24px; }
              </style>
            </head>
            <body class="h-full bg-white text-zinc-900">
              <div id="preview-root"></div>
              <script>
                window.process = { env: { NODE_ENV: 'development' } };
                const exports = {};
                const module = { exports };
                
                // Simple Error Boundary Wrapper
                function ErrorBoundary({ children }) {
                  const [hasError, setHasError] = React.useState(false);
                  const [error, setError] = React.useState(null);

                  React.useEffect(() => {
                    const handleError = (e) => {
                      setHasError(true);
                      setError(e.error);
                    };
                    window.addEventListener('error', handleError);
                    return () => window.removeEventListener('error', handleError);
                  }, []);

                  if (hasError) {
                    return React.createElement('div', { 
                      style: { color: '#ef4444', padding: '20px', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', borderRadius: '8px' } 
                    }, [
                      React.createElement('h3', { style: { margin: '0 0 10px 0' } }, 'Render Error'),
                      React.createElement('pre', { style: { whiteSpace: 'pre-wrap', fontSize: '12px' } }, error?.message || 'Unknown render error')
                    ]);
                  }
                  return children;
                }

                try {
                  ${transpiled}
                  
                  // The default export is now in exports.default or module.exports.default
                  const ComponentToRender = exports.default || module.exports || module.exports.default || (() => React.createElement('div', null, 'Default export not found'));
                  
                  const root = ReactDOM.createRoot(document.getElementById('preview-root'));
                  root.render(
                    React.createElement(ErrorBoundary, null, 
                      React.createElement(ComponentToRender)
                    )
                  );
                } catch (err) {
                  console.error('Runtime Error:', err);
                  document.getElementById('preview-root').innerHTML = \`
                    <div style="color: #ef4444; padding: 20px; font-family: sans-serif; background-color: #fef2f2;">
                      <h3 style="margin-top: 0;">Runtime Error</h3>
                      <pre style="white-space: pre-wrap; font-size: 14px;">\${err.message}</pre>
                    </div>
                  \`;
                }
              </script>
            </body>
          </html>
        `;

        if (iframeRef.current) {
          iframeRef.current.srcdoc = srcDoc;
        }
      } catch (err: any) {
        console.error("Compilation Error:", err);
        setError(err.message || "Failed to compile code");
      } finally {
        setIsCompiling(false);
      }
    };

    const timer = setTimeout(compileAndRender, 300); // Debounce
    return () => clearTimeout(timer);
  }, [code]);

  return (
    <div className="relative h-full w-full bg-zinc-50 dark:bg-zinc-900/50">
      {isCompiling && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/50 backdrop-blur-sm dark:bg-black/50">
          <Loader2 size={32} className="animate-spin text-indigo-600" />
        </div>
      )}

      {error ? (
        <div className="flex h-full items-center justify-center p-8">
          <div className="max-w-md space-y-3 rounded-xl border border-rose-200 bg-rose-50 p-6 dark:border-rose-900/50 dark:bg-rose-900/10">
            <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
              <AlertCircle size={20} />
              <h3 className="font-bold">Preview Failed</h3>
            </div>
            <p className="text-sm text-rose-500 dark:text-rose-400">
              {error}
            </p>
          </div>
        </div>
      ) : (
        <iframe
          ref={iframeRef}
          title="UIForge Preview"
          className="h-full w-full border-none shadow-sm"
          sandbox="allow-scripts allow-modals"
        />
      )}
    </div>
  );
}
