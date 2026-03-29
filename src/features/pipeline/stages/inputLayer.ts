export type InputType = 'url' | 'image' | 'text';

export interface PipelineInput {
  type: InputType;
  content: string;
}

export const validateInput = (input: PipelineInput): boolean => {
  if (!input.content || input.content.trim().length === 0) {
    throw new Error('Input content cannot be empty.');
  }

  switch (input.type) {
    case 'url':
      try {
        new URL(input.content);
        return true;
      } catch {
        throw new Error('Invalid URL provided.');
      }
    case 'image':
      // Basic check for base64 or placeholder text in prototype
      if (!input.content.startsWith('data:image/') && !input.content.includes('base64') && input.content.length < 3) {
        throw new Error('Invalid image format. Provide a base64 string or a descriptive name.');
      }
      return true;
    case 'text':
      if (input.content.length < 5) {
        throw new Error('Text input too short for meaningful analysis.');
      }
      return true;
    default:
      throw new Error('Unsupported input type.');
  }
};
