import { UIForgeNode, AstNodeType } from '../ast';
import { RawStructure } from './parsingLayer';

const mapType = (rawType: string): AstNodeType => {
  const t = rawType.toLowerCase();
  if (t.includes('nav') || t.includes('header')) return 'Nav';
  if (t.includes('card') || t.includes('container') || t.includes('div')) return 'Container';
  if (t.includes('button')) return 'Button';
  if (t.includes('text') || t.includes('label') || t.includes('p') || t.includes('span')) return 'Text';
  if (t.includes('image') || t.includes('img')) return 'Image';
  if (t.includes('input')) return 'Input';
  if (t.includes('list')) return 'List';
  if (t.includes('item')) return 'ListItem';
  if (t.includes('icon')) return 'Icon';
  if (t.includes('link') || t.includes('a')) return 'Link';
  if (t.includes('section')) return 'Section';
  return 'Container';
};

const mapStyles = (el: any): any => {
  const s = el.styles || {};
  const box = el.box || {};
  
  return {
    display: s.display || 'block',
    flexDirection: s.flexDirection,
    alignItems: s.alignItems,
    justifyContent: s.justifyContent,
    gap: s.gap,
    // Use the box-model from coordinates if available
    width: box.w ? `${box.w}%` : s.width,
    height: box.h ? `${box.h}%` : s.height,
    padding: s.padding,
    margin: s.margin,
    backgroundColor: s.backgroundColor,
    borderRadius: s.borderRadius,
    borderWidth: s.borderWidth,
    borderColor: s.borderColor,
    boxShadow: s.boxShadow,
    color: s.color,
    fontSize: s.fontSize,
    fontWeight: s.fontWeight,
    textAlign: s.textAlign,
    // Add position relative for box containers
    position: box.t !== undefined ? 'relative' : undefined,
    top: box.t !== undefined ? `${box.t}%` : undefined,
    left: box.l !== undefined ? `${box.l}%` : undefined,
  };
};

const buildNode = (el: any): UIForgeNode => {
  return {
    id: crypto.randomUUID(),
    type: mapType(el.type),
    layout: el.styles?.display as any || 'block',
    children: (el.children || []).map(buildNode),
    props: {
      text: el.content || el.text,
      ...el.props,
    },
    styles: mapStyles(el),
    semanticName: el.type,
  };
};

export const generateAST = (raw: RawStructure): UIForgeNode => {
  console.log('[AST Generator] Building Geometry-First UI Tree (Software 2.0)...');

  const root: UIForgeNode = {
    id: crypto.randomUUID(),
    type: 'Container',
    layout: 'block',
    children: (raw.elements || []).map(buildNode),
    props: {},
    styles: {
      width: '100%',
      height: '100%',
      backgroundColor: raw.metadata?.backgroundColor || '#ffffff',
    },
  };

  return root;
};
