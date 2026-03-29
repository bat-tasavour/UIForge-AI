/**
 * OpenAI Service for UIForge AI
 * This provides a typed wrapper around LLM and Vision API calls.
 */

import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface LLMMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LLMRequest {
  messages: LLMMessage[];
  model?: string;
  temperature?: number;
}

export interface VisionRequest {
  prompt: string;
  imageBase64?: string;
  imageUrl?: string;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const AIService = {
  /**
   * Generates or refactors code using an LLM.
   */
  async callLLM(request: LLMRequest): Promise<string> {
    console.log(`[AI Service] Calling LLM with model: ${request.model || 'gpt-4o'}`);

    if (!process.env.OPENAI_API_KEY) {
      console.warn('[AI Service] No API Key found, using mock response.');
      await sleep(1500);
      return request.messages[request.messages.length - 1].content.includes('Refactor') 
        ? `// Mock Refactor: Applied performance optimizations.\nexport default function App() {\n  return <div>Mock UI</div>;\n}`
        : `export default function App() {\n  return <div>Generated UI</div>;\n}`;
    }

    try {
      const completion = await openai.chat.completions.create({
        model: request.model || 'gpt-4o',
        messages: request.messages as any,
        temperature: request.temperature ?? 0.7,
      });

      return completion.choices[0].message.content || '';
    } catch (error) {
      console.error('[AI Service] OpenAI LLM Error:', error);
      throw error;
    }
  },

  /**
   * Parses an image or URL into a raw structural description using Vision API.
   */
  async callVision(request: VisionRequest): Promise<unknown> {
    console.log(`[AI Service] Calling Vision API for layout analysis.`);

    if (!process.env.OPENAI_API_KEY) {
      console.warn('[AI Service] No API Key found, using mock response.');
      await sleep(2000);
      
      // Provide a varied mock based on whether it's a URL or Image
      if (request.imageUrl?.includes('google')) {
         return {
           canvas: { w: 1200, h: 800 },
           elements: [
             { 
               type: 'nav', 
               box: { t: 0, l: 0, w: 100, h: 8 },
               styles: { display: 'flex', flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: '20px', padding: '10px 40px', backgroundColor: '#ffffff' },
               children: [
                 { type: 'text', content: 'Gmail', styles: { fontSize: '14px', color: '#1a0dab' } },
                 { type: 'text', content: 'Images', styles: { fontSize: '14px', color: '#1a0dab' } },
                 { type: 'button', content: 'Sign In', styles: { backgroundColor: '#1a73e8', color: '#ffffff', padding: '8px 24px', borderRadius: '4px', fontSize: '14px' } }
               ]
             },
             {
               type: 'container',
               box: { t: 30, l: 0, w: 100, h: 40 },
               styles: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '30px' },
               children: [
                 { type: 'text', content: 'Google', styles: { fontSize: '92px', fontWeight: 'bold', color: '#4285f4' } },
                 { type: 'input', styles: { width: '584px', height: '44px', borderRadius: '22px', borderWidth: '1px', borderColor: '#dfe1e5', padding: '0 20px' }, props: { placeholder: 'Search Google or type a URL' } },
                 { 
                   type: 'container', 
                   styles: { display: 'flex', flexDirection: 'row', gap: '12px' },
                   children: [
                     { type: 'button', content: 'Google Search', styles: { backgroundColor: '#f8f9fa', color: '#3c4043', padding: '8px 16px', borderRadius: '4px', fontSize: '14px' } },
                     { type: 'button', content: "I'm Feeling Lucky", styles: { backgroundColor: '#f8f9fa', color: '#3c4043', padding: '8px 16px', borderRadius: '4px', fontSize: '14px' } }
                   ]
                 }
               ]
             }
           ]
         };
      }

      // Default High-Fidelity Dashboard Mock
      return {
        canvas: { w: 1200, h: 1000 },
        elements: [
          {
            type: 'nav',
            box: { t: 0, l: 0, w: 100, h: 10 },
            styles: { display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: '0 40px', backgroundColor: '#1f2937' },
            children: [
              { type: 'text', content: 'UIForge AI', styles: { fontSize: '24px', fontWeight: 'bold', color: '#ffffff' } },
              { 
                type: 'container', 
                styles: { display: 'flex', flexDirection: 'row', gap: '20px' },
                children: [
                  { type: 'text', content: 'Dashboard', styles: { color: '#ffffff', opacity: '0.8' } },
                  { type: 'text', content: 'Projects', styles: { color: '#ffffff', opacity: '0.8' } },
                  { type: 'button', content: 'New Generation', styles: { backgroundColor: '#4f46e5', color: '#ffffff', padding: '8px 16px', borderRadius: '6px' } }
                ]
              }
            ]
          },
          {
            type: 'container',
            box: { t: 15, l: 5, w: 90, h: 70 },
            styles: { display: 'flex', flexDirection: 'column', gap: '32px' },
            children: [
              { type: 'text', content: 'Project Statistics', styles: { fontSize: '32px', fontWeight: '800', color: '#111827' } },
              {
                type: 'container',
                styles: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' },
                children: [
                  { type: 'container', styles: { backgroundColor: '#ffffff', padding: '24px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }, children: [{ type: 'text', content: 'Total Projects' }, { type: 'text', content: '128', styles: { fontSize: '24px', fontWeight: 'bold' } }] },
                  { type: 'container', styles: { backgroundColor: '#ffffff', padding: '24px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }, children: [{ type: 'text', content: 'Active Users' }, { type: 'text', content: '1,024', styles: { fontSize: '24px', fontWeight: 'bold' } }] },
                  { type: 'container', styles: { backgroundColor: '#ffffff', padding: '24px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }, children: [{ type: 'text', content: 'Uptime' }, { type: 'text', content: '99.9%', styles: { fontSize: '24px', fontWeight: 'bold', color: '#059669' } }] }
                ]
              }
            ]
          }
        ]
      };
    }

    try {
      const content: any[] = [{ type: 'text', text: request.prompt + " Respond ONLY with a valid JSON object describing the UI structure." }];

      if (request.imageBase64) {
        content.push({
          type: 'image_url',
          image_url: { url: request.imageBase64 },
        });
      } else if (request.imageUrl) {
        content.push({
          type: 'image_url',
          image_url: { url: request.imageUrl },
        });
      }

      const response = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'user',
            content,
          },
        ],
        response_format: { type: 'json_object' },
      });

      const resultText = response.choices[0].message.content;
      return JSON.parse(resultText || '{}');
    } catch (error) {
      console.error('[AI Service] OpenAI Vision Error:', error);
      throw error;
    }
  },
};
