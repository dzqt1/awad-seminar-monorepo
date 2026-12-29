export interface Item3 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute3(input: Item3): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}