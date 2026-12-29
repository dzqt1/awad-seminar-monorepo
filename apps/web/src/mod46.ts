export interface Item46 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute46(input: Item46): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}