"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Clock, ExternalLink, Zap, AlertCircle, CheckCircle2, Loader2, Search } from "lucide-react";
import { motion } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/utils/cn";

interface Generation {
  _id: string;
  inputType: 'image' | 'url' | 'text';
  status: 'pending' | 'parsing' | 'generating' | 'completed' | 'failed';
  sourceUrl?: string;
  sourceImageId?: string;
  createdAt: string;
}

export default function Dashboard() {
  const [generations, setGenerations] = useState<Generation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchGenerations() {
      try {
        const res = await fetch("/api/projects");
        const data = await res.json();
        setGenerations(data);
      } catch (err) {
        console.error("Failed to fetch generations", err);
      } finally {
        setLoading(false);
      }
    }
    fetchGenerations();
  }, []);

  const getStatusIcon = (status: Generation["status"]) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="text-emerald-500" size={18} />;
      case "failed":
        return <AlertCircle className="text-rose-500" size={18} />;
      case "pending":
      case "parsing":
      case "generating":
        return <Loader2 className="animate-spin text-indigo-500" size={18} />;
      default:
        return null;
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Dashboard
          </h1>
          <p className="mt-1 text-zinc-500 dark:text-zinc-400">
            Manage your AI-powered UI generations.
          </p>
        </div>
        <Link
          href="/new"
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-indigo-500 hover:scale-105 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          <Plus size={18} />
          New Generation
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50">
            <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">
                Recent Generations
              </h2>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Search..."
                  className="h-9 w-64 rounded-md border border-zinc-200 bg-zinc-50 pl-9 text-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                />
              </div>
            </div>

            <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="animate-pulse p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-lg bg-zinc-100 dark:bg-zinc-800" />
                        <div className="space-y-2">
                          <div className="h-4 w-32 rounded bg-zinc-100 dark:bg-zinc-800" />
                          <div className="h-3 w-24 rounded bg-zinc-50 dark:bg-zinc-900" />
                        </div>
                      </div>
                      <div className="h-4 w-20 rounded bg-zinc-100 dark:bg-zinc-800" />
                    </div>
                  </div>
                ))
              ) : generations.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-12 text-center">
                  <div className="rounded-full bg-zinc-100 p-4 dark:bg-zinc-800">
                    <Zap size={32} className="text-zinc-400" />
                  </div>
                  <h3 className="mt-4 text-lg font-medium text-zinc-900 dark:text-white">
                    No generations yet
                  </h3>
                  <p className="mt-1 text-zinc-500 dark:text-zinc-400">
                    Start by creating your first UI from a URL or image.
                  </p>
                  <Link
                    href="/new"
                    className="mt-6 text-sm font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                  >
                    Create now &rarr;
                  </Link>
                </div>
              ) : (
                generations.map((gen, index) => (
                  <motion.div
                    key={gen._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="group flex items-center justify-between p-6 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 bg-white shadow-sm dark:border-zinc-700 dark:bg-zinc-800">
                        <span className="text-xs font-bold uppercase text-zinc-500 dark:text-zinc-400">
                          {gen.inputType.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <Link
                          href={`/project/${gen._id}`}
                          className="text-sm font-semibold text-zinc-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
                        >
                          {gen.sourceUrl || "New UI Generation"}
                        </Link>
                        <div className="mt-1 flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                          <Clock size={12} />
                          {formatDistanceToNow(new Date(gen.createdAt), {
                            addSuffix: true,
                          })}
                          <span className="mx-1">•</span>
                          <span className="capitalize">{gen.inputType}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-1.5 rounded-full border border-zinc-200 px-2.5 py-0.5 text-xs font-medium dark:border-zinc-700">
                        {getStatusIcon(gen.status)}
                        <span className="capitalize">{gen.status}</span>
                      </div>
                      <Link
                        href={`/project/${gen._id}`}
                        className="rounded-md p-2 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-700 dark:hover:text-white"
                      >
                        <ExternalLink size={18} />
                      </Link>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="rounded-xl border border-zinc-200 bg-indigo-600 p-6 text-white shadow-lg shadow-indigo-200 dark:border-indigo-500 dark:shadow-none">
            <h3 className="text-lg font-bold">Pro Features</h3>
            <p className="mt-2 text-indigo-100 text-sm">
              Unlock advanced refactoring, multi-page generation, and custom
              design system integration.
            </p>
            <button className="mt-6 w-full rounded-lg bg-white px-4 py-2 text-sm font-bold text-indigo-600 transition-transform hover:scale-105 active:scale-95">
              Upgrade Now
            </button>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50">
            <h3 className="font-semibold text-zinc-900 dark:text-white">
              Statistics
            </h3>
            <div className="mt-4 space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-zinc-500 dark:text-zinc-400">Total Generations</span>
                <span className="font-medium">{generations.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-zinc-500 dark:text-zinc-400">Success Rate</span>
                <span className="font-medium">92%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
