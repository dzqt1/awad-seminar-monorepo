export interface Item43 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute43(input: Item43): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}