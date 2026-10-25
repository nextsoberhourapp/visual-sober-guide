# Build: golf photo + whole-word photo matching (Items 1 and 3)

Items 2 and 4 stay on hold. Nothing gets published.

## Golf photo: source confirmed
- Page: https://unsplash.com/photos/a-bunch-of-white-balls-sitting-on-the-ground-wwAVm3F0NG0
- Photographer: Marisela Leon, as credited on the official page ("Photo by Marisela Leon on Unsplash")
- License: Unsplash License, free for commercial use in an app, with no credit required. It is not an Unsplash+ premium photo.
- No people. The balls carry tiny printed markings that can't be read at phone size.
- File: `src/assets/golf.jpg`, 1024x768 JPG, under 100 KB. It loads only on the screens that show it.

## Photo matching (`src/lib/activity-photo.ts`)
- **Whole-word matching:** capitals, accents and punctuation are ignored, and each keyword must match as a whole word. Plural and "-ing" forms are listed one by one, as shown in the report.
- **Faith first:** Faith ideas are still handled before any keyword is checked.
- **New groups, checked first:**
  - Golf: golf, driving range(s), putting green, tee time, mini golf, minigolf
  - Outdoors photo: kayak(ing), canoe(ing), paddleboard(ing), horseback, zip line(s) / zip lining / zipline, skiing, ski trip, ski slope, snowboard(ing)
  - Gym photo: batting cage(s), rock climbing, climbing wall
- **Left out because no existing photo fits:** arcade (it stays out of the new groups), escape room, laser tag, go-kart and trampoline. These keep the section's default photo. The existing "arcade" keyword on the group photo is removed, because that photo shows a board game, not an arcade.
- **Matches kept on purpose:**
  - bake, baking, cookies, cooking: drinks/kitchen photo, as today
  - paint, repaint, repainting: art photo
  - plants, plant care, water the plants, garden, gardening: outdoors photo (the photo the built-in "Tend your plants" card uses)
  - petting, petting zoo: animal photo
- **Accidental matches removed:**
  - "Skin care" no longer gets the car photo
  - "Carpet" no longer gets the animal photo
  - "Restart" no longer gets the calm photo

## Built-in cards
These five titles would match differently under the new rules:
- Book an escape room
- Go-karts or batting cages
- Mini golf
- Rent a kayak or paddleboard
- Visit a farm or petting zoo

Built-in cards use their own assigned photo, not the keyword matching, so none of these change. A new test confirms that every built-in card keeps its photo.

## Tests (`src/__tests__/activity-photo.test.ts`)
- "Practice a new skill", "Skin care routine", "Sketch a plant" and "Skip rope" never get the outdoors photo through "ski"
- Driving-range and golf titles get the golf photo; "Drive home the long way" and scenic drives keep the car photo
- Baking, cookies, repainting and plant-care titles get the photos listed above
- Escape room, laser tag, go-karts and trampoline get the section's default photo
- All existing Faith tests still pass, plus one new Faith golf case
- Every built-in card keeps its assigned photo

## Checks
- Full test suite and type check
- App download size before and after, plus the golf photo's file size
- A phone-size check in the browser in Light and Dark mode (not on your Samsung phone)
- No other files change
