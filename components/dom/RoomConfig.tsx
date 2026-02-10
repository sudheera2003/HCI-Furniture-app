'use client'

import { useStore } from '@/store/useStore'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'

export default function RoomConfig() {
  const room = useStore((state) => state.room)
  const setRoomDimensions = useStore((state) => state.setRoomDimensions)

  return (
    <Card className="absolute top-4 left-4 w-60 bg-white/90 backdrop-blur-sm z-10 shadow-xl">
      <CardHeader className="p-4 pb-2">
        <CardTitle className="text-sm font-bold">Room Dimensions</CardTitle>
      </CardHeader>
      <CardContent className="p-4 space-y-4">
        <div className="flex gap-4">
          <div className="space-y-1">
            <Label className="text-xs">Width (m)</Label>
            <Input 
              type="number" 
              value={room.width} 
              onChange={(e) => setRoomDimensions(Number(e.target.value), room.length)}
              className="h-8"
              min={2}
              max={50}
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Length (m)</Label>
            <Input 
              type="number" 
              value={room.length} 
              onChange={(e) => setRoomDimensions(room.width, Number(e.target.value))}
              className="h-8"
              min={2}
              max={50}
            />
          </div>
        </div>
        <p className="text-[10px] text-muted-foreground">
          Tip: Switch to 2D Layout for accurate sizing.
        </p>
      </CardContent>
    </Card>
  )
}