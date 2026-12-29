export interface Item31 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute31(input: Item31): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}