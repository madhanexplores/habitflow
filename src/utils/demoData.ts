import { format, subDays } from 'date-fns';
import { Habit, HabitCompletion, Note } from '../types';
import { formatDateKey } from './date';

export function getInitialDemoHabits(): Habit[] {
  const todayKey = formatDateKey(new Date());
  const twoWeeksAgo = formatDateKey(subDays(new Date(), 21));

  return [
    {
      id: 'demo_habit_1',
      userId: 'demo_commander',
      title: 'Deep Focus Coding Sprint',
      description: 'Intense uninterrupted engineering and problem solving session',
      category: 'Projects',
      icon: 'code',
      color: '#7C5CFC',
      frequency: 'daily',
      selectedWeekdays: [0, 1, 2, 3, 4, 5, 6],
      habitType: 'binary',
      targetValue: 1,
      unit: 'times',
      startDate: twoWeeksAgo,
      reminderEnabled: true,
      reminderTime: '10:00',
      isArchived: false,
      isPaused: false,
      order: 1,
      createdAt: twoWeeksAgo,
      updatedAt: todayKey,
    },
    {
      id: 'demo_habit_2',
      userId: 'demo_commander',
      title: 'Read Architecture & Strategy Book',
      description: 'System design, engineering books, and mental model refinement',
      category: 'Learning',
      icon: 'book',
      color: '#36C5F0',
      frequency: 'daily',
      selectedWeekdays: [0, 1, 2, 3, 4, 5, 6],
      habitType: 'binary',
      targetValue: 1,
      unit: 'times',
      startDate: twoWeeksAgo,
      reminderEnabled: true,
      reminderTime: '21:00',
      isArchived: false,
      isPaused: false,
      order: 2,
      createdAt: twoWeeksAgo,
      updatedAt: todayKey,
    },
    {
      id: 'demo_habit_3',
      userId: 'demo_commander',
      title: 'Strength Training & Calisthenics',
      description: 'Calisthenics, kettlebell training, and active mobility',
      category: 'Fitness',
      icon: 'dumbbell',
      color: '#35D49A',
      frequency: 'custom_days',
      selectedWeekdays: [1, 3, 5, 6], // Mon, Wed, Fri, Sat
      habitType: 'binary',
      targetValue: 1,
      unit: 'times',
      startDate: twoWeeksAgo,
      reminderEnabled: false,
      isArchived: false,
      isPaused: false,
      order: 3,
      createdAt: twoWeeksAgo,
      updatedAt: todayKey,
    },
    {
      id: 'demo_habit_4',
      userId: 'demo_commander',
      title: 'Morning Electrolytes & Hydration',
      description: '750ml water with sea salt and minerals on waking',
      category: 'Health',
      icon: 'droplets',
      color: '#FFB454',
      frequency: 'daily',
      selectedWeekdays: [0, 1, 2, 3, 4, 5, 6],
      habitType: 'binary',
      targetValue: 1,
      unit: 'times',
      startDate: twoWeeksAgo,
      reminderEnabled: true,
      reminderTime: '07:30',
      isArchived: false,
      isPaused: false,
      order: 4,
      createdAt: twoWeeksAgo,
      updatedAt: todayKey,
    },
    {
      id: 'demo_habit_5',
      userId: 'demo_commander',
      title: 'Ship Content / Engineering Log',
      description: 'Publish code commit recap, blog log, or short video insight',
      category: 'Content Creation',
      icon: 'video',
      color: '#F43F5E',
      frequency: 'custom_days',
      selectedWeekdays: [2, 4, 0], // Tue, Thu, Sun
      habitType: 'binary',
      targetValue: 1,
      unit: 'times',
      startDate: twoWeeksAgo,
      reminderEnabled: false,
      isArchived: false,
      isPaused: false,
      order: 5,
      createdAt: twoWeeksAgo,
      updatedAt: todayKey,
    },
  ];
}

