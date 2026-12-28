import { ContextMenuDescriptor } from "../types/Controls";
import { localise } from "../localisation";
import { Fragment, useCallback } from "react";
import { Item } from "../types/Item";

type ContextMenuProps = {
  descriptor?: ContextMenuDescriptor;
  itemRemover?: (item: Item) => void;
};

export default function ContextMenu({
  descriptor,
  itemRemover,
}: ContextMenuProps) {
  if (!descriptor) return null;

  return (
    <menu
      className="context-menu"
      style={{
        left: descriptor.coordinates.x,
        top: descriptor.coordinates.y,
      }}
      onContextMenu={(event) => event.preventDefault()}
    >
      {descriptor.items.map((item, index) => (
        <Fragment key={index}>
          {index > 0 && <hr />}
          <span>{localise(item.type)}</span>
          {itemRemover && (
            <button onClick={() => itemRemover(item)}>• Remove</button>
          )}
        </Fragment>
      ))}
    </menu>
  );
}
