export interface Item36 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute36(input: Item36): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}