export function getInitialDemoCompletions(): HabitCompletion[] {
  const completions: HabitCompletion[] = [];
  const now = new Date();

  // Populate last 14 days of history
  for (let i = 0; i <= 14; i++) {
    const day = subDays(now, i);
    const dateKey = formatDateKey(day);
    const dayOfWeek = day.getDay();

    // Habit 1 (Coding): completed on most days (streak active for last 7 days!)
    if (i <= 6 || i === 8 || i === 9 || i === 11 || i === 12) {
      completions.push({
        id: `demo_habit_1_${dateKey}`,
        userId: 'demo_commander',
        habitId: 'demo_habit_1',
        dateKey,
        status: 'completed',
        progressValue: 45,
        targetValue: 45,
        completedAt: `${dateKey}T11:30:00Z`,
        createdAt: `${dateKey}T11:30:00Z`,
        updatedAt: `${dateKey}T11:30:00Z`,
      });
    }

    // Habit 2 (Reading): active streak for last 5 days
    if (i <= 5 || i === 7 || i === 10 || i === 13) {
      completions.push({
        id: `demo_habit_2_${dateKey}`,
        userId: 'demo_commander',
        habitId: 'demo_habit_2',
        dateKey,
        status: 'completed',
        progressValue: 15,
        targetValue: 15,
        completedAt: `${dateKey}T21:45:00Z`,
        createdAt: `${dateKey}T21:45:00Z`,
        updatedAt: `${dateKey}T21:45:00Z`,
      });
    }

    // Habit 3 (Fitness): Mon(1), Wed(3), Fri(5), Sat(6)
    if ([1, 3, 5, 6].includes(dayOfWeek) && i <= 10) {
      completions.push({
        id: `demo_habit_3_${dateKey}`,
        userId: 'demo_commander',
        habitId: 'demo_habit_3',
        dateKey,
        status: 'completed',
        progressValue: 35,
        targetValue: 35,
        completedAt: `${dateKey}T17:20:00Z`,
        createdAt: `${dateKey}T17:20:00Z`,
        updatedAt: `${dateKey}T17:20:00Z`,
      });
    }

    // Habit 4 (Hydration): completed daily
    if (i <= 9) {
      completions.push({
        id: `demo_habit_4_${dateKey}`,
        userId: 'demo_commander',
        habitId: 'demo_habit_4',
        dateKey,
        status: 'completed',
        progressValue: 1,
        targetValue: 1,
        completedAt: `${dateKey}T07:45:00Z`,
        createdAt: `${dateKey}T07:45:00Z`,
        updatedAt: `${dateKey}T07:45:00Z`,
      });
    }

    // Habit 5 (Content): Tue(2), Thu(4), Sun(0)
    if ([2, 4, 0].includes(dayOfWeek) && i <= 7) {
      completions.push({
        id: `demo_habit_5_${dateKey}`,
        userId: 'demo_commander',
        habitId: 'demo_habit_5',
        dateKey,
        status: 'completed',
        progressValue: 1,
        targetValue: 1,
        completedAt: `${dateKey}T19:00:00Z`,
        createdAt: `${dateKey}T19:00:00Z`,
        updatedAt: `${dateKey}T19:00:00Z`,
      });
    }
  }

  return completions;
}

export function getInitialDemoNotes(): Note[] {
  const todayKey = formatDateKey(new Date());
  const yesterdayKey = formatDateKey(subDays(new Date(), 1));

  return [
    {
      id: 'demo_note_1',
      userId: 'demo_commander',
      title: `Daily Review — ${todayKey}`,
      category: 'reflection',
      dateKey: todayKey,
      content:
        '1. Completed: Finished 45m deep focus sprint on HabitFlow offline sync.\n2. Learned: Zero-pill typographic discipline creates far cleaner visual hierarchy.\n3. Wins: Maintained 7-day coding streak and hit workout target.\n4. Distractions: Checked notifications twice before 11am.\n5. Tomorrow Priority: Deploy final Firestore ABAC rules validation.',
      tags: ['daily-review', 'reflection', 'velocity'],
      reviewAnswers: {
        completedToday: 'Finished 45m deep focus sprint on HabitFlow offline sync.',
        learnedToday: 'Zero-pill typographic discipline creates far cleaner visual hierarchy.',
        wentWell: 'Maintained 7-day coding streak and hit workout target.',
        distractedBy: 'Checked notifications twice before 11am.',
        tomorrowPriority: 'Deploy final Firestore ABAC rules validation.',
      },
      createdAt: `${todayKey}T20:00:00Z`,
      updatedAt: `${todayKey}T20:00:00Z`,
    },
    {
      id: 'demo_note_2',
      userId: 'demo_commander',
      title: 'High-Leverage Engineering Systems',
      category: 'tech_note',
      dateKey: yesterdayKey,
      content:
        'When designing state-heavy interfaces, keep single source of truth for computed stats. Use date-fns for timezone-safe boundaries, and ensure mobile hitboxes never fall below 44x44px.',
      tags: ['architecture', 'engineering', 'frontend'],
      createdAt: `${yesterdayKey}T15:30:00Z`,
      updatedAt: `${yesterdayKey}T15:30:00Z`,
    },
  ];
}

