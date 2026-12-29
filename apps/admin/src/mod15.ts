export interface Item15 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute15(input: Item15): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}