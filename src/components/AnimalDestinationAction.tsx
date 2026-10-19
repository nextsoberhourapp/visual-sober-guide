import { MapPin } from "lucide-react";
import { ActionButton } from "@/components/visual";

/** Only for ideas that mean going out. Never asks for location by itself. */
export function AnimalDestinationAction({
  where,
  onFind,
}: {
  where: "home" | "out";
  onFind: () => void;
}) {
  if (where !== "out") return null;
  return (
    <ActionButton tone="quiet" icon={MapPin} onClick={onFind}>
      FIND ONE NEAR ME
    </ActionButton>
  );
}
