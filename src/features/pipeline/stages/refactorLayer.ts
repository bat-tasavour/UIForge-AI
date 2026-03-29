import { AIService } from '@/services/ai/openai';
import { GeneratedFile } from './codeGenerator';

/**
 * Helper to extract code blocks from Markdown responses.
 */
function extractCode(content: string): string {
  const codeBlockRegex = /```(?:tsx|typescript|javascript|jsx)?\n([\s\S]*?)```/i;
  const match = content.match(codeBlockRegex);
  if (match && match[1]) {
    return match[1].trim();
  }
  return content.trim();
}

/**
 * Passes generated code through LLM for final polish and refactor.
 * CRITICAL: The LLM must NOT remove elements or change the structural layout.
 */
export const refactorCode = async (files: GeneratedFile[]): Promise<GeneratedFile[]> => {
  console.log('[Refactor Layer] Polishing generated code (Non-Destructive Mode)...');

  // For this high-fidelity version, we'll keep the AI's structural output 
  // and only use the LLM to fix potential syntax errors or minor naming issues.
  const refactoredFiles = await Promise.all(
    files.map(async (file) => {
      const prompt = `You are a Senior React Quality Assurance Engineer. 
      Your task is to take the following AI-generated React code and perform ONLY these specific actions:
      1. Fix any syntax errors or broken JSX tags.
      2. Ensure Tailwind classes are formatted correctly.
      3. Improve component or variable names ONLY if they are generic (e.g., div1, div2).
      
      STRICT PROHIBITIONS:
      - DO NOT remove any HTML elements or components.
      - DO NOT simplify the layout.
      - DO NOT replace the code with a template.
      - DO NOT add explanations.
      
      Respond ONLY with the corrected code.
      
      Code to process:
      ${file.content}`;
      
      try {
        const refactoredResponse = await AIService.callLLM({
          messages: [
            { role: 'system', content: 'You are a code-safe refactor engine. You never delete structural content.' },
            { role: 'user', content: prompt },
          ],
          model: 'gpt-4o',
          temperature: 0.1, // Lower temperature for more deterministic/safe output
        });

        const refactoredContent = extractCode(refactoredResponse);

        // Safety check: If the refactored code is significantly shorter than the original, 
        // it likely hallucinated an empty page. Revert to original.
        if (refactoredContent.length < file.content.length * 0.5) {
          console.warn('[Refactor Layer] Detected destructive refactor, skipping...');
          return file;
        }

        return {
          ...file,
          content: `// Refactored & Polished by UIForge AI\n${refactoredContent}`,
        };
      } catch (error) {
        console.error('[Refactor Layer] Failed, falling back to original code.');
        return file;
      }
    })
  );

  return refactoredFiles;
};
