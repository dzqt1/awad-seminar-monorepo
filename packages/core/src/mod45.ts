export interface Item45 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute45(input: Item45): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}