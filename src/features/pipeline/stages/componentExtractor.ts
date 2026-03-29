import { UIForgeNode, ComponentDefinition } from '../ast';

/**
 * Heuristic-based component extraction.
 * Finds repeating structures and abstracts them.
 */
export const extractComponents = (root: UIForgeNode): ComponentDefinition[] => {
  console.log('[Component Extractor] Analyzing AST for repeating patterns...');

  // Simple mock logic: If we have multiple children with the same type and props,
  // we could extract them. For now, let's just create one mock component if children exist.

  const components: ComponentDefinition[] = [];

  if (root.children.length > 1) {
    const firstChild = root.children[0];
    // Mock extraction of the first child as a generic component
    components.push({
      name: `Custom${firstChild.type}`,
      ast: JSON.parse(JSON.stringify(firstChild)), // Deep copy
      propsInterface: {
        text: 'string',
        className: 'string',
      },
    });
  }

  return components;
};
