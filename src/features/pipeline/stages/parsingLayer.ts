import { AIService } from '@/services/ai/openai';
import { PipelineInput } from './inputLayer';

export interface RawStructure {
  elements: any[];
  layout: string;
  metadata: {
    [key: string]: any;
  };
}

export const parseInput = async (input: PipelineInput): Promise<RawStructure> => {
  console.log('[Parsing Layer] Starting high-fidelity input parsing...');

  if (input.type === 'image' || input.type === 'url') {
    const visionResponse = await AIService.callVision({
      prompt: `Act as a senior Vision Systems Architect and UI Compiler.
      LLMs typically fail at UI design (25% accuracy) because they hallucinate "standard" sizes rather than measuring the actual pixels. 
      To achieve 100% fidelity, you must use a 'Dual-Pass Geometric Reasoning' process:

      PASS 1: MENTAL TRACING (Internal Chain-of-Thought)
      - Map the image to a 1200px wide virtual canvas.
      - Measure the exact width/height of every major section (Sidebar, Header, Content).
      - Calculate the EXACT percentage: (Element Width / Parent Width) * 100.
      - Ensure the sum of sibling widths + gaps does not exceed 100%.

      PASS 2: STRUCTURAL COMPILATION (JSON Output)
      - Construct a recursive tree where every node has a "box" [t, l, w, h] in percentages.
      - Be obsessive about "bad sizes". If a sidebar is narrow, do not guess 25%; measure it (e.g., 14.5%).
      - Identify the layout engine: "flex-row" (Horizontal flow), "flex-col" (Vertical flow), or "grid" (Matrix).
      - Extract specific visual tokens: (exact #hex, exact px for borderRadius, exact px for fontSize).

      Respond ONLY with a JSON object:
      {
        "canvas": { "w": 1200, "h": "variable" },
        "elements": [
          {
            "type": "container|nav|button|input|text|image",
            "box": { "t": number, "l": number, "w": number, "h": number },
            "styles": {
              "display": "flex|block|grid",
              "flexDirection": "row|column",
              "gap": "px",
              "padding": "px",
              "backgroundColor": "#hex",
              "color": "#hex",
              "borderRadius": "px",
              "fontSize": "px",
              "fontWeight": "number",
              "textAlign": "left|center|right"
            },
            "content": "exact text",
            "children": [ ... ]
          }
        ]
      }`,
      imageBase64: input.type === 'image' ? input.content : undefined,
      imageUrl: input.type === 'url' ? input.content : undefined,
    });

    return visionResponse as RawStructure;
  } else {
    // text input fallback
    return {
      elements: [
        { type: 'text', content: input.content },
      ],
      layout: 'flex-col',
      metadata: {},
    };
  }
};
