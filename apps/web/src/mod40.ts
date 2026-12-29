export interface Item40 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute40(input: Item40): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}