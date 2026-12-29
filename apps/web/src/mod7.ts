export interface Item7 {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute7(input: Item7): string {
  return `${input.id}-${input.name}-${input.tags.join(',')}`;
}