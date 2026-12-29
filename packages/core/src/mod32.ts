export interface Item32 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute32(input: Item32): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}