export interface Item37 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute37(input: Item37): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}