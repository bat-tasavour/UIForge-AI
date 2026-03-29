"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Globe, 
  ImageIcon, 
  Type, 
  ArrowRight, 
  Loader2, 
  CheckCircle2, 
  AlertCircle,
  Zap,
  ChevronRight
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useGenerationStore, PipelineStage } from "@/store/generationStore";
import { cn } from "@/utils/cn";

const INPUT_TYPES = [
  { 
    id: "url", 
    label: "Website URL", 
    description: "Convert any live website to React code", 
    icon: Globe,
    placeholder: "https://example.com"
  },
  { 
    id: "image", 
    label: "Screenshot", 
    description: "Upload a UI design or screenshot", 
    icon: ImageIcon,
    placeholder: "Paste image URL or ID"
  },
  { 
    id: "text", 
    label: "Prompt", 
    description: "Describe the UI in natural language", 
    icon: Type,
    placeholder: "A modern login page with dark mode..."
  },
];

const STAGES: { id: PipelineStage; label: string }[] = [
  { id: 'input', label: 'Processing Input' },
  { id: 'parsing', label: 'Analyzing Structure' },
  { id: 'ast_generation', label: 'Generating AST' },
  { id: 'code_generation', label: 'Writing React Code' },
  { id: 'completed', label: 'Finalizing' },
];

export default function NewGenerationPage() {
  const router = useRouter();
  const [inputType, setInputType] = useState<any>("url");
  const [inputValue, setInputValue] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { 
    currentStage, 
    progress, 
    error, 
    setStage, 
    setError, 
    setGenerationData, 
    reset 
  } = useGenerationStore();

  useEffect(() => {
    reset();
  }, [reset]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue) return;

    setIsSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inputType, payload: inputValue }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to start generation");

      const generationId = data.id;
      startPolling(generationId);
    } catch (err: any) {
      setError(err.message);
      setIsSubmitting(false);
    }
  };

  const startPolling = (id: string) => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/generate/${id}`);
        const data = await res.json();

        if (data.status === "completed") {
          clearInterval(interval);
          setGenerationData(id, data.ast, data.generatedCode);
          router.push(`/project/${id}`);
        } else if (data.status === "failed") {
          clearInterval(interval);
          setError("Generation failed. Please try again.");
          setIsSubmitting(false);
        } else {
          setStage(data.stage as PipelineStage, data.progress);
        }
      } catch (err) {
        console.error("Polling error:", err);
      }
    }, 2000);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-5xl">
          Build UI with <span className="text-indigo-600">AI</span>
        </h1>
        <p className="mt-4 text-lg text-zinc-500 dark:text-zinc-400">
          Turn your ideas, URLs, or screenshots into high-quality React components instantly.
        </p>
      </motion.div>

      <div className="mt-12 space-y-8">
        {!isSubmitting ? (
          <motion.form
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onSubmit={handleSubmit}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {INPUT_TYPES.map((type) => {
                const isSelected = inputType === type.id;
                return (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => {
                      setInputType(type.id);
                      setInputValue("");
                    }}
                    className={cn(
                      "relative flex flex-col items-center gap-3 rounded-xl border-2 p-6 transition-all",
                      isSelected
                        ? "border-indigo-600 bg-indigo-50/50 dark:bg-indigo-900/10 shadow-sm"
                        : "border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900"
                    )}
                  >
                    <type.icon 
                      size={24} 
                      className={isSelected ? "text-indigo-600" : "text-zinc-400"} 
                    />
                    <div className="text-center">
                      <p className={cn("text-sm font-bold", isSelected ? "text-indigo-600" : "text-zinc-900 dark:text-white")}>
                        {type.label}
                      </p>
                    </div>
                    {isSelected && (
                      <div className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white">
                        <CheckCircle2 size={12} />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="group relative rounded-xl border-2 border-zinc-200 bg-white transition-all focus-within:border-indigo-600 dark:border-zinc-800 dark:bg-zinc-900">
              {inputType === 'image' ? (
                <div className="flex w-full items-center px-5 py-4">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          setInputValue(reader.result as string);
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="hidden"
                    id="screenshot-upload"
                  />
                  <label 
                    htmlFor="screenshot-upload" 
                    className="flex w-full cursor-pointer items-center justify-between text-zinc-500"
                  >
                    <span className="truncate">
                      {inputValue.startsWith('data:image') ? "Image selected" : "Click to upload screenshot"}
                    </span>
                    <ImageIcon size={18} />
                  </label>
                </div>
              ) : (
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={INPUT_TYPES.find(t => t.id === inputType)?.placeholder}
                  className="w-full bg-transparent px-5 py-4 text-lg outline-none dark:text-white"
                />
              )}
              <button
                type="submit"
                disabled={!inputValue}
                className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-600 text-white transition-transform hover:scale-105 active:scale-95 disabled:bg-zinc-200 disabled:text-zinc-400 dark:disabled:bg-zinc-800"
              >
                <ArrowRight size={20} />
              </button>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-2 rounded-lg bg-rose-50 p-4 text-sm font-medium text-rose-600 dark:bg-rose-900/10 dark:text-rose-400"
              >
                <AlertCircle size={18} />
                {error}
              </motion.div>
            )}
          </motion.form>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-8 rounded-2xl border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600 text-white">
                  <Zap size={20} fill="currentColor" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                    Generating your UI
                  </h3>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    This usually takes about 30-60 seconds...
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-black text-indigo-600">{progress}%</p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="relative h-3 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
              <motion.div
                className="absolute inset-y-0 left-0 bg-indigo-600"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>

            {/* Steps */}
            <div className="space-y-4">
              {STAGES.map((stage, idx) => {
                const isCompleted = idx < STAGES.findIndex(s => s.id === currentStage) || currentStage === 'completed';
                const isCurrent = currentStage === stage.id;
                
                return (
                  <div 
                    key={stage.id} 
                    className={cn(
                      "flex items-center justify-between rounded-lg p-3 transition-colors",
                      isCurrent ? "bg-indigo-50 dark:bg-indigo-900/10" : "opacity-50"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold",
                        isCompleted ? "bg-emerald-500 text-white" : isCurrent ? "bg-indigo-600 text-white" : "bg-zinc-200 dark:bg-zinc-800 text-zinc-500"
                      )}>
                        {isCompleted ? <CheckCircle2 size={14} /> : idx + 1}
                      </div>
                      <span className={cn("text-sm font-medium", isCurrent ? "text-indigo-600 dark:text-indigo-400" : "text-zinc-600 dark:text-zinc-400")}>
                        {stage.label}
                      </span>
                    </div>
                    {isCurrent && <Loader2 size={16} className="animate-spin text-indigo-600" />}
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </div>

      <div className="mt-20">
        <h3 className="text-center text-sm font-semibold uppercase tracking-wider text-zinc-400">
          Featured Examples
        </h3>
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {[
            { title: "SaaS Dashboard", type: "URL", value: "https://linear.app" },
            { title: "Mobile App", type: "Screenshot", value: "Apple Health Screenshot" },
          ].map((example, i) => (
            <button
              key={i}
              onClick={() => { setInputType(example.type === "URL" ? "url" : "image"); setInputValue(example.value); }}
              className="flex items-center justify-between rounded-xl border border-zinc-200 p-4 transition-colors hover:border-indigo-600 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800"
            >
              <div className="flex items-center gap-3">
                <div className="h-2 w-2 rounded-full bg-indigo-500" />
                <div className="text-left">
                  <p className="text-sm font-bold text-zinc-900 dark:text-white">{example.title}</p>
                  <p className="text-xs text-zinc-500">{example.value}</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-zinc-400" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
