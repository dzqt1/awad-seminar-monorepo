export interface Item9 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute9(input: Item9): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}