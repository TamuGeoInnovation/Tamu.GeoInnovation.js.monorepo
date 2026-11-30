import type { Auth0ProfileAsRead } from '../../dashboards/dashboard-profiles.service';

import type { Submission } from '../../entities/all.entity';

/**
 * Who submitted a competition entry, as the admin list shows it (#2799). A submission keeps only its submitter's
 * account id; the rest is their Auth0 profile.
 */
export interface SubmissionSubmitter {
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  /** Their major (`education.fieldOfStudy`), whatever they signed up as (#4022). */
  major: string | null;
  /**
   * Their department (`occupation.department`), whatever they signed up as (#4022). One field used to hold a student's
   * field of study, or anyone else's department, so the other was never shown.
   */
  department: string | null;
}

/** A submission in the admin list: `submitter` is null when the account could not be read. */
export type SubmissionWithSubmitter = Submission & { submitter: SubmissionSubmitter | null };

export function submitterOf(profile: Auth0ProfileAsRead): SubmissionSubmitter {
  const info = profile.user_info;
  const education = profile.user_metadata?.education;
  const occupation = profile.user_metadata?.occupation;

  // An account with no given or family name (some social sign-ins) still has a display name.
  const named = Boolean(info?.given_name || info?.family_name);

  return {
    firstName: (named ? info?.given_name : info?.name) || null,
    lastName: (named && info?.family_name) || null,
    email: info?.email || null,
    major: education?.fieldOfStudy || null,
    department: occupation?.department || null
  };
}
