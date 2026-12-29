export interface Item14 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute14(input: Item14): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}