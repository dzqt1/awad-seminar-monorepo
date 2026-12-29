export interface Item12 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute12(input: Item12): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}