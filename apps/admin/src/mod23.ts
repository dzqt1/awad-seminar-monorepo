export interface Item23 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute23(input: Item23): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}