export interface Item6 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute6(input: Item6): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}