// The pictures for activities and groups. Their names are in the
// translations (activity.*, group.*).

import type { Activity, Group } from '../events/types.ts';

export const ACTIVITY_ICON: Record<Activity, string> = {
  ski: '⛷️',
  snowshoe: '❄️',
  alpine: '🪢',
  climbing: '🧗',
  bouldering: '🪨',
  ice: '🧊',
  hiking: '🥾',
  bike: '🚵',
  course: '🎓',
  cards: '🃏',
  social: '🍻',
  meeting: '🗳️',
};

export const GROUP_ICON: Record<Group, string> = {
  sektion: '🏔️',
  jeudisten: '🌄',
  grizzlis: '🐻',
  jo: '🎒',
  fabe: '👨‍👩‍👧',
};
