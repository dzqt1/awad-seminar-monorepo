export interface Item13 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute13(input: Item13): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}