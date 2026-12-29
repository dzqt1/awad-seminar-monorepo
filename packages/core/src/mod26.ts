export interface Item26 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute26(input: Item26): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}