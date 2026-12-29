export interface Item33 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute33(input: Item33): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}