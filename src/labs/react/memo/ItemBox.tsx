/** Presentational leaf shared by both variants — deliberately trivial. */
export function ItemBox({ index }: { index: number }) {
  return <div className="px-3 py-2 text-sm text-foreground">Item #{index}</div>;
}
