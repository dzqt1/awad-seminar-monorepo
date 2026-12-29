export interface Item28 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute28(input: Item28): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}