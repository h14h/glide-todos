# Implementation Plan: Resistance Zero Todo App

## Overview
Build a local-first todo application implementing Mark Forster's Resistance Zero system using Expo SQLite for on-device persistence.

## Database Schema

### Tasks Table
```sql
CREATE TABLE tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  text TEXT NOT NULL,
  created_at INTEGER NOT NULL,  -- Unix timestamp
  dotted_at INTEGER,            -- Unix timestamp when task was dotted, NULL if not dotted
  actioned_at INTEGER,          -- Unix timestamp when actioned, NULL if not actioned
  deleted_at INTEGER            -- For soft deletes, NULL if active
);

CREATE INDEX idx_tasks_created_at ON tasks(created_at);
CREATE INDEX idx_tasks_dotted_at ON tasks(dotted_at);
CREATE INDEX idx_tasks_actioned_at ON tasks(actioned_at);
```

## Core Workflow States (Tab 1)

### State Machine
1. **IDLE**: No dotted tasks exist
   - UI: Button to "Start Zero Resistance Scan"

2. **SCANNING**: Dotting tasks (zero resistance scan)
   - UI: Swipeable cards showing one task at a time
   - Display order: Oldest first (created_at ASC)
   - Only show tasks where dotted_at IS NULL AND actioned_at IS NULL
   - Swipe right → Set dotted_at to current timestamp
   - Swipe left → Leave unchanged, move to next
   - End condition: All un-dotted tasks have been scanned

3. **ACTIONING**: Taking action on dotted tasks
   - UI: Single task card with "Mark as Actioned" button
   - Display order: Newest dotted first (dotted_at DESC)
   - Only show tasks where dotted_at IS NOT NULL AND actioned_at IS NULL
   - Button click → Set actioned_at to current timestamp
   - Automatically advance to next task
   - End condition: All dotted tasks are actioned → Return to IDLE

## Project Structure

```
/db
  database.ts          - SQLite initialization & connection
  schema.ts            - Schema definitions and migrations
  queries.ts           - All database queries

/hooks
  useTasks.ts          - Main task management hook
  useDatabase.tsx      - Database connection hook (contains JSX)

/components
  TaskCard.tsx         - Swipeable task card for scanning
  ActionCard.tsx       - Task card for actioning phase
  StartScanButton.tsx  - Button to initiate scan
  CreateTaskModal.tsx  - Modal for creating new tasks
  TaskList.tsx         - List component for Tab 2

/constants
  Colors.ts            - Color palette (update existing)
  Design.ts            - Design tokens (spacing, shadows, typography)

/app/(tabs)
  index.tsx            - Tab 1: Main Resistance Zero workflow
  history.tsx          - Tab 2: Actioned tasks history (rename from two.tsx)
```

## Implementation Steps

### Phase 1: Database Foundation
1. Install dependencies:
   - `bun add expo-sqlite expo-haptics`
2. Create `db/schema.ts` with table schema and migration logic
3. Create `db/database.ts` with:
   - Database initialization function
   - Database connection hook
   - Migration runner
4. Create `db/queries.ts` with typed query functions:
   - `getAllActiveTasks()`
   - `getUndottedTasks()` - for scanning phase
   - `getDottedTasks()` - for actioning phase
   - `getActionedTasksByDate()` - for history tab
   - `createTask(text)`
   - `dotTask(id)`
   - `actionTask(id)`
   - `deleteTask(id)` - soft delete

### Phase 2: Core Hooks
1. Create `hooks/useDatabase.tsx`:
   - Initialize database on app start
   - Provide database instance via context
2. Create `hooks/useTasks.ts`:
   - Wrapper around queries with state updates
   - Real-time query results
   - Mutations with optimistic updates

### Phase 3: Design System & UI Components
1. Create design constants:
   - Update `constants/Colors.ts` with new color palette
   - Create `constants/Design.ts` with spacing, shadows, typography, spring config

2. Create `components/TaskCard.tsx`:
   - Swipeable card using `react-native-gesture-handler` and `react-native-reanimated`
   - Left swipe animation (resistance)
   - Right swipe animation (zero resistance/dot)
   - Configurable swipe threshold (e.g., 40% of screen width)
   - Apply design tokens for styling

