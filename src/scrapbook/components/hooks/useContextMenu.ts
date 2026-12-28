import { Bus } from "@/scrapbook/types/Bus";
import { ContextMenuDescriptor } from "@/scrapbook/types/Controls";
import { Item } from "@/scrapbook/types/Item";
import { useCallback, useEffect, useState } from "react";

export type ContextMenuControls = {
  descriptor?: ContextMenuDescriptor;
  itemRemover: (item: Item) => void;
}

export default function useContextMenuControls(bus?: Bus): ContextMenuControls {
  const [descriptor, setDescriptor] = useState<ContextMenuDescriptor>()
  const itemRemover = useCallback((item: Item) => {
    if (!bus) return;

    bus.emit('instruction', {
      type: 'item.remove',
      id: item.id
    })
  }, [bus]);

  useEffect(() => {
    if (!bus) return;

    const onContextMenu = function(contextMenuDescriptor: ContextMenuDescriptor | null) {
      setDescriptor(contextMenuDescriptor || undefined);
    }

    bus.on('contextMenu', onContextMenu);

    return () => {
      bus.off('contextMenu', onContextMenu)
    };
  }, [bus]);

  return { descriptor, itemRemover };
}