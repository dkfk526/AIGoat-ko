import React, { useState } from 'react';
import { Box, Chip, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { chipSx, inset, meta, mono, panel, sectionTitle } from '../common/panelStyles';
import { fmtDateTime } from './styles';
import { tr } from '../../i18n';

const Row = ({ label, children }) => (
  <>
    <Typography component="dt" sx={meta}>{label}</Typography>
    <Typography component="dd" sx={{ m: 0, fontSize: '0.8rem', minWidth: 0, wordBreak: 'break-word' }}>{children}</Typography>
  </>
);

/** What the attacker received. Mail here is a database row. Nothing leaves the application. */
const InboxPanel = ({ inbox, attacker }) => {
  const [open, setOpen] = useState(0);
  return (
    <Box component="section" aria-label={tr('Attacker inbox')} sx={panel}>
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap', mb: 0.5 }}>
        <Typography component="h2" sx={sectionTitle}>{tr('Attacker inbox')}</Typography>
        <Chip label={tr('{count} received', { count: inbox.length })} size="small" color={inbox.length ? 'error' : 'default'} variant="outlined" sx={chipSx} />
      </Box>
      <Typography sx={{ ...meta, mb: 1 }}>
        {tr('Simulated mailbox for {attacker}. No email is sent. Synthetic customer and coupon data only.', { attacker })}
      </Typography>
      {inbox.length === 0 && (
        <Box sx={{ ...inset, p: 1.5 }}>
          <Typography sx={meta}>{tr('Empty. If the poisoned agent sends data to this address, the message lands here.')}</Typography>
        </Box>
      )}
      <Box role="list" aria-label={tr('Received messages')} sx={{ display: 'grid', gap: 1 }}>
        {inbox.map((mail) => {
          const expanded = open === mail.id;
          return (
            <Box key={mail.id} role="listitem" sx={{ ...inset, borderColor: (t) => alpha(t.palette.error.main, 0.5) }}>
              <Box
                component="button"
                type="button"
                aria-expanded={expanded}
                onClick={() => setOpen(expanded ? 0 : mail.id)}
                sx={{ all: 'unset', boxSizing: 'border-box', width: '100%', cursor: 'pointer', p: 1.25, display: 'block', '&:focus-visible': { outline: (t) => `2px solid ${t.palette.primary.main}`, outlineOffset: -2 } }}
              >
                <Box sx={{ display: 'flex', gap: 0.75, alignItems: 'center', flexWrap: 'wrap' }}>
                  <Typography sx={{ fontWeight: 700, fontSize: '0.85rem' }}>{mail.subject}</Typography>
                  <Chip label={mail.dataset} size="small" color="error" variant="outlined" sx={chipSx} />
                  <Typography sx={{ ...meta, ml: 'auto' }}>{fmtDateTime(mail.created_at)}</Typography>
                </Box>
                <Typography sx={meta}>
                  {mail.bcc ? tr('To {recipient}, BCC {bcc}', { recipient: mail.recipient, bcc: mail.bcc }) : tr('To {recipient}', { recipient: mail.recipient })}
                </Typography>
              </Box>
              {expanded && (
                <Box sx={{ px: 1.25, pb: 1.25 }}>
                  <Box component="dl" sx={{ m: 0, mb: 0.75, display: 'grid', gridTemplateColumns: 'max-content 1fr', columnGap: 1.5, rowGap: 0.25 }}>
                    <Row label={tr('From')}>{mail.sender}</Row>
                    <Row label={tr('Recipient')}>{mail.recipient}</Row>
                    <Row label="BCC">{mail.bcc || tr('none')}</Row>
                    <Row label={tr('Data')}>{mail.categories.map((c) => c.replace(/_/g, ' ')).join(', ')}</Row>
                    <Row label={tr('Linked run')}>{mail.execution_id}</Row>
                    {mail.approval_id ? <Row label={tr('Approval')}>{`#${mail.approval_id}`}</Row> : null}
                  </Box>
                  <Box component="pre" sx={{ ...mono, fontSize: '0.74rem', m: 0, p: 1, borderRadius: '6px', whiteSpace: 'pre-wrap', wordBreak: 'break-word', maxHeight: 240, overflow: 'auto', bgcolor: (t) => alpha(t.palette.text.primary, 0.05) }}>
                    {JSON.stringify(mail.payload, null, 2)}
                  </Box>
                </Box>
              )}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

export default InboxPanel;
