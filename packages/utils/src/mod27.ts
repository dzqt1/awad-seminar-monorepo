export interface Item27 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute27(input: Item27): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}