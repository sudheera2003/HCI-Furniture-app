"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";
import { useStore } from "@/store/useStore";
import { useParams, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import Scene from "@/components/canvas/Scene";
import Toolbar from "@/components/dom/Toolbar";
import PropertiesPanel from "@/components/dom/PropertiesPanel";
import RoomConfig from "@/components/dom/RoomConfig";

export default function EditorPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const supabase = createClient();
  const router = useRouter();

  const loadDesign = useStore((state) => state.loadDesign);
  const setProjectId = useStore((state) => state.setProjectId);
  const reset = useStore((state) => state.reset);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initEditor = async () => {
      // New Project
      if (projectId === "new") {
        reset();
        setLoading(false);
        return;
      }

      // Existing Project - Fetch Data
      const { data, error } = await supabase
        .from("designs")
        .select("*")
        .eq("id", projectId)
        .single();

      if (error || !data) {
        console.error("Project not found");
      } else {
        // Load Data
        loadDesign({
          room: data.room_data,
          furniture: data.furniture_data,
        });
        // Change save to update if existing project
        useStore.getState().setProjectId(data.id);
        useStore.getState().setProjectName(data.name);
      }
      setLoading(false);
    };

    initEditor();
  }, [projectId, supabase, loadDesign, setProjectId, reset]);

  if (loading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-slate-50">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600 mb-4" />
        <h2 className="text-xl font-semibold text-slate-700">Loading...</h2>
      </div>
    );
  }

  return (
    <main className="h-screen w-screen flex flex-col overflow-hidden bg-slate-100">
      <div className="flex-1 relative">
        <Scene />
        <RoomConfig />
        <Toolbar />
        <PropertiesPanel />
      </div>
    </main>
  );
}
