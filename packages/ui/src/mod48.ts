export interface Item48 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute48(input: Item48): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}