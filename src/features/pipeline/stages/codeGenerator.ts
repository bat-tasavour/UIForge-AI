import { ProjectAST, UIForgeNode } from '../ast';

export interface GeneratedFile {
  filePath: string;
  content: string;
}

const styleToTailwind = (styles: UIForgeNode['styles']): string => {
  const classes: string[] = [];

  // 1. Layout Base (Flex/Grid)
  if (styles.display === 'flex') {
    classes.push('flex');
    classes.push(styles.flexDirection === 'column' ? 'flex-col' : 'flex-row');
    if (styles.alignItems) classes.push(`items-[${styles.alignItems}]`);
    if (styles.justifyContent) classes.push(`justify-[${styles.justifyContent}]`);
    if (styles.gap) classes.push(`gap-[${styles.gap}]`);
  } else if (styles.display === 'grid') {
    classes.push('grid');
    if (styles.gap) classes.push(`gap-[${styles.gap}]`);
  }

  // 2. Sizing with standardized fallbacks
  if (styles.width) {
    if (styles.width === '100%') classes.push('w-full');
    else if (styles.width === '50%') classes.push('w-1/2');
    else if (styles.width === '33.33%') classes.push('w-1/3');
    else if (styles.width === '25%') classes.push('w-1/4');
    else if (styles.width === '20%') classes.push('w-1/5');
    else if (styles.width.endsWith('%')) classes.push(`w-[${styles.width}]`);
    else classes.push(`w-[${styles.width}]`);
  } else {
    classes.push('w-full');
  }

  if (styles.height && styles.height !== 'auto') {
    if (styles.height === '100%') classes.push('h-full');
    else if (styles.height === '100vh') classes.push('h-screen');
    else classes.push(`h-[${styles.height}]`);
  }

  // 3. Spacing, Visuals & Typography
  if (styles.padding) classes.push(`p-[${styles.padding}]`);
  if (styles.margin) classes.push(`m-[${styles.margin}]`);
  if (styles.backgroundColor) classes.push(`bg-[${styles.backgroundColor}]`);
  if (styles.borderRadius) classes.push(`rounded-[${styles.borderRadius}]`);
  if (styles.borderWidth) classes.push(`border-[${styles.borderWidth}]`);
  if (styles.borderColor) classes.push(`border-[${styles.borderColor}]`);
  if (styles.boxShadow) classes.push(`shadow-[${styles.boxShadow}]`);
  if (styles.color) classes.push(`text-[${styles.color}]`);
  if (styles.fontSize) classes.push(`text-[${styles.fontSize}]`);
  if (styles.fontWeight) classes.push(`font-[${styles.fontWeight}]`);
  if (styles.textAlign) classes.push(`text-${styles.textAlign}`);

  return classes.join(' ').trim();
};

const nodeToReact = (node: UIForgeNode): string => {
  const className = styleToTailwind(node.styles);
  
  // Recursively render children
  const childrenHtml = (node.children || []).map(nodeToReact).join('\n');

  // Logic to ensure empty containers are visible for debugging/layout
  const fallbackContent = !childrenHtml && !node.props.text ? '<!-- Empty Container -->' : '';

  switch (node.type) {
    case 'Button':
      return `<button className="${className}">${node.props.text || 'Action'}</button>`;
    case 'Text':
      return `<p className="${className}">${node.props.text || '...'}</p>`;
    case 'Image':
      return `<img src="${node.props.src || 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=2426&auto=format&fit=crop'}" alt="ui" className="${className} min-h-[50px] bg-zinc-100" />`;
    case 'Input':
      return `<input type="text" placeholder="${node.props.placeholder || 'Type here...'}" className="${className}" />`;
    case 'Link':
      return `<a href="${node.props.href || '#'}" className="${className}">${node.props.text || 'Link'}</a>`;
    case 'Icon':
      return `<div className="${className} inline-block">Icon</div>`;
    default:
      // Recursive Container with min-height safety
      const containerStyle = node.children.length === 0 ? 'min-h-[20px]' : '';
      return `<div className="${className} ${containerStyle}">\n${childrenHtml || fallbackContent}\n</div>`;
  }
};

/**
 * Generates Next.js/Tailwind code files based on the ProjectAST.
 */
export const generateCode = (ast: ProjectAST): GeneratedFile[] => {
  console.log('[Code Generator] Transforming AST into 100% Fidelity React Structure...');

  const pageContent = `
import React from 'react';

export default function GeneratedPage() {
  return (
    <div className="min-h-screen w-full bg-white font-sans">
      ${nodeToReact(ast.root)}
    </div>
  );
}
  `.trim();

  // Create simple component files for extracted components
  const componentFiles = ast.components.map((comp) => ({
    filePath: `components/${comp.name}.tsx`,
    content: `
import React from 'react';

export default function ${comp.name}(props: Record<string, string | number | boolean | undefined>) {
  return (
    <div className="p-4 bg-gray-100 rounded">
      {/* Extracted Component Placeholder */}
      <span className="text-sm font-bold">${comp.name}</span>
      {props.children as React.ReactNode}
    </div>
  );
}
    `.trim(),
  }));

  return [
    {
      filePath: 'app/page.tsx',
      content: pageContent,
    },
    ...componentFiles,
  ];
};
