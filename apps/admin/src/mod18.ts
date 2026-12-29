export interface Item18 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute18(input: Item18): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}