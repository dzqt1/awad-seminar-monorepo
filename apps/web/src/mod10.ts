export interface Item10 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute10(input: Item10): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}