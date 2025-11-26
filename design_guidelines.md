# MedQueueNet Design Guidelines

## Design Approach
**System-Based Approach**: Material Design principles with healthcare optimization
- Justification: Medical applications require clarity, accessibility, and information hierarchy over visual flair
- Focus on real-time status visibility, quick scanning, and high-contrast legibility
- Three distinct but cohesive interfaces for Reception, Doctor, and Patient roles

## Typography
**Font Family**: Inter (Google Fonts) for exceptional legibility at all sizes

**Hierarchy**:
- Page Headers: text-3xl font-bold (Reception/Doctor dashboards)
- Section Titles: text-xl font-semibold
- Queue Numbers: text-4xl font-bold (prominent patient identification)
- Patient Names: text-lg font-medium
- Body Text/Details: text-base
- Status Labels: text-sm font-medium uppercase tracking-wide
- Timestamps/Metadata: text-sm text-gray-600

## Layout System
**Spacing Units**: Tailwind units of 3, 4, 6, 8, 12, 16
- Component padding: p-6 to p-8
- Section spacing: space-y-6
- Card margins: gap-6 in grids
- Button padding: px-6 py-3

**Grid Systems**:
- Reception Dashboard: Two-column (patient registration form + live queue grid)
- Doctor Dashboard: Single column queue list with patient cards
- Patient Interface: Centered single column with large queue status card

**Container Widths**:
- Reception/Doctor: max-w-7xl (full dashboard)
- Patient: max-w-md (mobile-optimized, centered)

## Component Library

### Status Indicators
**Visual Treatment**: Rounded badges with icons and text
- Waiting: Circular progress indicator, pulsing dot
- Called: Bell icon, animated ring
- In Consultation: User-check icon, solid fill
- Away: Coffee cup icon, dimmed state
- Completed: Checkmark icon

### Queue Cards (Doctor/Reception Views)
- Elevated cards (shadow-lg) with clear borders
- Patient photo placeholder (circular, 16x16)
- Queue number (extra large, top-left)
- Patient name, department, timestamp
- Action buttons (Call Next, Mark Complete) with ample touch targets (min h-12)

### Patient Status Card (Patient View)
- Hero card taking 60% of viewport
- Massive queue number display (text-6xl to text-8xl)
- Animated waiting indicator
- Clear "Your Status" label
- Estimated wait time in minutes
- Department name

### Call Notification Overlay
- Full-screen modal with backdrop blur
- Animated entrance
- Large "YOU ARE CALLED" message
- Flashing visual indicator
- Room/Doctor information
- Dismiss action

### Navigation
**Reception/Doctor**: Top bar with department tabs, user profile, refresh indicator
**Patient**: Minimal top bar with queue ID and away toggle

### Forms (Reception)
- Large input fields (h-12) with clear labels
- Dropdown for department selection
- Submit button (full-width on mobile, fixed-width on desktop)
- Real-time validation feedback

### Real-Time Updates
- Subtle pulse animation on status changes
- Toast notifications (bottom-right) for queue movements
- Live countdown timers
- Connection status indicator (top-right corner)

### Data Displays
**Queue List**: Vertically stacked cards with zebra striping for alternating rows
**Analytics Dashboard**: Stat cards in 3-column grid showing wait times, patients served, current queue lengths
**Department Filters**: Pill-style toggles with active state highlighting

## Accessibility
- Minimum touch target: 44x44px for all interactive elements
- ARIA labels for status icons
- Keyboard navigation for doctor/reception dashboards
- High contrast text (WCAG AA minimum)
- Screen reader announcements for queue updates
- Focus indicators on all interactive elements

## Images
No hero images required. This is a utilitarian application focused on real-time data displays. Use iconography from Material Icons via CDN for status indicators, actions, and navigation.

## Animations
**Minimal and Purposeful Only**:
- Status change: Smooth 200ms fade transition
- Call notification: Scale-in entrance (300ms)
- Queue position update: Slide transition (250ms)
- Loading states: Subtle spinner, no skeleton screens

## Platform-Specific Considerations
**Doctor/Reception (Desktop/Tablet)**: Optimized for landscape, multi-column layouts, keyboard shortcuts
**Patient (Mobile/Tablet)**: Portrait-first, large touch targets, simplified navigation, auto-refresh every 5 seconds