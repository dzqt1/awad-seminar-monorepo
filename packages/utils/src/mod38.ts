export interface Item38 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute38(input: Item38): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}