export interface Item16 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute16(input: Item16): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}