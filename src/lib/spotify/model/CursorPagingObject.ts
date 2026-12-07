import { CursorObject } from "./CursorObject";

export type CursorPagingObject = {
  href?: string;
  limit?: integer;
  next?: string;
  cursors?: CursorObject;
  total?: integer;
};
