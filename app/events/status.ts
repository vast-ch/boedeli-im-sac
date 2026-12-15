// One word for where an event stands, for its badge: can I still go?

import { daysBetween } from './dates.ts';
import { isPast } from './filter.ts';

import type { ClubEvent } from './types.ts';

export type StatusKey =
  | 'past'
  | 'full'
  | 'waitlist'
  | 'notYet'
  | 'deadlineSoon'
  | 'deadlinePassed'
  | 'online'
  | 'contact'
  | 'noSignUp';

export interface Status {
  key: StatusKey;
  color: 'neutral' | 'success' | 'warning' | 'danger' | 'secondary';
  /** The sign-up deadline, for "until ...". */
  date?: string;
}

/** Days before the deadline that it counts as soon. */
const SOON = 14;

export function statusOf(event: ClubEvent, today: string): Status {
  if (isPast(event, today)) return { key: 'past', color: 'neutral' };
  if (event.full && event.waitlist)
    return { key: 'waitlist', color: 'warning' };
  if (event.full) return { key: 'full', color: 'danger' };
  if (!event.published) return { key: 'notYet', color: 'neutral' };

  if (event.signUpBy) {
    if (event.signUpBy < today) {
      return { key: 'deadlinePassed', color: 'danger', date: event.signUpBy };
    }
    if (daysBetween(today, event.signUpBy) <= SOON) {
      return { key: 'deadlineSoon', color: 'warning', date: event.signUpBy };
    }
  }

  if (event.signUpOnline) return { key: 'online', color: 'success' };
  if (event.leader?.emails.length || event.leader?.phones.length) {
    return { key: 'contact', color: 'secondary' };
  }

  return { key: 'noSignUp', color: 'neutral' };
}
