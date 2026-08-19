import { Link } from "@tanstack/react-router";
import { Phone } from "lucide-react";

import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";

export default function DisclaimerSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="mx-auto max-w-md">
        <DrawerHeader className="text-left">
          <DrawerTitle className="text-base">Medical disclaimer</DrawerTitle>
          <DrawerDescription className="text-sm leading-relaxed text-muted-foreground">
            Stopping suddenly can be dangerous for people with alcohol dependence. If
            you drink heavily every day, talk to a doctor first. Next Sober Hour is
            support, not medical advice, therapy, or a crisis service.
          </DrawerDescription>
        </DrawerHeader>

        <div className="grid grid-cols-2 gap-2.5 px-4">
          <a
            href="tel:911"
            className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-destructive/15 text-sm font-semibold text-destructive"
          >
            <Phone className="size-4" /> Call 911
          </a>
          <a
            href="tel:988"
            className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-destructive/15 text-sm font-semibold text-destructive"
          >
            <Phone className="size-4" /> Call 988
          </a>
        </div>

        <div className="px-4 pt-3">
          <Link
            to="/terms"
            onClick={() => onOpenChange(false)}
            className="text-xs text-muted-foreground underline"
          >
            Read the full Terms of use
          </Link>
        </div>

        <DrawerFooter>
          <DrawerClose asChild>
            <button
              type="button"
              className="min-h-12 w-full rounded-2xl bg-surface-2 text-sm font-semibold"
            >
              Got it
            </button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
