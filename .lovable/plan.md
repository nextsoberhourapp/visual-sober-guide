# Editable profile, contacts, and real testimonies

Everything stays on your phone (saved on the device). No accounts, no backend.

## 1. Your profile — name and photo

On the You tab, the avatar and "Alex" become editable:
- Tap the photo → take a photo or pick one from your phone; it replaces the avatar everywhere it shows.
- Tap the name → type your own name.
- Small "Remove photo" option to go back to the default image.

## 2. Trusted contacts — fully editable

Contacts become a real list instead of three fixed slots:
- Edit name, role, and phone number for each contact.
- "Add contact" button for new people.
- Delete a contact (swipe-free: a small remove button, with a confirm tap).
- The Support tab reads the same list, so Call / Text / Share always use the numbers you entered. Contacts without a number keep showing "Add number" and link straight to editing.

Photos for contacts stay as-is (the built-in avatars), per your choice.

## 3. Sober stories — real testimonies only

The four placeholder stories are removed. Instead:
- Empty state with an image and one line: "No stories yet. Add the first one."
- "Add a story" button opens a simple form: photo (take/choose), name or first name + age, and one short line.
- Saved stories show as the same photo cards, with edit and delete.
- Listen button on each story so the line can be read aloud with the existing voice.

## Technical notes

- Extend `src/lib/profile.ts`: `photo` (data URL) on `Profile`, contact CRUD helpers, and a new `stories` store in localStorage (`nsh.stories`) with add/update/remove.
- Photos are captured with `<input type="file" accept="image/*" capture>`, downscaled in-browser to ~400px JPEG data URLs so localStorage stays small.
- Reusable `PhotoPicker` and inline-edit field added to `src/components/visual.tsx`.
- `src/routes/profile.tsx`: editable header, contact list with add/delete.
- `src/routes/support.tsx`: reads contacts live, no hardcoded defaults for display.
- `src/routes/stories.tsx`: empty state, add/edit form, `SpeakButton` per card.
- No changes to colors, fonts, navigation, subscription, or other flows.
