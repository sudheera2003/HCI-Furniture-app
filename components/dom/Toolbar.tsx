'use client'

import { useState, useEffect } from 'react'
import { useStore } from '@/store/useStore'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { toast } from "sonner"

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

// Icons
import { 
  Monitor, 
  Grid3X3, 
  Save, 
  Loader2, 
  Move, 
  RotateCw 
} from 'lucide-react'
import { UserMenu } from './UserMenu'

export default function Toolbar() {
  // Store Hooks
  const { 
    is2D, 
    toggleViewMode, 
    transformMode, 
    setTransformMode,
    room, 
    furniture, 
    projectId, 
    setProjectId,
    projectName,
    setProjectName
  } = useStore()

  // Local State
  const [saving, setSaving] = useState(false)
  const [isNameDialogOpen, setIsNameDialogOpen] = useState(false)
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false)
  const [nameInput, setNameInput] = useState('') // Local input for the dialog
  
  const supabase = createClient()
  const router = useRouter()

  // Sync local input with store name when dialog opens
  useEffect(() => {
    if (isNameDialogOpen) setNameInput(projectName === 'Untitled Project' ? '' : projectName)
  }, [isNameDialogOpen, projectName])

  // Main Click Handler
  const handleSaveClick = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      toast.error("Please log in to save designs.")
      return router.push('/login')
    }

    if (projectId) {
      // Confirm Overwrite for Existing Project
      setIsConfirmDialogOpen(true)
    } else {
      // New Project
      setIsNameDialogOpen(true)
    }
  }

  // Create New Project
  const handleCreate = async () => {
    if (!nameInput.trim()) {
      toast.error("Please enter a project name")
      return
    }
    
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Capture Screenshot for Thumbnail
    const canvas = document.querySelector('canvas')
    // PEG with 0.5 quality to keep the database size small
    const thumbnail = canvas ? canvas.toDataURL('image/jpeg', 0.5) : null

    try {
      const { data, error } = await supabase
        .from('designs')
        .insert({
          user_id: user.id,
          name: nameInput,
          room_data: room,
          furniture_data: furniture,
          thumbnail: thumbnail
        })
        .select()
        .single()

      if (error) throw error
      
      // Update Store
      setProjectId(data.id)
      setProjectName(data.name)
      
      toast.success("Project saved successfully!")
      setIsNameDialogOpen(false)
      
      // Update URL without reloading page
      window.history.replaceState(null, '', `/editor/${data.id}`)

    } catch (error: any) {
      toast.error("Save failed: " + error.message)
    } finally {
      setSaving(false)
    }
  }

  // Update Existing Project
  const handleUpdate = async () => {
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Capture Screenshot
    const canvas = document.querySelector('canvas')
    const thumbnail = canvas ? canvas.toDataURL('image/jpeg', 0.5) : null

    try {
      const { error } = await supabase
        .from('designs')
        .update({
          room_data: room,
          furniture_data: furniture,
          thumbnail: thumbnail,
          created_at: new Date().toISOString() // Refresh timestamp
        })
        .eq('id', projectId)

      if (error) throw error
      
      toast.success("Project overwritten successfully!")
      setIsConfirmDialogOpen(false)

    } catch (error: any) {
      toast.error("Update failed: " + error.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      {/* Main toolbar UI */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-fit px-4">
        <div className="flex items-center gap-2 p-2 bg-white/90 backdrop-blur-md border shadow-xl rounded-full px-4 overflow-x-auto">
          
          {/* Name Display */}
          <div className="hidden md:flex flex-col px-2 mr-2 border-r border-slate-200 min-w-[100px]">
             <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">Project</span>
             <span className="text-sm font-semibold text-slate-700 truncate max-w-[150px]" title={projectName}>
               {projectName || "Untitled"}
             </span>
          </div>

          {/* Move/Rotate tools (only in 3D) */}
          {!is2D && (
            <>
              <div className="flex bg-slate-100/50 p-1 rounded-full border">
                <Button 
                  // Active State: White background + Shadow. Inactive: Transparent + Gray text
                  variant="ghost" 
                  onClick={() => setTransformMode('translate')}
                  size="icon"
                  className={`h-8 w-8 rounded-full transition-all ${transformMode === 'translate' ? 'bg-white shadow-sm text-blue-600 border border-slate-200' : 'text-slate-500 hover:text-slate-900'}`}
                  title="Move Tool"
                >
                  <Move className="w-4 h-4" />
                </Button>

                <Button 
                  variant="ghost" 
                  onClick={() => setTransformMode('rotate')}
                  size="icon"
                  className={`h-8 w-8 rounded-full transition-all ${transformMode === 'rotate' ? 'bg-white shadow-sm text-blue-600 border border-slate-200' : 'text-slate-500 hover:text-slate-900'}`}
                  title="Rotate Tool"
                >
                  <RotateCw className="w-4 h-4" />
                </Button>
              </div>
              <div className="w-px h-8 bg-slate-200 mx-1" />
            </>
          )}

          {/* View Toggle */}
          <div className="flex bg-slate-100/50 p-1 rounded-full border">
            <Button 
              variant="ghost" 
              onClick={() => !is2D && toggleViewMode()}
              size="sm"
              className={`h-8 rounded-full px-4 text-xs font-medium transition-all ${is2D ? 'bg-white shadow-sm text-slate-900 border border-slate-200' : 'text-slate-500 hover:text-slate-900'}`}
            >
              <Grid3X3 className="w-3.5 h-3.5 mr-2" />
              2D
            </Button>
            <Button 
              variant="ghost" 
              onClick={() => is2D && toggleViewMode()}
              size="sm"
              className={`h-8 rounded-full px-4 text-xs font-medium transition-all ${!is2D ? 'bg-white shadow-sm text-slate-900 border border-slate-200' : 'text-slate-500 hover:text-slate-900'}`}
            >
              <Monitor className="w-3.5 h-3.5 mr-2" />
              3D
            </Button>
          </div>

          <div className="w-px h-8 bg-slate-200 mx-1" />

          {/* Save Button */}
          <Button 
            onClick={handleSaveClick} 
            disabled={saving}
            variant="ghost"
            size="sm"
            className="h-9 px-3 text-slate-700 hover:bg-slate-100 rounded-full font-medium"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            <span className="hidden sm:inline">
              {projectId ? 'Update' : 'Save'}
            </span>
          </Button>

          <div className="w-px h-8 bg-slate-200 mx-1" />

          {/* User Profile */}
          <UserMenu />

        </div>
      </div>

      {/* Dilog for new projects */}
      <Dialog open={isNameDialogOpen} onOpenChange={setIsNameDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Save New Project</DialogTitle>
            <DialogDescription>
              Give your design a name to save it to your portfolio.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Name
              </Label>
              <Input
                id="name"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="e.g. Dream Living Room"
                className="col-span-3"
                autoFocus
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsNameDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Project
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog for existing projects */}
      <AlertDialog open={isConfirmDialogOpen} onOpenChange={setIsConfirmDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Overwrite existing project?</AlertDialogTitle>
            <AlertDialogDescription>
              This will update the saved version of <span className="font-semibold text-slate-900">"{projectName}"</span> with your current changes. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleUpdate} disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Confirm Overwrite
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}