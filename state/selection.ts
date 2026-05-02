export interface Point {
  blockId: string;
  offset: number;
}

export interface RangeSelection {
  anchor: Point;
  focus: Point;
}

export type Selection = RangeSelection;
