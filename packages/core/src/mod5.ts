export interface Item5 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute5(input: Item5): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}