3. Create `components/ActionCard.tsx`:
   - Non-swipeable card showing current task
   - Large "Mark as Actioned" button
   - Task text prominently displayed

4. Create `components/StartScanButton.tsx`:
   - Large, inviting button to begin scan
   - Display count of pending tasks

5. Create `components/CreateTaskModal.tsx`:
   - Modal with text input
   - Auto-focus on mount (keyboard appears immediately)
   - Submit on enter/done key
   - Clear input after submit

6. Create `components/TaskList.tsx`:
   - Grouped list by date
   - Section headers for each day
   - Task items showing text and action time

### Phase 4: Tab 1 - Main Workflow
Update `app/(tabs)/index.tsx`:

1. Implement state machine:
   ```typescript
   type WorkflowState = 'idle' | 'scanning' | 'actioning';
   ```

2. Determine current state based on data:
   - If no dotted tasks exist → IDLE
   - If dotted tasks exist → ACTIONING
   - If user clicks scan button → SCANNING

3. Render appropriate UI for each state:
   - IDLE: `<StartScanButton />` + floating add button
   - SCANNING: `<TaskCard />` with swipe gestures
   - ACTIONING: `<ActionCard />` with action button

4. Handle transitions:
   - IDLE → SCANNING: User clicks start button
   - SCANNING → ACTIONING: All tasks scanned
   - ACTIONING → IDLE: All dotted tasks actioned
   - Add task button available in all states (modal overlay)

### Phase 5: Tab 2 - History
Update `app/(tabs)/history.tsx` (rename from two.tsx):

1. Query actioned tasks grouped by date
2. Render `<TaskList />` with SectionList:
   - Section headers: Formatted dates (e.g., "Today", "Yesterday", "Jan 10")
   - Section data: Tasks actioned on that date
   - Sort: Most recent dates first

### Phase 6: Task Creation Flow
1. Add floating action button (FAB) to Tab 1
2. Clicking FAB opens `<CreateTaskModal />`
3. Modal:
   - Immediately focuses text input
   - Keyboard appears automatically
   - Submit creates task and closes modal
   - Empty submission is ignored

### Phase 7: Polish & UX
1. Add animations:
   - Swipe gestures with spring physics
   - Card transitions between workflow states
   - Task card entry/exit animations

2. Add haptic feedback:
   - On successful swipe
   - On task actioned
   - On task created

3. Empty states:
   - No tasks yet (encourage creating first task)
   - No actioned tasks yet in history
   - Scan complete message before transitioning to actioning

4. Loading states:
   - Database initialization
   - Query loading

5. Error handling:
   - Database errors
   - Failed operations with retry

## Technical Decisions

### Gesture Library
Use `react-native-gesture-handler` and `react-native-reanimated` (already installed) for swipe gestures:
- Smooth, native-feeling animations
- Good gesture cancellation behavior
- Works well with React Navigation

### State Management
Use React hooks + SQLite as source of truth:
- No additional state management library needed
- Database queries via custom hooks provide reactive updates
- expo-sqlite supports change listeners for real-time updates

### Task Ordering
- **Scanning phase**: ORDER BY created_at ASC (oldest first)
- **Actioning phase**: ORDER BY dotted_at DESC (most recently dotted first)
  - Note: The system says "starting from the end" which means reverse order of the list
  - Since we're showing one at a time, newest dotted = last item in scan order = first shown

### Soft Deletes
Implement soft deletes (deleted_at field) to allow potential future features:
- Undo deletion
- Task history/analytics
- Recovery of accidentally deleted tasks

## Visual Design System

### Design Philosophy
Blend the tactility of pen-and-paper todo lists with clean, modern digital design. The interface should feel like interacting with physical index cards or a paper notebook, but with the precision and cleanliness of digital design.

### Color Palette
**Minimal color approach** - let content and shadows do the work:

