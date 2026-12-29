export interface Item20 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute20(input: Item20): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}