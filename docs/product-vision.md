# BiteAware - Product Vision

## Problem Statement

Calorie tracking apps fail because they're tedious. Users start with enthusiasm but abandon them within weeks due to the friction of logging every meal. The problem isn't features - it's daily usability.

## Solution

A nutrition tracking app where logging repeat foods takes one tap. The app learns your patterns and surfaces what you're likely eating. New foods require effort; repeat foods don't.

## Core Principles

### 1. Friction is the Enemy
Every tap, every screen, every decision point is a chance for the user to give up. Minimize all of them.

### 2. Good Enough > Perfect
The goal isn't laboratory-precision tracking. It's building awareness about eating patterns. 80% accurate tracking that users maintain beats 100% accurate tracking they abandon.

### 3. Accountability Through Visibility
If you overate yesterday, today's view should remind you. Patterns should be visible. The app helps users make conscious decisions, not just log data.

---

## Data Model

### Food
The atomic unit. A single item with nutritional data.

**Properties:**
- Name
- Calories per portion
- Protein (g)
- Carbs (g)
- Fat (g)
- Fiber (g)
- Portion unit: weight (g) OR natural unit (slice, piece, cup, etc.)

**Examples:**
- Bread (per slice)
- Chicken breast (per 100g)
- Apple (per piece)

### Combo
Auto-detected grouping of foods that are frequently logged together.

**Behavior:**
- When a user logs the same foods together 2-3 times, the app offers to save as a combo
- Combos appear in quick-add alongside individual foods
- One tap logs all items in the combo
- Each food in a combo retains its individual identity and nutrition

**Examples:**
- "Bread + Butter + Latte" (morning routine)
- "Rice + Beans" (lunch staple)

### Recipe
User-created combination of ingredients that produces a dish eaten in portions.

**Properties:**
- Name
- List of ingredients (foods + quantities)
- Total yield: weight (g) or number of servings
- Calculated total nutrition (sum of ingredients)

**Usage:**
- User creates recipe once
- When logging, user specifies portion: "I ate 40%" or "I had 2 servings"
- App calculates nutrition for that portion

**Examples:**
- Chicken stew (500g chicken + 200g tomatoes + 20g garlic = 4 servings)
- Homemade granola (makes 800g total)

---

## Navigation Structure

Bottom tab bar with two main tabs (more can be added later):

### Diary Tab
The main dashboard. Shows the current day's status by default. User can swipe left/right or use navigation buttons to view other days.

### Add Tab
The food logging screen. Always shows the current day. Users cannot add food to past or future days.

---

## Screen Details

### Diary Tab (Main Dashboard)

**Layout (top to bottom):**

1. **Calorie Ring** (prominent, top)
   - Central display: remaining calories
   - Ring shows progress toward daily goal
   - Also shows: eaten calories, burned calories (if tracked)

2. **Macro Bars**
   - Protein: current / goal
   - Carbs: current / goal
   - Fat: current / goal
   - Fiber: current / goal (if space permits)
   - Visual progress bars for each

3. **Date Navigation**
   - Current date displayed
   - Swipe or arrow buttons to view other days
   - Same layout shows any day's data

4. **Tips / Body Status Section**
   - Contextual messages based on what user ate
   - Examples:
     - "Your last meal was high in sugar. You might feel hungry soon."
     - "You haven't had much fiber today."
     - "Good protein intake this morning!"
   - Future: animated body visualization showing digestion state

5. **Future: Multi-day Trend Visual**
   - Similar to Aura Ring's sleep depth view
   - Shows patterns over recent days
   - Helps with accountability (overeating yesterday is visible today)

**UI Reference:** Similar to Lifesum app - clean calorie ring at top, macro bars below, scrollable content area.

---

### Add Tab (Food Logging)

**Layout (top to bottom):**

1. **Quick-Add Section**
   - Grid or list of frequently eaten foods and combos
   - Sorted by usage count (most logged = most prominent)
   - One tap = immediately added to today's log
   - Shows: food name, calories, small icon/image

2. **Input Options**
   - Camera button (for nutrition labels or food photos)
   - Search field (text input, with voice option)

3. **Today's Food List**
   - Everything logged today, in chronological order
   - Items just added appear here immediately
   - Each item shows: name, portion, calories, macros
   - Each item can be:
     - Edited (change portion)
     - Removed (swipe or delete button)
   - Timestamps recorded for analysis (but not displayed as meal categories)

**Key Behaviors:**
- No meal categories (breakfast/lunch/dinner) - just timestamps
- Quick-add taps log immediately, no confirmation dialog
- User stays on this screen while adding multiple items
- No explicit "Save" or "Done" button - items auto-save
- User returns to Diary by tapping the Diary tab

---

## Food Input Flows

### 1. Quick-Add (Most Common)
**Trigger:** User taps a food/combo in quick-add section
**Flow:** One tap → item added to today's list
**Friction level:** Minimal (one tap)

### 2. Nutrition Label Photo
**Trigger:** User taps camera, points at nutrition label
**Flow:**
1. Capture photo
2. AI extracts nutritional information
3. Show extracted data for confirmation
4. Ask: "How much are you eating?" (portion)
5. User confirms → added to list
**Friction level:** Medium (photo + one input)

### 3. Food Photo
**Trigger:** User taps camera, points at actual food
**Flow:**
1. Capture photo
2. AI identifies food ("This looks like grilled chicken with rice")
3. Search database for nutritional data
4. Show results, user can edit/confirm identification
5. Ask portion
6. User confirms → added to list
**Friction level:** Medium-High (photo + confirmation + portion)

### 4. Text/Voice Search
**Trigger:** User types or speaks food name
**Flow:**
1. Search database/internet for food
2. Show matching results
3. User selects correct item
4. Ask portion
5. User confirms → added to list
**Friction level:** Medium (search + select + portion)

---

## Goals and Settings

User can set:
- Daily calorie goal
- Macro targets (protein, carbs, fat, fiber in grams)
- Portion preferences (metric vs imperial) - probably metric only for v1

---

## Future Features (Post-v1)

### Body Visualization
- Animated torso/stomach graphic
- Highlights based on recent intake (sugar spike → stomach highlight)
- Shows digestion state estimate

### Smart Suggestions
- Time-based: "You usually eat eggs around 8am"
- Sequence-based: "After coffee, you usually have toast"
- Day-of-week patterns

### Multi-day Accountability View
- Visual showing eating patterns over past week
- Like Aura Ring sleep depth graph
- Yesterday's overeating visible today

### Notifications
- Reminders to log
- Alerts when approaching calorie limit
- Encouragement messages

---

## Technical Approach

- **React + Vite** - fast dev experience, simple PWA setup
- **vite-plugin-pwa** - handles service worker and manifest
- **Supabase** - database, auth, storage (backend)
- **Tailwind CSS** - utility-first styling
- **shadcn/ui** - component library (Radix primitives, copy-paste code)
- **TypeScript** - type safety
- **OpenAI API** - for image recognition (nutrition labels and food photos)
- **Camera API** - for capturing photos

---

## Success Metrics

The app succeeds if:
1. Users actually maintain logging for weeks, not days
2. Quick-add accounts for 70%+ of all food entries
3. Users report feeling more aware of their eating patterns
4. The app influences food decisions ("I saw I had too much sugar, so I skipped dessert")

---

## Non-Goals (Explicitly Out of Scope)

- Perfect calorie accuracy
- Meal planning features
- Social features (sharing, competing)
- Exercise tracking (maybe later, but not core)
- Integration with fitness devices (v1)
- Recipe discovery/suggestions
