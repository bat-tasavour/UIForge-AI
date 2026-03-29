import { create } from 'zustand';
import { ProjectAST } from '../features/pipeline/ast';

export type PipelineStage = 
  | 'idle'
  | 'input'
  | 'parsing'
  | 'ast_generation'
  | 'component_extraction'
  | 'token_extraction'
  | 'code_generation'
  | 'refactoring'
  | 'completed'
  | 'failed';

interface GenerationState {
  currentStage: PipelineStage;
  progress: number; // 0-100
  error: string | null;
  generationId: string | null;
  ast: ProjectAST | null;
  generatedCode: { filePath: string; content: string }[] | null;
  
  // Actions
  setStage: (stage: PipelineStage, progress: number) => void;
  setError: (error: string) => void;
  setGenerationData: (id: string, ast: ProjectAST, code: { filePath: string; content: string }[]) => void;
  reset: () => void;
}

export const useGenerationStore = create<GenerationState>((set) => ({
  currentStage: 'idle',
  progress: 0,
  error: null,
  generationId: null,
  ast: null,
  generatedCode: null,

  setStage: (stage, progress) => set({ currentStage: stage, progress }),
  setError: (error) => set({ error, currentStage: 'failed' }),
  setGenerationData: (id, ast, code) => set({ generationId: id, ast, generatedCode: code, currentStage: 'completed', progress: 100 }),
  reset: () => set({ currentStage: 'idle', progress: 0, error: null, generationId: null, ast: null, generatedCode: null }),
}));