**Light Mode:**
- Background: Off-white (#F8F8F6) - warm, paper-like
- Card surface: White (#FFFFFF)
- Primary text: Near-black (#1A1A1A)
- Secondary text: Charcoal (#666666)
- Accent: Minimal - only for dotted indicator (muted blue or ink-like color)
- Borders: Very subtle, light gray (#E8E8E8)

**Dark Mode:**
- Background: Deep charcoal (#1C1C1E) - not pure black
- Card surface: Dark gray (#2C2C2E)
- Primary text: Off-white (#F8F8F6)
- Secondary text: Medium gray (#ABABAB)
- Accent: Same minimal accent, slightly brighter
- Borders: Subtle (#3A3A3C)

### Physical Depth & Shadows
Use shadows to create the illusion of physical cards:

**Task Cards (normal state):**
```
shadow: {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.1,
  shadowRadius: 4,
  elevation: 2 // Android
}
```

**Task Cards (raised during swipe):**
```
shadow: {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.15,
  shadowRadius: 12,
  elevation: 8
}
```

**Floating Action Button:**
```
shadow: {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.2,
  shadowRadius: 8,
  elevation: 4
}
```

### Typography
**Font:** Use system fonts for best performance and native feel
- iOS: San Francisco
- Android: Roboto

**Hierarchy:**
- Task text: 18px, regular weight, line-height: 26px (generous for readability)
- Headings: 24px, medium weight
- Body/secondary: 15px, regular weight
- Button labels: 16px, medium weight

### Component Styling

**Task Cards:**
- Rounded corners: 12px (soft, card-like)
- Padding: 20px vertical, 24px horizontal (generous whitespace)
- Background: Card surface color
- Border: None or very subtle 1px border
- Shadow: As defined above
- Margin between cards: 16px

**Buttons:**
- Rounded corners: 8px
- Padding: 16px vertical, 24px horizontal
- Background: Subtle - slightly darker/lighter than background
- Border: 1px solid with subtle color
- Press state: Slight scale down (0.98) + shadow reduction

**Floating Action Button:**
- Circular, 56px diameter
- Position: Bottom right, 20px from edges
- Background: Primary text color (high contrast)
- Icon: Plus symbol, white/inverted color
- Shadow: Prominent to emphasize floating

**Modal:**
- Background: Card surface with blur backdrop
- Rounded corners: 16px (top corners only if bottom sheet)
- Padding: 24px
- Input field: Simple underline or subtle border, no background fill

### Animation Principles

**Spring Physics Settings:**
```typescript
const springConfig = {
  damping: 20,
  stiffness: 300,
  mass: 0.8,
  overshootClamping: false
};
```

**Swipe Gestures:**
- Threshold: 40% of screen width
- Card follows finger with slight resistance
- On release:
  - If past threshold: Spring to off-screen with rotation (5-8 degrees)
  - If before threshold: Spring back to center
- Next card fades in and slides up slightly (20px)

**State Transitions:**
- Card appearance: Fade in (200ms) + slide up 10px
- Card dismissal: Fade out (150ms)
- Button press: Scale to 0.98 (100ms) + subtle shadow change

**Haptic Feedback:**
- Task dotted (swipe right): `Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)`
- Task actioned: `Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)`
- Task created: `Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)`

### Layout & Spacing

**Spacing Scale:**
- xs: 4px
- sm: 8px
- md: 16px
- lg: 24px
- xl: 32px
- xxl: 48px

**Safe Areas:**
- Respect device safe areas (notches, home indicators)
- Bottom spacing for FAB: Safe area + 20px
- Top spacing for headers: Safe area + 16px

### Empty States
- Large icon (96px, muted color)
- Heading: "No tasks yet" or context-appropriate message
- Subtext: Gentle encouragement
- All text centered
- Icon + text in vertical stack

### Dark Mode Considerations
- Reduce shadow opacity (shadows less visible in dark mode)
- Increase card elevation slightly to compensate
- Use border to define edges when shadows are subtle
- Ensure accent colors have sufficient contrast

## Data Flow Example

### Creating a task:
1. User opens create modal
2. Types text, submits
3. `createTask(text)` → INSERT with created_at = now()
4. Modal closes
5. If in IDLE state and this is the only task, button updates to show "1 task ready to scan"

### Zero Resistance Scan:
1. User clicks "Start Scan"
2. State → SCANNING
3. Query undotted tasks ORDER BY created_at ASC
4. Show first task in swipeable card
5. User swipes right → `dotTask(id)` → UPDATE dotted_at = now()
6. Show next task
7. Last task swiped → State → ACTIONING

### Actioning Phase:
1. Query dotted tasks ORDER BY dotted_at DESC
2. Show first (most recently dotted) task
3. User clicks "Mark as Actioned"
4. `actionTask(id)` → UPDATE actioned_at = now()
5. Show next task
6. Last task actioned → State → IDLE

## Migration Strategy

Since this is a new feature, no migration needed. On first launch:
1. Check if database exists
2. If not, create with schema
3. If yes, check version and run migrations as needed

## Testing Strategy

### Approach: Integration Tests
Focus on testing the integration between database operations and the functions that UI components will call. Tests should get as close to the UI layer as possible without testing React components directly.

### Test Setup
1. Install testing dependencies: `bun add -d jest @testing-library/react-native`
2. Create `__tests__/` directory for test files
3. Configure Jest for React Native and TypeScript
4. Use in-memory SQLite database for tests (`:memory:`)

### Test Structure
```
__tests__/
  db/
    queries.test.ts       - Database query integration tests
  workflows/
    scanning.test.ts      - Scanning workflow tests
    actioning.test.ts     - Actioning workflow tests
    task-creation.test.ts - Task creation flow tests
```

### Example Test Cases

**Task Dotting Flow** (db/queries.test.ts):
```typescript
describe('Task dotting workflow', () => {
  it('should dot a task and include it in dotted tasks list', async () => {
    // Create a task
    const taskId = await createTask('Buy groceries');

    // Verify it's not in dotted tasks
    const dottedBefore = await getDottedTasks();
    expect(dottedBefore).toHaveLength(0);

    // Dot the task
    await dotTask(taskId);

    // Verify it appears in dotted tasks
    const dottedAfter = await getDottedTasks();
    expect(dottedAfter).toHaveLength(1);
    expect(dottedAfter[0].id).toBe(taskId);
    expect(dottedAfter[0].dotted_at).toBeTruthy();
  });
});
```

**Complete Workflow** (workflows/scanning.test.ts):
```typescript
describe('Zero Resistance Scan workflow', () => {
  it('should complete full scan and actioning cycle', async () => {
    // Create multiple tasks
    const task1 = await createTask('Task 1');
    const task2 = await createTask('Task 2');
    const task3 = await createTask('Task 3');

    // Get undotted tasks (should be all 3, oldest first)
    const undotted = await getUndottedTasks();
    expect(undotted).toHaveLength(3);
    expect(undotted[0].id).toBe(task1);

    // Dot some tasks (simulate right swipe)
    await dotTask(task1);
    await dotTask(task3);
    // task2 is skipped (left swipe)

    // Get dotted tasks for actioning (newest first)
    const dotted = await getDottedTasks();
    expect(dotted).toHaveLength(2);
    expect(dotted[0].id).toBe(task3); // Most recently dotted
    expect(dotted[1].id).toBe(task1);

    // Action the dotted tasks
    await actionTask(task3);
    await actionTask(task1);

    // Verify no more dotted tasks
    const dottedAfter = await getDottedTasks();
    expect(dottedAfter).toHaveLength(0);

    // Verify tasks appear in history
    const actioned = await getActionedTasksByDate();
    expect(actioned.length).toBeGreaterThan(0);
  });
});
```

### Key Test Scenarios
1. **Database operations**: Create, dot, action, query tasks
2. **Ordering**: Verify correct sort order for scanning vs actioning
3. **State transitions**: Empty → has tasks → dotted → actioned → empty
4. **Edge cases**: Empty database, all tasks actioned, no dotted tasks
5. **Persistence**: Verify timestamps are stored correctly
6. **Filtering**: Undotted excludes dotted, dotted excludes actioned

### Manual Testing
Key scenarios to manually test:
1. Visual polish: animations, haptics, shadows
2. Gesture feel: swipe thresholds, spring physics
3. Keyboard behavior: auto-focus, dismiss, return key
4. Cross-platform: iOS and Android visual differences
5. Dark mode: shadow and contrast adjustments
6. Long task text: wrapping, truncation, scrolling

## Future Enhancements (Not in Initial Implementation)

- Task editing
- Task deletion UI
- Re-entering tasks (as per Forster's note "Re-enter as necessary")
- Task search/filter
- Statistics/insights
- Export/backup
- Task notes/details
