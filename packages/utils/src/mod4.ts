export interface Item4 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute4(input: Item4): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}