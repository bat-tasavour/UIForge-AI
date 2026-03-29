"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { 
  FileCode, 
  Eye, 
  ChevronRight, 
  ChevronDown, 
  Folder, 
  File, 
  Download, 
  Copy,
  Check,
  Terminal,
  Zap
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useGenerationStore } from "@/store/generationStore";
import { cn } from "@/utils/cn";
import LivePreview from "@/components/LivePreview";

type Tab = 'preview' | 'code';

export default function ProjectViewerPage() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState<Tab>('code');
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  const { 
    generatedCode, 
    setGenerationData 
  } = useGenerationStore();

  useEffect(() => {
    async function fetchProject() {
      if (generatedCode && generatedCode.length > 0) {
        setSelectedFile(generatedCode[0].filePath);
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/generate/${id}`);
        const data = await res.json();
        
        if (data.status === 'completed') {
          setGenerationData(data.id, data.ast, data.generatedCode);
          if (data.generatedCode?.length > 0) {
            setSelectedFile(data.generatedCode[0].filePath);
          }
        }
      } catch (err) {
        console.error("Failed to fetch project", err);
      } finally {
        setLoading(false);
      }
    }

    fetchProject();
  }, [id, generatedCode, setGenerationData]);

  const activeFileContent = generatedCode?.find(f => f.filePath === selectedFile)?.content || "";

  const handleCopy = () => {
    navigator.clipboard.writeText(activeFileContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-64px)] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 size={40} className="animate-spin text-indigo-600" />
          <p className="text-zinc-500 font-medium">Loading project assets...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-64px)] flex-col overflow-hidden bg-white dark:bg-black">
      {/* Header */}
      <div className="flex h-14 items-center justify-between border-b border-zinc-200 px-4 dark:border-zinc-800">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 rounded-md bg-zinc-100 px-2 py-1 dark:bg-zinc-800">
            <Zap size={14} className="text-indigo-600" />
            <span className="text-xs font-bold text-zinc-600 dark:text-zinc-400">PROJECT ID: {id}</span>
          </div>
          <div className="h-4 w-px bg-zinc-200 dark:bg-zinc-800" />
          <div className="flex gap-1">
            {(['preview', 'code'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                  activeTab === tab 
                    ? "bg-indigo-600 text-white shadow-sm" 
                    : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white"
                )}
              >
                {tab === 'preview' ? <Eye size={16} /> : <FileCode size={16} />}
                <span className="capitalize">{tab}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 rounded-md border border-zinc-200 px-3 py-1.5 text-sm font-medium text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900">
            <Download size={16} />
            Export
          </button>
          <button className="flex items-center gap-2 rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200">
            Deploy
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {activeTab === 'code' ? (
          <>
            {/* File Explorer */}
            <div className="w-64 flex-shrink-0 border-r border-zinc-200 bg-zinc-50/50 dark:border-zinc-800 dark:bg-zinc-900/30">
              <div className="p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">Files</p>
                <div className="mt-4 space-y-1">
                  {generatedCode?.map((file) => (
                    <button
                      key={file.filePath}
                      onClick={() => setSelectedFile(file.filePath)}
                      className={cn(
                        "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors",
                        selectedFile === file.filePath
                          ? "bg-white text-indigo-600 shadow-sm ring-1 ring-zinc-200 dark:bg-zinc-800 dark:text-indigo-400 dark:ring-zinc-700"
                          : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white"
                      )}
                    >
                      <File size={14} />
                      <span className="truncate">{file.filePath}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Code Pane */}
            <div className="relative flex-1 overflow-hidden bg-white dark:bg-zinc-950">
              <div className="flex h-10 items-center justify-between border-b border-zinc-200 bg-zinc-50/50 px-4 dark:border-zinc-800 dark:bg-zinc-900/50">
                <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {selectedFile}
                </span>
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-400"
                >
                  {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                  {copied ? "Copied!" : "Copy Code"}
                </button>
              </div>
              <div className="h-full overflow-auto p-6 font-mono text-sm leading-relaxed">
                <pre className="text-zinc-800 dark:text-zinc-300">
                  <code>{activeFileContent}</code>
                </pre>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 bg-zinc-100 dark:bg-zinc-900">
            <LivePreview code={activeFileContent} />
          </div>
        )}
      </div>
    </div>
  );
}

function Loader2({ size, className }: { size: number, className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("animate-spin", className)}
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}
