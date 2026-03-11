"use client";

import { SharedCollaboration } from "@/components/timetable/shared-collaboration";

export default function CollaborativeActivityPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Collaborative Activity</h1>
        <p className="text-muted-foreground">
          Analyze and track all collaboration activities across faculty and students.
        </p>
      </div>
      <SharedCollaboration mode="combined" />
    </div>
  );
}
