/**
 * Evidence vocabulary shared by every threat-modeling data module and component.
 *
 * Rule for this page: a claim is never presented as a "vulnerability" unless
 * the repo proves it AND it is not an intentional training weakness.
 *   verified          - supported by code or configuration, with a repo path.
 *   hypothesis        - a threat derived from the architecture. Not confirmed.
 *   needs-validation  - a potential weakness that must be tested before anyone
 *                       calls it a finding.
 * Two flags can sit on top of a verified claim:
 *   byDesign          - an intentional training weakness (the lab is the point).
 *   absence           - "no control found in this repo" (a verified absence of
 *                       code, not a confirmed exploitable flaw).
 */

import { tr } from '../../i18n';

export const EVIDENCE_CLASSES = ['verified', 'hypothesis', 'needs-validation'];

export const EVIDENCE_META = {
  verified: {
    label: tr('Verified in repo'),
    short: tr('Verified'),
    description: tr('Supported by code or configuration. A repo path is cited.'),
  },
  hypothesis: {
    label: tr('Threat hypothesis'),
    short: tr('Hypothesis'),
    description: tr('Derived from the architecture. Not confirmed by a test.'),
  },
  'needs-validation': {
    label: tr('Needs validation'),
    short: tr('Validate'),
    description: tr('A potential weakness that must be tested before it is called a finding.'),
  },
};

export const FLAG_META = {
  byDesign: {
    label: tr('By design (training lab)'),
    description: tr('An intentional teaching weakness. It is the product, not a bug.'),
  },
  absence: {
    label: tr('No control found in repo'),
    description: tr('A verified absence of code. It is not proof of an exploitable flaw.'),
  },
  analytical: {
    label: tr('Analytical recommendation'),
    description: tr('AIGoat teaching commentary. Not an official framework mapping.'),
  },
};

/** Build a claim object. */
export const claim = (text, evidence = 'verified', extra = {}) => ({
  text,
  evidence,
  ...extra,
});

/** Shorthands used inside the data files. */
export const verified = (text, refs = [], extra = {}) => claim(text, 'verified', { refs, ...extra });
export const hypothesis = (text, extra = {}) => claim(text, 'hypothesis', extra);
export const validate = (text, extra = {}) => claim(text, 'needs-validation', extra);