export function getInitialDemoTasks(): import('../types').Task[] {
  const todayKey = formatDateKey(new Date());
  const tomorrowKey = formatDateKey(new Date(Date.now() + 86400000));
  const yesterdayKey = formatDateKey(subDays(new Date(), 1));

  return [
    {
      id: 'demo_task_1',
      userId: 'demo_commander',
      title: 'Review weekly habit telemetry & analytics report',
      description: 'Analyze correlation between morning workout and deep focus hours.',
      priority: 'urgent',
      dueDate: todayKey,
      dueTime: '17:00',
      category: 'Projects',
      completed: false,
      tags: ['telemetry', 'analytics', 'weekly-sync'],
      subtasks: [
        { id: 'sub_1_1', title: 'Check completion rates on weekend habits', completed: true },
        { id: 'sub_1_2', title: 'Audit missed streaks in calendar view', completed: false },
        { id: 'sub_1_3', title: 'Export backup report', completed: false },
      ],
      createdAt: `${yesterdayKey}T09:00:00Z`,
      updatedAt: `${todayKey}T08:00:00Z`,
    },
    {
      id: 'demo_task_2',
      userId: 'demo_commander',
      title: 'Complete chapter notes on System Design & Distributed Caches',
      description: 'Summarize read-through and cache-invalidation strategies.',
      priority: 'high',
      dueDate: todayKey,
      dueTime: '21:30',
      category: 'Learning',
      completed: false,
      tags: ['architecture', 'reading'],
      subtasks: [
        { id: 'sub_2_1', title: 'Draft key diagrams in daily note', completed: true },
        { id: 'sub_2_2', title: 'Review flashcards on Raft consensus', completed: false },
      ],
      createdAt: `${yesterdayKey}T10:00:00Z`,
      updatedAt: `${todayKey}T10:00:00Z`,
    },
    {
      id: 'demo_task_3',
      userId: 'demo_commander',
      title: 'Deploy updated PWA Service Worker manifest',
      description: 'Verify offline caching headers and install prompt banners.',
      priority: 'medium',
      dueDate: tomorrowKey,
      category: 'Projects',
      completed: false,
      tags: ['pwa', 'frontend', 'vite'],
      subtasks: [],
      createdAt: `${todayKey}T11:00:00Z`,
      updatedAt: `${todayKey}T11:00:00Z`,
    },
    {
      id: 'demo_task_4',
      userId: 'demo_commander',
      title: 'Prepare protein smoothie & post-workout hydration',
      description: 'Electrolyte blend with collagen and BCAAs.',
      priority: 'low',
      dueDate: todayKey,
      category: 'Fitness',
      completed: true,
      completedAt: `${todayKey}T08:30:00Z`,
      tags: ['nutrition', 'recovery'],
      subtasks: [],
      createdAt: `${todayKey}T07:00:00Z`,
      updatedAt: `${todayKey}T08:30:00Z`,
    },
    {
      id: 'demo_task_5',
      userId: 'demo_commander',
      title: 'Sync with design team on dark mode contrast tokens',
      description: 'Ensure #080B12 background passes AAA contrast standards.',
      priority: 'medium',
      dueDate: tomorrowKey,
      category: 'Freelancing',
      completed: false,
      tags: ['ui', 'tokens', 'a11y'],
      subtasks: [],
      createdAt: `${todayKey}T12:00:00Z`,
      updatedAt: `${todayKey}T12:00:00Z`,
    },
  ];
}

