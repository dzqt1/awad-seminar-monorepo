export interface Item24 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute24(input: Item24): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}