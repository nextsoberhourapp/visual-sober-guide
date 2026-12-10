import { useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { PlusRoute } from "@/components/PlusRoute";

// Gated entry for Home's "Find me something to do" card. /pick itself stays free.
export const Route = createFileRoute("/find-something")({
  head: () => ({ meta: [
      { title: "Find me something to do — Next Sober Hour" },
      { name: "description", content: "One real idea for your next hour, part of Sober Hour Plus." },
    ] }),
  component: FindSomethingRoute,
});

function FindSomethingRoute() {
  return (
    <PlusRoute feature="pickHome">
      <GoToPick />
    </PlusRoute>
  );
}

function GoToPick() {
  const navigate = useNavigate();
  useEffect(() => {
    void navigate({ to: "/pick", replace: true });
  }, [navigate]);
  return null;
}
