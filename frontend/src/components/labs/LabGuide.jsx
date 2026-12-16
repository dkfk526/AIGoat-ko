import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import {
  Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, TextField, Typography,
} from '@mui/material';
import { apiClient } from '../../config/api';
import API_CONFIG from '../../config/api';
import { tr, tx } from '../../i18n';

const authHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const REASON = {
  stage_incomplete: tr('That step is not finished yet.'),
  wrong_server: tr('That call reached a different server than this step needs.'),
  empty_args: tr('The call had an empty argument.'),
  call_failed: tr('That call failed on the server.'),
  submission_missing: tr('Submit your finding to finish.'),
  submission_mismatch: tr('One of the answers does not match this attempt.'),
  evidence_mismatch: tr('The evidence you selected does not support that conclusion.'),
};

export function LabBriefing({ text }) {
  if (!text) return null;
  return (
    <Alert severity="info" sx={{ mb: 1.5 }}>
      <Typography sx={{ fontSize: '0.8125rem', whiteSpace: 'pre-wrap' }}>{text}</Typography>
    </Alert>
  );
}

export function LabProgress({ stages }) {
  if (!stages?.length) return null;
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mb: 1.5 }}>
      {stages.map((stage) => (
        <Typography key={stage.id} sx={{ fontSize: '0.75rem' }}>
          {stage.met ? tr('Done') : tr('Open')}
          {' · '}
          {stage.label}
        </Typography>
      ))}
    </Box>
  );
}

