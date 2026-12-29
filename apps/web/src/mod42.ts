export interface Item42 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute42(input: Item42): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}