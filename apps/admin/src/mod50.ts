export interface Item50 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute50(input: Item50): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}