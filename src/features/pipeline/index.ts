import { ProjectAST } from './ast';
import { PipelineInput, validateInput } from './stages/inputLayer';
import { parseInput } from './stages/parsingLayer';
import { generateAST } from './stages/astGenerator';
import { extractComponents } from './stages/componentExtractor';
import { extractTokens } from './stages/tokenExtractor';
import { generateCode, GeneratedFile } from './stages/codeGenerator';
import { refactorCode } from './stages/refactorLayer';

export interface PipelineResult {
  ast: ProjectAST;
  files: GeneratedFile[];
}

/**
 * Main Orchestrator for UIForge AI Pipeline.
 */
export async function runPipeline(input: PipelineInput): Promise<PipelineResult> {
  console.log('[Pipeline] Starting UI Generation Pipeline...');

  // 1. Validate Input
  validateInput(input);

  // 2. Parsing Layer (Vision/LLM)
  const rawStructure = await parseInput(input);

  // 3. AST Generator
  const rootNode = generateAST(rawStructure);

  // 4. Component Extractor
  const components = extractComponents(rootNode);

  // 5. Token Extractor
  const tokens = extractTokens(rootNode);

  const projectAST: ProjectAST = {
    root: rootNode,
    components,
    tokens,
  };

  // 6. Code Generator
  let files = generateCode(projectAST);

  // 7. Refactor Layer
  files = await refactorCode(files);

  console.log('[Pipeline] Pipeline complete! Generated code and AST ready.');

  return {
    ast: projectAST,
    files,
  };
}
