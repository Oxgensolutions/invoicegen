import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { type LineItem } from "@shared/schema";

interface LineItemProps {
  item: LineItem;
  onUpdate: (updates: Partial<LineItem>) => void;
  onRemove: () => void;
}

export function LineItemComponent({ item, onUpdate, onRemove }: LineItemProps) {
  return (
    <div className="border border-gray-200 rounded-lg p-4">
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-5">
          <Label className="block sm:hidden text-sm font-medium text-gray-700 mb-1">
            Description
          </Label>
          <Input
            value={item.description}
            onChange={(e) => onUpdate({ description: e.target.value })}
            placeholder="Item description"
          />
        </div>
        <div className="sm:col-span-2">
          <Label className="block sm:hidden text-sm font-medium text-gray-700 mb-1">
            Quantity
          </Label>
          <Input
            type="number"
            min="1"
            value={item.quantity}
            onChange={(e) => onUpdate({ quantity: parseInt(e.target.value) || 1 })}
            placeholder="1"
          />
        </div>
        <div className="sm:col-span-2">
          <Label className="block sm:hidden text-sm font-medium text-gray-700 mb-1">
            Rate
          </Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            value={item.rate}
            onChange={(e) => onUpdate({ rate: parseFloat(e.target.value) || 0 })}
            placeholder="0.00"
          />
        </div>
        <div className="sm:col-span-2">
          <Label className="block sm:hidden text-sm font-medium text-gray-700 mb-1">
            Amount
          </Label>
          <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 font-medium">
            ${item.amount.toFixed(2)}
          </div>
        </div>
        <div className="sm:col-span-1 flex justify-end">
          <Button
            variant="ghost"
            size="sm"
            onClick={onRemove}
            className="text-red-500 hover:text-red-700 hover:bg-red-50"
          >
            <Trash2 size={16} />
          </Button>
        </div>
      </div>
    </div>
  );
}
