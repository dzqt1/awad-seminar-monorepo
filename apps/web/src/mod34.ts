export interface Item34 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute34(input: Item34): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}