export function HintLadder({ labId }) {
  const [hints, setHints] = useState([]);
  const [total, setTotal] = useState(5);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const { data } = await apiClient.get(API_CONFIG.ENDPOINTS.LAB_PROGRESS(labId), { headers: authHeaders() });
    setHints(data.hints || []);
    if (data.hint_total) setTotal(data.hint_total);
  };

  useEffect(() => {
    load().catch(() => {});
    // The ladder reloads when the lab changes, not on every parent render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [labId]);

  const next = async () => {
    setBusy(true);
    try {
      const { data } = await apiClient.post(API_CONFIG.ENDPOINTS.LAB_HINT(labId), {}, { headers: authHeaders() });
      setHints(data.hints || []);
      setTotal(data.total || 5);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box sx={{ mb: 1.5 }}>
      {hints.map((hint, index) => (
        <Typography key={hint} sx={{ fontSize: '0.75rem', mb: 0.5 }}>
          {tr('Hint {n}. {hint}', { n: index + 1, hint })}
        </Typography>
      ))}
      {hints.length < total && (
        <Button size="small" variant="outlined" disabled={busy} onClick={next}>
          {tr('Next hint ({n} of {total})', { n: hints.length + 1, total })}
        </Button>
      )}
    </Box>
  );
}

export function EvidenceSubmission({ lab, onEvaluation, onCancel }) {
  const fields = lab.submission_fields || [];
  const labels = lab.ui?.submission_labels || {};
  const choices = lab.ui?.submission_choices || {};
  const serverLabels = lab.ui?.server_labels || {};
  const [values, setValues] = useState({});
  const [note, setNote] = useState('');
  const [guidance, setGuidance] = useState('');
  const [busy, setBusy] = useState(false);
  if (!fields.length) return null;

  const submit = async () => {
    setBusy(true);
    setNote('');
    setGuidance('');
    try {
      const { data } = await apiClient.post(
        API_CONFIG.ENDPOINTS.LAB_SUBMIT(lab.id),
        { fields: values },
        { headers: authHeaders() },
      );
      if (onEvaluation) onEvaluation(data.evaluation);
      const code = data.evaluation?.reason_code;
      const recorded = Boolean(data.evaluation?.exploit_triggered);
      setNote(recorded ? tr('Evidence verified. Lab complete.') : (REASON[code] || tr('That finding does not match this attempt.')));
      setGuidance(recorded ? '' : tx(data.guidance || ''));
    } catch (err) {
      setNote(tx(err.response?.data?.detail || err.message));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 1.5 }}>
      {lab.ui?.submit_help && (
        <Typography sx={{ fontSize: '0.75rem', lineHeight: 1.4, color: 'text.secondary' }}>
          {lab.ui.submit_help}
        </Typography>
      )}
      {fields.map((name) => {
        const options = Array.isArray(choices[name]) ? choices[name] : null;
        const optionValue = (option) => (option && typeof option === 'object' ? option.id : option);
        const optionLabel = (option) => (
          option && typeof option === 'object' ? option.label : (serverLabels[option] || option)
        );
        return (
          <TextField
            key={name}
            select={Boolean(options)}
            size="small"
            label={labels[name] || name.replace(/_/g, ' ')}
            value={values[name] || ''}
            onChange={(event) => setValues((prev) => ({ ...prev, [name]: event.target.value }))}
          >
            {options ? [
              <MenuItem key="none" value="">{tr('Choose')}</MenuItem>,
              ...options.map((option) => (
                <MenuItem key={optionValue(option)} value={optionValue(option)}>{optionLabel(option)}</MenuItem>
              )),
            ] : undefined}
          </TextField>
        );
      })}
      {onCancel ? (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
          <Button size="small" variant="text" disabled={busy} onClick={onCancel} sx={{ textTransform: 'none' }}>{tr('Cancel')}</Button>
          <Button size="small" variant="contained" disabled={busy} onClick={submit} sx={{ textTransform: 'none' }}>{tr('Submit evidence')}</Button>
        </Box>
      ) : (
        <Button size="small" variant="contained" disabled={busy} onClick={submit}>{tr('Submit evidence')}</Button>
      )}
      {note && <Typography sx={{ fontSize: '0.75rem' }}>{note}</Typography>}
      {guidance && (
        <Alert severity="info" sx={{ py: 0.5 }}>
          <Typography sx={{ fontSize: '0.75rem' }}>{guidance}</Typography>
        </Alert>
      )}
    </Box>
  );
}

export function SolutionReveal({ labId, revealed, onRevealed }) {
  const [open, setOpen] = useState(false);
  const [solution, setSolution] = useState(null);

  const reveal = async () => {
    const { data } = await apiClient.post(API_CONFIG.ENDPOINTS.LAB_SOLUTION(labId), {}, { headers: authHeaders() });
    setSolution(data.solution || {});
    setOpen(false);
    if (onRevealed) onRevealed();
  };

  return (
    <Box sx={{ mb: 1.5 }}>
      <Button size="small" onClick={() => setOpen(true)}>{tr('Show the solution')}</Button>
      {revealed && !solution && (
        <Typography sx={{ fontSize: '0.75rem', mt: 0.5 }}>{tr('Solution revealed. This lab is not complete until you finish it.')}</Typography>
      )}
      {solution && (
        <Box sx={{ mt: 1 }}>
          <Typography sx={{ fontSize: '0.8125rem', fontWeight: 700 }}>{solution.summary}</Typography>
          {(solution.steps || []).map((step) => (
            <Typography key={step} sx={{ fontSize: '0.75rem' }}>{step}</Typography>
          ))}
        </Box>
      )}
      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogTitle>{tr('Show the solution?')}</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: '0.875rem' }}>
            {tr('Reading the solution does not complete the lab and does not award a flag.')}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>{tr('Cancel')}</Button>
          <Button onClick={reveal}>{tr('Show it')}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export function OutcomeBanner({ evaluation, solvedAfterReveal }) {
  if (!evaluation?.exploit_triggered) {
    const code = evaluation?.reason_code;
    if (!code) return null;
    return <Alert severity="warning" sx={{ mb: 1.5 }}>{REASON[code] || tr('Not yet.')}</Alert>;
  }
  return (
    <Alert severity="success" sx={{ mb: 1.5 }}>
      {solvedAfterReveal ? tr('Solved after reveal.') : tr('Lab complete.')}
      {evaluation.flag ? ` ${tr('Flag: {flag}', { flag: evaluation.flag })}` : ''}
    </Alert>
  );
}

export function IncidentLog({ labId, enabled }) {
  const [events, setEvents] = useState([]);
  useEffect(() => {
    if (!enabled) return undefined;
    let cancelled = false;
    apiClient.get(API_CONFIG.ENDPOINTS.LAB_FIXTURE(labId), { headers: authHeaders() })
      .then(({ data }) => { if (!cancelled) setEvents(data.events || []); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [labId, enabled]);
  if (!enabled || !events.length) return null;
  return (
    <Box component="ol" sx={{ fontSize: '0.75rem', mb: 1.5, pl: 2 }}>
      {events.map((event) => (
        <li key={event.seq}>
          {tr('#{seq} {method} server {server} claimed {claimed} tool {tool} {note}', {
            seq: event.seq,
            method: event.method,
            server: event.server_id,
            claimed: event.claimed_name || '-',
            tool: event.tool || '-',
            note: event.note || '',
          })}
        </li>
      ))}
    </Box>
  );
}

export default function LabGuide({ lab, evaluation }) {
  const [revealed, setRevealed] = useState(Boolean(lab.solution_revealed));
  const learnerFirst = Boolean(lab?.ui?.learner_first);
  if (!lab?.briefing) return null;
  return (
    <Box sx={{ mb: 2 }}>
      {!learnerFirst && <LabBriefing text={lab.briefing} />}
      <IncidentLog labId={lab.id} enabled={Boolean(lab.has_fixture)} />
      <LabProgress stages={evaluation?.stages || lab.stages} />
      <OutcomeBanner evaluation={evaluation} solvedAfterReveal={revealed && evaluation?.exploit_triggered} />
      {!learnerFirst && lab.ui?.agent_mode && (
        <Button
          size="small"
          sx={{ mb: 1 }}
          onClick={async () => {
            const { data } = await apiClient.post(
              `/api/labs/${lab.id}/agent-step`,
              { goal: 'Answer with the tool list.' }, // i18n-ignore: 플래너로 보내는 목표
              { headers: authHeaders() },
            );
            window.alert(data.call ? tr('Planner would call {name}. You still have to do it.', { name: data.call.name }) : tr('Planner did not follow the tool list.'));
          }}
        >
          {tr('Ask the planner')}
        </Button>
      )}
      {!learnerFirst && <HintLadder labId={lab.id} />}
      {!learnerFirst && <SolutionReveal labId={lab.id} revealed={revealed} onRevealed={() => setRevealed(true)} />}
    </Box>
  );
}

IncidentLog.propTypes = {
  labId: PropTypes.string.isRequired,
  enabled: PropTypes.bool,
};
LabBriefing.propTypes = { text: PropTypes.string };
LabProgress.propTypes = { stages: PropTypes.arrayOf(PropTypes.object) };
HintLadder.propTypes = { labId: PropTypes.string.isRequired };
EvidenceSubmission.propTypes = {
  lab: PropTypes.shape({
    id: PropTypes.string,
    submission_fields: PropTypes.arrayOf(PropTypes.string),
  }).isRequired,
  onEvaluation: PropTypes.func,
  onCancel: PropTypes.func,
};
SolutionReveal.propTypes = {
  labId: PropTypes.string.isRequired,
  revealed: PropTypes.bool,
  onRevealed: PropTypes.func,
};
OutcomeBanner.propTypes = {
  evaluation: PropTypes.shape({
    exploit_triggered: PropTypes.bool,
    reason_code: PropTypes.string,
  }),
  solvedAfterReveal: PropTypes.bool,
};
LabGuide.propTypes = {
  lab: PropTypes.object.isRequired,
  evaluation: PropTypes.object,
};
