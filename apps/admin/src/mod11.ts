export interface Item11 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute11(input: Item11): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}