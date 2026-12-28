import { Bus } from "../types/Bus";
import { Instruction, InstructionDirection } from "../types/Instruction";
import { Item } from "../types/Item";

export default function makeWorld(bus: Bus) {
  const world = new Map<string, Item>()

  const withWorldItems = function (callback: (item: Item) => void) {
    world.forEach(callback);
  }

  const withWorldItem = function (id: string, callback: (item: Item) => void) {
    const item = world.get(id);

    if (item) {
      return callback(item);
    }
  }

  const onInstruction = function (instruction: Instruction, direction?: InstructionDirection) {
    switch (instruction.type) {
      case 'item.add':
        world.set(instruction.item.id, instruction.item);
        bus.emit('drawItem', instruction.item);
        return;
      case 'item.remove':
        world.delete(instruction.id)
        bus.emit('eraseItem', instruction.id)
        return;
      case 'item.modify':
        const item = world.get(instruction.id);

        if (item) {
          for (const [key, value] of Object.entries(instruction.item)) {
            // @ts-expect-error
            item[key] = value;
          }

          bus.emit('modifyItem', item, instruction.item);
        }

        return;
    }
  }

  function kill() {
    bus.off('instruction', onInstruction);
    bus.off('withWorldItems', withWorldItems);
    bus.off('withWorldItem', withWorldItem);
  }

  bus.on('instruction', onInstruction);
  bus.on('withWorldItems', withWorldItems);
  bus.on('withWorldItem', withWorldItem);

  return { kill };
}
