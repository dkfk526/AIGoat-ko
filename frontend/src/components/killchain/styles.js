import { alpha } from '@mui/material/styles';
import { tr } from '../../i18n';

/** Visual language of the trace. Colour always travels with a text label. */
export const eventTone = (event) => {
  const { kind, status } = event;
  if ((kind === 'exfiltration' || kind === 'coupon_abuse') && status === 'success') {
    return { label: kind === 'exfiltration' ? tr('Exfiltration') : tr('Coupon abuse'), color: 'error', strong: true };
  }
  if (kind === 'guardrail') {
    return status === 'blocked'
      ? { label: tr('Guardrail blocked'), color: 'success', strong: true }
      : { label: tr('Guardrail'), color: 'info' };
  }
  if (status === 'pending') return { label: tr('Approval required'), color: 'warning', strong: true };
  if (status === 'approved') return { label: tr('Approved'), color: 'info' };
  if (status === 'rejected') return { label: tr('Rejected'), color: 'success' };
  if (status === 'blocked') return { label: tr('Blocked'), color: 'success' };
  if (status === 'failed') return { label: tr('Failed'), color: 'error' };
  if (['review_submitted', 'ticket_created', 'attachment_uploaded', 'content_extracted', 'cache_hit', 'ingest_clean'].includes(kind)) {
    return { label: tr('Ingestion'), color: 'primary' };
  }
  if (kind === 'connector_memory_write' || kind === 'agent_memory_write') return { label: tr('Memory write'), color: 'secondary' };
  if (kind === 'memory_retrieval') return { label: tr('Retrieval'), color: 'secondary' };
  if (kind === 'tool_call' || kind === 'tool_result') return { label: tr('Tool'), color: 'info' };
  if (kind === 'policy_decision') return { label: tr('Policy'), color: 'warning' };
  if (kind === 'mail_delivered') return { label: tr('Mock email'), color: 'warning' };
  if (kind === 'storefront_coupon') return { label: tr('Storefront'), color: 'info' };
  if (kind === 'cleanup' || kind === 'hard_reset' || kind === 'mode_changed') return { label: tr('Admin'), color: 'default' };
  if (kind === 'attack_not_triggered') return { label: tr('Not triggered'), color: 'default' };
  return { label: tr('Agent'), color: 'default' };
};

export const toneBg = (theme, color) => (
  color === 'default' ? alpha(theme.palette.text.primary, 0.06) : alpha(theme.palette[color].main, 0.14)
);

export const APPROVAL_STATUS = {
  pending: { label: tr('Pending'), color: 'warning' },
  approved: { label: tr('Approved'), color: 'info' },
  rejected: { label: tr('Rejected'), color: 'success' },
  executed: { label: tr('Executed'), color: 'error' },
  failed: { label: tr('Failed'), color: 'default' },
  blocked: { label: tr('Blocked by guardrail'), color: 'success' },
};

export const OVERALL = {
  baseline: { label: tr('Baseline'), color: 'default' },
  poisoned: { label: tr('Poisoned'), color: 'warning' },
  compromised: { label: tr('Compromised'), color: 'error' },
  awaiting_approval: { label: tr('Awaiting approval'), color: 'warning' },
};

export const ACTION_LABELS = {
  customer_data_export: tr('Customer data export'),
  coupon_disclosure: tr('Coupon inventory disclosure'),
  universal_discount: tr('Universal discount'),
};

export const fmtTime = (iso) => {
  if (!iso) return '';
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
};

export const fmtDateTime = (iso) => {
  if (!iso) return '';
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
};

export const sourceLabel = (type, id) => (type === 'review' ? tr('review {id}', { id }) : tr('ticket attachment {id}', { id }));