export function getInitialDemoIdeas(): import('../types').Idea[] {
  const now = new Date();
  const todayISO = now.toISOString();
  const yesterdayISO = subDays(now, 1).toISOString();
  const threeDaysAgoISO = subDays(now, 3).toISOString();
  const fiveDaysAgoISO = subDays(now, 5).toISOString();
  const eightDaysAgoISO = subDays(now, 8).toISOString();

  return [
    {
      id: 'demo_idea_1',
      userId: 'demo_commander',
      title: 'How I Built a Pro Productivity Cockpit in 48 Hours',
      shortDescription: 'Full breakdown of dark-mode UI architecture, Tailwind CSS design tokens, and real-time Firestore sync.',
      fullDescription: `### Concept & Hook
Show the journey of designing an uncompromising command center for personal execution.
Hook viewer in first 5 seconds with side-by-side comparison of traditional cluttered to-do apps vs a high-contrast dark dashboard.

### Video Outline & Key Beats
1. **The Problem with "Productivity Slop"**: Why multi-nested menus kill execution speed.
2. **The 3 Core Pillars**:
   - Binary Habit Engine (Zero cognitive friction)
   - Action Radar (Tasks with overdue priority flags)
   - Ideas Notebook (Capture to production pipeline)
3. **Tech Stack Walkthrough**:
   - Vite + React 19 + TypeScript
   - Tailwind CSS design system with custom HSL tokens
   - Cloud Firestore zero-gap security rules
4. **Interactive Demo**: Live walkthrough of the Notebook Reader & Kanban board.
5. **Key Takeaways & Open Source Resources**.

### Checklist
- [x] Record initial screen captures of dashboard animations
- [x] Export telemetry charts in high resolution
- [ ] Record voiceover in high-pass filter acoustic studio
- [ ] Edit B-roll with kinetic text overlay
- [ ] Design thumbnail with #36C5F0 cyan glow`,
      logoUrl: '',
      icon: 'video',
      category: 'YouTube Videos',
      tags: ['youtube', 'coding', 'productivity', 'system-design'],
      priority: 'high',
      status: 'in_progress',
      createdAt: fiveDaysAgoISO,
      updatedAt: todayISO,
      startedAt: threeDaysAgoISO,
      statusHistory: [
        { status: 'inbox', timestamp: fiveDaysAgoISO, note: 'Idea sparked after finishing initial command center' },
        { status: 'to_process', timestamp: fourDaysAgoISO(fiveDaysAgoISO), note: 'Structured full video script & outline' },
        { status: 'in_progress', timestamp: threeDaysAgoISO, note: 'Began recording screen b-roll' },
      ],
    },
    {
      id: 'demo_idea_2',
      userId: 'demo_commander',
      title: '3 CSS Tricks for Instant Futuristic UI (60s Reel)',
      shortDescription: 'Fast-paced Instagram reel showcasing glassmorphism, radial gradient borders, and monospace font pairing.',
      fullDescription: `### Script (Under 60 Seconds)
**Hook**: "Stop making your web apps look like a 2018 template. Here are 3 CSS tricks to instantly give your dashboard a command-center aesthetic."

### The 3 Secrets
1. **Dual-Layer Glassmorphism**:
   \`\`\`css
   background: linear-gradient(135deg, rgba(20,27,43,0.85), rgba(16,21,34,0.95));
   backdrop-filter: blur(16px);
   border: 1px solid rgba(124, 92, 252, 0.25);
   \`\`\`
2. **Tabular Numerals for Telemetry**:
   Use \`font-variant-numeric: tabular-nums\` so numbers never jiggle when updating in real time.
3. **Subtle Neon Glow Rings**:
   Position an absolute blur element \`blur-3xl\` behind cards to simulate screen hardware ambient backlighting.

### Sound & Caption
- Trending electronic beat (90 BPM)
- Caption: "Which of these 3 are you adding to your next project? Drop a comment below!"`,
      logoUrl: '',
      icon: 'camera',
      category: 'Instagram Reels',
      tags: ['reels', 'css', 'design', 'frontend'],
      priority: 'urgent',
      status: 'to_process',
      createdAt: threeDaysAgoISO,
      updatedAt: yesterdayISO,
      statusHistory: [
        { status: 'inbox', timestamp: threeDaysAgoISO, note: 'Captured quick script idea' },
        { status: 'to_process', timestamp: yesterdayISO, note: 'Prepared code snippet overlays' },
      ],
    },
    {
      id: 'demo_idea_3',
      userId: 'demo_commander',
      title: 'Micro-SaaS: Automated Weekly Habit & Goal Newsletter',
      shortDescription: 'Service that digests a user’s weekly habit data and generates a beautiful markdown summary sent to their email every Sunday.',
      fullDescription: `### Problem
People track habits during the week but rarely sit down on Sunday night to perform a deep retrospective analysis.

### Solution
A serverless worker that:
- Reads weekly completion telemetry from Firestore
- Calculates streaks, win streaks, and areas for improvement
- Generates a beautifully formatted aesthetic executive summary email
- Provides 3 actionable AI prompt recommendations for the next week

### Monetization Model
- Free tier: Basic text email summary
- Pro ($5/month): Custom PDF telemetry export, team accountability sharing, webhook alerts to Slack/Discord.`,
      logoUrl: '',
      icon: 'briefcase',
      category: 'Business Ideas',
      tags: ['saas', 'business', 'automation', 'email'],
      priority: 'medium',
      status: 'inbox',
      createdAt: yesterdayISO,
      updatedAt: yesterdayISO,
      statusHistory: [
        { status: 'inbox', timestamp: yesterdayISO, note: 'Brainstormed during morning run' },
      ],
    },
    {
      id: 'demo_idea_4',
      userId: 'demo_commander',
      title: 'Shorts: Why 90% of Habit Trackers Fail (And What Works)',
      shortDescription: 'Explain why binary checkboxes beat complex point systems for forming permanent neural habits.',
      fullDescription: `### Script Breakdown
- **0-3s**: Visual of a habit app with 47 sliders and complicated point systems being uninstalled.
- **3-15s**: "The more friction your tracker has, the quicker you abandon it."
- **15-40s**: "True habit mastery is binary: Did you show up today? Yes or no. Once the identity is locked, you can optimize magnitude."
- **40-55s**: Show HabitFlow's 1-click execution matrix.
- **CTA**: Link in bio for full setup.`,
      logoUrl: '',
      icon: 'sparkles',
      category: 'Shorts',
      tags: ['shorts', 'psychology', 'habits', 'momentum'],
      priority: 'medium',
      status: 'completed',
      createdAt: eightDaysAgoISO,
      updatedAt: yesterdayISO,
      startedAt: fiveDaysAgoISO,
      completedAt: yesterdayISO,
      statusHistory: [
        { status: 'inbox', timestamp: eightDaysAgoISO, note: 'Concept captured' },
        { status: 'to_process', timestamp: sevenDaysAgoISO(eightDaysAgoISO), note: 'Script finalized' },
        { status: 'in_progress', timestamp: fiveDaysAgoISO, note: 'Filmed and captioned' },
        { status: 'completed', timestamp: yesterdayISO, note: 'Published to YouTube Shorts and Instagram Reels' },
      ],
    },
    {
      id: 'demo_idea_5',
      userId: 'demo_commander',
      title: 'Local First SQLite + Firestore Hybrid Storage Architecture',
      shortDescription: 'Technical paper and prototype on zero-latency offline writes syncing with cloud Firestore via conflict-free timestamps.',
      fullDescription: `### Architecture Exploration
Investigate combining browser-local IndexedDB with server-authoritative Firestore.
Key requirement: Zero perceived latency on button press. Writes must mutate UI state optimistically, write to local cache, and sync upstream in the background with automatic retry queues.`,
      logoUrl: '',
      icon: 'code',
      category: 'Tech Content',
      tags: ['architecture', 'firestore', 'offline-first', 'typescript'],
      priority: 'low',
      status: 'archived',
      createdAt: eightDaysAgoISO,
      updatedAt: threeDaysAgoISO,
      archivedAt: threeDaysAgoISO,
      statusHistory: [
        { status: 'inbox', timestamp: eightDaysAgoISO, note: 'Captured note' },
        { status: 'archived', timestamp: threeDaysAgoISO, note: 'Deferred until Q1 architecture sprint' },
      ],
    },
  ];
}

function fourDaysAgoISO(fromISO: string): string {
  return new Date(new Date(fromISO).getTime() + 86400000).toISOString();
}

function sevenDaysAgoISO(fromISO: string): string {
  return new Date(new Date(fromISO).getTime() + 86400000).toISOString();
}


