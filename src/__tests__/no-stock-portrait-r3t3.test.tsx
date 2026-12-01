import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { PhotoPicker } from "@/components/visual";

const read = (f: string) => readFileSync(f, "utf8");
const noop = () => {};

describe("R3-T3: neutral icon instead of the stock portrait", () => {
  it("1. no photo and no fallback: no <img>, neutral icon, same label and camera badge", () => {
    const html = renderToStaticMarkup(
      <PhotoPicker alt="your photo" onPick={noop} onClear={noop} />,
    );
    expect(html).not.toContain("<img");
    expect(html).toContain('data-testid="photo-picker-placeholder"');
    expect(html).toContain('aria-label="Change your photo"');
    expect(html).toContain("lucide-camera");
    expect(html).not.toContain("Remove photo");
  });

  it("2. with a photo: renders the photo and Remove photo", () => {
    const html = renderToStaticMarkup(
      <PhotoPicker photo="data:image/jpeg;base64,AAA" alt="your photo" onPick={noop} onClear={noop} />,
    );
    expect(html).toContain('src="data:image/jpeg;base64,AAA"');
    expect(html).not.toContain("photo-picker-placeholder");
    expect(html).toContain("Remove photo");
  });

  it("3. callers that pass a fallback still show it, without Remove photo", () => {
    const html = renderToStaticMarkup(
      <PhotoPicker fallback="/x.jpg" alt="pet" onPick={noop} onClear={noop} />,
    );
    expect(html).toContain('src="/x.jpg"');
    expect(html).not.toContain("Remove photo");
  });

  it("4. profile and stories no longer use story.jpg", () => {
    for (const f of ["src/routes/profile.tsx", "src/routes/stories.tsx"]) {
      const s = read(f);
      expect(s, f).not.toContain("assets/story.jpg");
      expect(s, f).not.toContain("fallback={story}");
    }
  });

  it("5. saved photos are still passed through", () => {
    expect(read("src/routes/profile.tsx")).toContain("photo={p.photo}");
    const st = read("src/routes/stories.tsx");
    expect(st).toContain("photo={draft.photo}");
    expect(st).toMatch(/src=\{s\.photo\}[\s\S]{0,120}className="no-photo-lift h-44/);
  });

  it("6. empty state and no-photo story use the calm card at the same heights", () => {
    const st = read("src/routes/stories.tsx");
    expect(st).toContain('className="grad-calm flex h-52 w-full');
    expect(st).toContain('className="grad-calm flex h-44 w-full');
    expect(st).not.toContain("An empty chair by a window");
    expect(st).toContain("No stories yet. Add the first one.");
  });
});
