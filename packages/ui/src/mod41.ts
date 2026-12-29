export interface Item41 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute41(input: Item41): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}