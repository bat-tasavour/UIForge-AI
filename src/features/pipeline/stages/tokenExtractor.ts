import { DesignTokens, UIForgeNode } from '../ast';

/**
 * Extracts design tokens (colors, spacing, typography) from the AST.
 */
export const extractTokens = (root: UIForgeNode): DesignTokens => {
  console.log('[Token Extractor] Extracting design tokens from high-fidelity AST styles...');

  const colors: Record<string, string> = {};
  const spacing: Record<string, string> = {
    'sm': '8px',
    'md': '16px',
    'lg': '24px'
  };
  const typography: Record<string, string> = {
    'font-sans': 'Inter, sans-serif'
  };
  const shadows: Record<string, string> = {};

  const collectTokens = (node: UIForgeNode) => {
    if (node.styles?.color) {
      const colorValue = node.styles.color;
      if (!Object.values(colors).includes(colorValue)) {
        const key = `brand-${Object.keys(colors).length + 1}`;
        colors[key] = colorValue;
      }
    }
    if (node.styles?.backgroundColor) {
      const colorValue = node.styles.backgroundColor;
      if (!Object.values(colors).includes(colorValue)) {
        const key = `bg-${Object.keys(colors).length + 1}`;
        colors[key] = colorValue;
      }
    }
    node.children.forEach(collectTokens);
  };

  collectTokens(root);

  // Defaults if none found
  if (Object.keys(colors).length === 0) {
    colors['primary'] = '#3b82f6';
    colors['text'] = '#111827';
  }

  return {
    colors,
    spacing,
    typography,
    shadows
  };
};
