export interface Item25 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute25(input: Item25): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}