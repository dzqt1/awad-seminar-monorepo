export interface Item22 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute22(input: Item22): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}