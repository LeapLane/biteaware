# BiteAware

A calorie and nutrition tracking PWA focused on frictionless daily use.

**Domain:** biteaware.com

## Tech Stack

- **React + Vite** (PWA with vite-plugin-pwa)
- **Supabase** (database, auth, storage)
- **Tailwind CSS** (styling)
- **shadcn/ui** (components)
- **TypeScript**

## Core Philosophy

The app succeeds or fails based on ease of use. Most calorie apps fail because users abandon them due to friction. Our goal: make logging so easy that it becomes habitual.

**Design Principles:**
- Repeat foods should require one tap
- Only new foods require effort
- Good enough tracking > perfect tracking abandoned
- Accountability through visibility

## Data Model

### Food
Atomic nutritional item. Portion can be weight (grams) or natural units (slice, piece, cup).

### Combo
Auto-emerges when foods are logged together 2-3 times. Appears in quick-add for one-tap re-entry. Not manually created.

### Recipe
User-created combination of ingredients (e.g., chicken + tomatoes + garlic). Total nutrition calculated from ingredients. User eats portions by weight or servings.

## Navigation

Bottom tabs:
- **Diary** - main dashboard, swipeable between days
- **Add** - logging screen, always current day

## Screens

### Diary Tab (Main Screen)
1. Calorie ring - eaten vs remaining (prominent)
2. Macro bars - protein, carbs, fat (+fiber if space)
3. Tips/insights section - body status, warnings, suggestions
4. Swipe or buttons to navigate between days

### Add Tab
1. Quick-add section - frequent foods + combos sorted by usage count
2. Input options - camera button, text/voice search
3. Today's food list - everything logged today, live updated
4. Each item editable (portion) and removable
5. Quick-add taps instantly add to list

## Adding Food Flows

1. **Quick-add**: One tap → added to list
2. **Nutrition label photo**: Camera → AI extracts data → ask portion → added
3. **Food photo**: Camera → AI identifies food → user confirms/edits → added
4. **Search**: Type or speak → find in database → select → set portion → added

## Future Features (not v1)
- Body visualization (stomach animation showing digestion state)
- Multi-day trend visual (like Aura Ring sleep depth)
- Smart time-based suggestions
- Push notifications
