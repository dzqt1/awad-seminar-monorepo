export interface Item17 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute17(input: Item17): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}