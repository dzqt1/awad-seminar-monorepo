export interface Item2 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute2(input: Item2): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}