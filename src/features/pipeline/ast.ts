export type AstNodeType = 'Container' | 'Text' | 'Image' | 'Button' | 'Input' | 'List' | 'ListItem' | 'Icon' | 'Nav' | 'Link' | 'Section';

export interface UIForgeNode {
  id: string;
  type: AstNodeType;
  layout: 'flex' | 'grid' | 'block' | 'inline' | 'inline-block' | 'absolute';
  children: UIForgeNode[];
  props: {
    text?: string;
    label?: string;
    placeholder?: string;
    src?: string;
    href?: string;
    [key: string]: any;
  };
  styles: {
    // Layout
    display?: string;
    flexDirection?: 'row' | 'column';
    alignItems?: string;
    justifyContent?: string;
    gap?: string;
    width?: string;
    height?: string;
    padding?: string;
    margin?: string;

    // Visuals
    backgroundColor?: string;
    backgroundImage?: string;
    borderRadius?: string;
    borderWidth?: string;
    borderColor?: string;
    boxShadow?: string;
    opacity?: string;

    // Typography
    color?: string;
    fontSize?: string;
    fontWeight?: string;
    textAlign?: string;
    lineHeight?: string;
    letterSpacing?: string;
    fontFamily?: string;

    // Misc
    zIndex?: string;
    cursor?: string;
    overflow?: string;
  };
  semanticName?: string;
}

export interface DesignTokens {
  colors: Record<string, string>;
  spacing: Record<string, string>;
  typography: Record<string, string>;
  shadows: Record<string, string>;
}

export interface ComponentDefinition {
  name: string;
  ast: UIForgeNode;
  propsInterface: Record<string, string>;
}

export interface ProjectAST {
  root: UIForgeNode;
  components: ComponentDefinition[];
  tokens: DesignTokens;
}

