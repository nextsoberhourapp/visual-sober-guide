import { Send } from "lucide-react";
import { GUIDE_PRIVACY_NOTICE } from "@/lib/guide-notice";

export function GuideComposer({
  text,
  setText,
  onSend,
}: {
  text: string;
  setText: (v: string) => void;
  onSend: (v: string) => void;
}) {
  return (
    <form
      className="mt-3 px-5"
      onSubmit={(e) => {
        e.preventDefault();
        onSend(text);
      }}
    >
      <p id="guide-privacy-notice" className="mb-2 px-1 text-sm text-muted-foreground">
        {GUIDE_PRIVACY_NOTICE}
      </p>
      <div className="flex items-center gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ask how something works"
          aria-label="Ask how something works"
          aria-describedby="guide-privacy-notice"
          className="flex-1 rounded-full bg-surface px-4 py-3 text-sm outline-none"
        />
        <button
          type="submit"
          aria-label="Send"
          className="flex size-11 items-center justify-center rounded-full grad-calm text-primary-foreground"
        >
          <Send className="size-4.5" />
        </button>
      </div>
    </form>
  );
}
