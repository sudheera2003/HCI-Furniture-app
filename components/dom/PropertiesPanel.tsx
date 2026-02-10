"use client";

import { useStore } from "@/store/useStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Trash2, Plus } from "lucide-react";

export default function PropertiesPanel() {
  const selectedId = useStore((state) => state.selectedId);
  const furniture = useStore((state) => state.furniture);
  const addFurniture = useStore((state) => state.addFurniture);
  const updateFurniture = useStore((state) => state.updateFurniture);
  const removeFurniture = useStore((state) => state.removeFurniture);

  // Find the currently selected object data
  const selectedItem = furniture.find((f) => f.id === selectedId);

  return (
    <Card className="absolute top-4 right-4 w-72 bg-white/90 backdrop-blur-sm z-10 shadow-xl">
      <CardHeader>
        <CardTitle className="text-lg">Properties</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Add Furniture */}
        {!selectedItem && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Add items to your room:
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={() => addFurniture("chair")}>
                Chair
              </Button>
              <Button variant="outline" onClick={() => addFurniture("table")}>
                Table
              </Button>
              <Button variant="outline" onClick={() => addFurniture("bed")}>
                Bed
              </Button>
            </div>
          </div>
        )}

        {/* Edit Selected */}
        {selectedItem && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-sm">
                Selected: {selectedItem.id.slice(0, 4)}
              </span>
              <Button
                variant="destructive"
                size="icon"
                onClick={() => removeFurniture(selectedItem.id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>

            {/* Color Picker */}
            <div className="space-y-2">
              <Label>Color</Label>
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-8 rounded border"
                  style={{ backgroundColor: selectedItem.color }}
                />
                <Input
                  type="color"
                  value={selectedItem.color}
                  onChange={(e) =>
                    updateFurniture(selectedItem.id, { color: e.target.value })
                  }
                  className="w-full h-8 p-1"
                />
              </div>
            </div>

            {/* Scale Slider */}
            <div className="space-y-2">
              <Label>Scale ({selectedItem.scale[0].toFixed(1)}x)</Label>
              <Slider
                defaultValue={[selectedItem.scale[0]]}
                max={3}
                min={0.5}
                step={0.1}
                onValueChange={(val) => {
                  const s = val[0];
                  updateFurniture(selectedItem.id, { scale: [s, s, s] });
                }}
              />
            </div>

            <Button
              variant="secondary"
              className="w-full"
              onClick={() => useStore.getState().selectItem(null)}
            >
              Deselect
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
