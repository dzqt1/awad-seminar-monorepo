export interface Item30 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute30(input: Item30): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}