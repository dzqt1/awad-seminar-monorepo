export interface Item21 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute21(input: Item21): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}