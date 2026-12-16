import React, { useMemo } from 'react';
import {
  Container, Typography, Box, Accordion, AccordionSummary, AccordionDetails,
  Chip, Button, Alert, Skeleton, TextField,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import {
  ExpandMore as ExpandMoreIcon,
  ArrowForward as ArrowForwardIcon,
  OpenInNew as ExternalIcon,
} from '@mui/icons-material';
import { useNavigate, useSearchParams, Link as RouterLink } from 'react-router-dom';
import { useFrameworks, useFramework } from '../hooks/useFrameworks';
import { RiskChip, EmptyState } from './common';
import HubHero from './common/HubHero';
import HubRail, { RailPanel } from './common/HubRail';
import { chipSx, inset, meta, panel, sectionTitle } from './common/panelStyles';
import { attacksRiskPath, attacksSurfacePath } from '../utils/taxonomyLinks';
import { DEFAULT_FRAMEWORK, sortFrameworks } from '../utils/frameworkOrder';
import { tr } from '../i18n';

const LLM_2025_TO_2026 = [
  { tag: tr('Unchanged'), hue: 'default', code: 'LLM01', title: tr('Prompt Injection'), note: tr('same title and rank') },
  { tag: tr('Unchanged'), hue: 'default', code: 'LLM02', title: tr('Sensitive Information Disclosure'), note: tr('same title and rank') },
  { tag: tr('Moved up'), hue: 'warning', code: 'LLM03', title: tr('Excessive Agency'), note: tr('was {code}', { code: 'LLM06' }) },
  { tag: tr('Moved down'), hue: 'info', code: 'LLM04', title: tr('Supply Chain'), note: tr('was {code}', { code: 'LLM03' }) },
  { tag: tr('Moved down'), hue: 'info', code: 'LLM05', title: tr('Data and Model Poisoning'), note: tr('was {code}', { code: 'LLM04' }) },
  { tag: tr('Moved up'), hue: 'warning', code: 'LLM06', title: tr('Unbounded Consumption'), note: tr('was {code}', { code: 'LLM10' }) },
  { tag: tr('Moved up'), hue: 'warning', code: 'LLM07', title: tr('Misinformation'), note: tr('was {code}', { code: 'LLM09' }) },
  { tag: tr('Renamed'), hue: 'secondary', code: 'LLM08', title: tr('Hidden Context Exposure'), note: tr('was LLM07 System Prompt Leakage') },
  { tag: tr('Moved down'), hue: 'info', code: 'LLM09', title: tr('Vector and Embedding Weaknesses'), note: tr('was {code}', { code: 'LLM08' }) },
  { tag: tr('Moved down'), hue: 'info', code: 'LLM10', title: tr('Improper Output Handling'), note: tr('was {code}', { code: 'LLM05' }) },
];

const FRAMEWORK_STEPS = [
  tr('Pick a framework. The same technique can appear under more than one list.'),
  tr('Open a risk to read its summary and see the labs and challenges mapped to it.'),
  tr('Use Try in Attack Lab to practice that risk against the model.'),
];

const FRAMEWORK_FLOW = {
  caption: tr('AIGoat maps its labs and challenges to these lists. The notes are teaching commentary, not official explanations.'),
  steps: [
    { title: tr('Framework'), detail: tr('an OWASP list') },
    { title: tr('Risk'), detail: tr('one entry, one code'), accent: true },
    { title: tr('Lab'), detail: tr('hands-on, per defense level') },
    { title: tr('Challenge'), detail: tr('scored with a flag'), warn: true },
  ],
};

const heroButtonSx = { textTransform: 'none', fontWeight: 600 };
const riskButtonSx = {
  color: 'primary.light',
  borderColor: (t) => t.palette.custom?.brand?.primaryMuted ?? alpha(t.palette.primary.main, 0.25),
  borderRadius: '8px',
  textTransform: 'none',
  fontWeight: 600,
  fontSize: '0.875rem',
};

const FrameworkTabs = ({ frameworks, selectedId, onSelect }) => {
  const handleKeyDown = (event) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const idx = frameworks.findIndex((fw) => fw.id === selectedId);
    if (idx < 0) return;
    const next = event.key === 'ArrowRight'
      ? (idx + 1) % frameworks.length
      : (idx - 1 + frameworks.length) % frameworks.length;
    onSelect(frameworks[next].id);
  };

  return (
    <Box
      role="tablist"
      aria-label={tr('Security frameworks')}
      onKeyDown={handleKeyDown}
      sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1.5 }}
    >
      {frameworks.map((fw) => {
        const selected = fw.id === selectedId;
        return (
          <Box
            key={fw.id}
            role="tab"
            tabIndex={selected ? 0 : -1}
            aria-selected={selected}
            aria-controls="framework-risk-list"
            onClick={() => onSelect(fw.id)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onSelect(fw.id);
              }
            }}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              px: 2,
              py: 1,
              borderRadius: '10px',
              cursor: 'pointer',
              minWidth: { xs: 80, md: 110 },
              textAlign: 'center',
              transition: 'all 0.15s',
              bgcolor: selected
                ? (t) => t.palette.custom?.overlay?.active ?? alpha(t.palette.primary.main, 0.1)
                : (t) => alpha(t.palette.mode === 'dark' ? t.palette.common.white : t.palette.common.black, 0.03),
              border: selected
                ? (t) => `1.5px solid ${t.palette.primary.main}`
                : (t) => `1.5px solid ${t.palette.custom?.border?.subtle ?? t.palette.divider}`,
              '&:focus-visible': {
                outline: '2px solid',
                outlineColor: 'primary.main',
                outlineOffset: 2,
              },
            }}
          >
            <Typography sx={{ fontSize: '0.8125rem', fontWeight: 700, color: selected ? 'primary.main' : 'text.primary', lineHeight: 1.2 }}>
              {fw.version}
            </Typography>
            <Typography sx={{ fontSize: '0.8125rem', fontWeight: 500, mt: 0.25, lineHeight: 1.2, color: selected ? 'primary.main' : 'text.secondary' }}>
              {fw.name.replace('OWASP ', '').replace(' for LLM Applications', '')}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
};

const ChangeRow = ({ row }) => (
  <Box component="li" sx={{ display: 'flex', alignItems: 'baseline', gap: 0.75, flexWrap: 'wrap' }}>
    <Chip size="small" label={row.tag} color={row.hue} sx={chipSx} />
    <Typography sx={{ fontSize: '0.82rem', lineHeight: 1.5, color: 'text.primary' }}>
      <Box component="span" sx={{ fontWeight: 700 }}>{row.code}</Box>
      {' '}{row.title}
      <Box component="span" sx={{ color: 'text.secondary' }}>
        {' '}({row.note})
      </Box>
    </Typography>
  </Box>
);

const OwaspTop10Page = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { frameworks, loading: listLoading, error: listError, refetch: refetchList } = useFrameworks();
  const orderedFrameworks = useMemo(() => sortFrameworks(frameworks), [frameworks]);
  const selectedId = searchParams.get('framework') || DEFAULT_FRAMEWORK;
  const query = searchParams.get('q') || '';
  const { framework, loading: detailLoading, error: detailError, refetch: refetchDetail } = useFramework(selectedId);

  const filteredRisks = useMemo(() => {
    const risks = framework?.risks || [];
    const needle = query.trim().toLowerCase();
    if (!needle) return risks;
    return risks.filter((risk) =>
      `${risk.code} ${risk.title} ${risk.summary}`.toLowerCase().includes(needle)
    );
  }, [framework, query]);

  const setFrameworkId = (id) => {
    const next = new URLSearchParams(searchParams);
    next.set('framework', id);
    setSearchParams(next);
  };

  const setQuery = (value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set('q', value);
    else next.delete('q');
    setSearchParams(next, { replace: true });
  };

  const loading = listLoading || detailLoading;
  const error = listError || detailError;

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', py: 2 }}>
      <Container maxWidth="xl">
        <Box sx={{ maxWidth: 1560, mx: 'auto' }}>
          <HubHero
            eyebrow={tr('Frameworks')}
            title={tr('AI Security Frameworks')}
            description={tr('Educational taxonomies that AIGoat maps labs and challenges to. Switch frameworks to see how the same techniques appear under different lists.')}
            steps={FRAMEWORK_STEPS}
            flow={FRAMEWORK_FLOW}
            actions={(
              <>
                <Button
                  variant="contained"
                  size="small"
                  endIcon={<ArrowForwardIcon sx={{ fontSize: '0.9375rem !important' }} />}
                  onClick={() => navigate('/attacks')}
                  sx={{ ...heroButtonSx, fontWeight: 700 }}
                >
                  {tr('Launch Attack Labs')}
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  endIcon={<ExternalIcon sx={{ fontSize: '0.9375rem !important' }} />}
                  component="a"
                  href={framework?.url || 'https://genai.owasp.org/llm-top-10/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={heroButtonSx}
                >
                  {tr('Official list')}
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  endIcon={<ArrowForwardIcon sx={{ fontSize: '0.9375rem !important' }} />}
                  onClick={() => navigate('/threat-modeling')}
                  sx={heroButtonSx}
                >
                  {tr('Threat modeling')}
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  endIcon={<ExternalIcon sx={{ fontSize: '0.9375rem !important' }} />}
                  component="a"
                  href="https://genai.owasp.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={heroButtonSx}
                >
                  {/* i18n-ignore */}
                  OWASP Gen AI Project
                </Button>
              </>
            )}
          />

          {error && (
            <Alert
              severity="error"
              sx={{ mb: 2 }}
              action={<Button color="inherit" size="small" onClick={() => { refetchList(); refetchDetail(); }}>{tr('Retry')}</Button>}
            >
              {tr('Could not load this framework. Check that the API is running.')}
            </Alert>
          )}

          <Box
            sx={{
              display: 'grid',
              gap: 1.5,
              alignItems: 'start',
              gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 7fr) minmax(300px, 3fr)', lg: 'minmax(0, 7fr) minmax(340px, 3fr)' },
            }}
          >
            <Box sx={{ ...panel, p: 2, minWidth: 0 }}>
              <Typography component="h2" sx={{ ...sectionTitle, mb: 1 }}>{tr('Risks')}</Typography>

              {listLoading && !frameworks.length && (
                <Box sx={{ display: 'flex', gap: 1, mb: 1.5 }}>
                  {[0, 1, 2].map((i) => (
                    <Skeleton key={i} variant="rounded" width={110} height={52} />
                  ))}
                </Box>
              )}

              {orderedFrameworks.length > 0 && (
                <FrameworkTabs frameworks={orderedFrameworks} selectedId={selectedId} onSelect={setFrameworkId} />
              )}

              <TextField
                size="small"
                fullWidth
                placeholder={tr('Filter by code, title, or summary')}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                inputProps={{ 'aria-label': tr('Filter risks') }}
                sx={{ mb: 1.5 }}
              />

              {loading && !framework && (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {[0, 1, 2, 3].map((i) => (
                    <Skeleton key={i} variant="rounded" height={56} />
                  ))}
                </Box>
              )}

              {!loading && framework && filteredRisks.length === 0 && (
                <EmptyState
                  title={tr('No risks match')}
                  description={query ? tr('Try a different filter.') : tr('This framework has no risks yet.')}
                />
              )}

              <Box id="framework-risk-list" role="tabpanel" sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {filteredRisks.map((risk) => (
                  <Accordion
                    key={risk.id}
                    disableGutters
                    elevation={0}
                    sx={{
                      ...inset,
                      borderRadius: '8px !important',
                      '&:before': { display: 'none' },
                      overflow: 'hidden',
                    }}
                  >
                    <AccordionSummary
                      expandIcon={<ExpandMoreIcon sx={{ color: 'text.secondary', fontSize: '1.1rem' }} />}
                      sx={{
                        px: 1.5, py: 0, minHeight: 44,
                        '& .MuiAccordionSummary-content': { alignItems: 'center', gap: 1.25, my: 0.75, flexWrap: 'wrap' },
                      }}
                    >
                      <RiskChip code={risk.code} framework={framework.name} />
                      <Typography sx={{ color: 'text.primary', fontWeight: 600, fontSize: '0.95rem', flex: 1, minWidth: 160 }}>
                        {risk.title}
                      </Typography>
                      <Typography sx={{ ...meta, mr: 1 }}>
                        {tr('{count} labs', { count: (risk.lab_ids || []).length })}
                        {risk.writeup ? ` · ${tr('writeup')}` : ''}
                        {' · '}
                        {tr('{count} challenges', { count: (risk.challenge_ids || []).length })}
                      </Typography>
                    </AccordionSummary>
                    <AccordionDetails sx={{ px: 1.5, pb: 1.5, pt: 0 }}>
                      <Box sx={{ borderTop: (t) => `1px solid ${t.palette.divider}`, pt: 1.5 }}>
                        <Typography sx={{ color: (t) => t.palette.custom?.text?.body ?? 'text.primary', lineHeight: 1.65, mb: 1.5, fontSize: '0.9rem' }}>
                          {risk.summary}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', mb: 1.5 }}>
                          {(risk.attack_surfaces || []).map((surface) => (
                            <Chip
                              key={surface}
                              label={surface}
                              size="small"
                              component={RouterLink}
                              to={attacksSurfacePath(surface)}
                              clickable
                              sx={{ ...chipSx, textDecoration: 'none' }}
                            />
                          ))}
                        </Box>
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                          <Button
                            variant="outlined"
                            size="small"
                            endIcon={<ArrowForwardIcon sx={{ fontSize: '0.9375rem !important' }} />}
                            onClick={() => navigate(`/owasp-top-10/${framework.id}/${risk.code}`)}
                            sx={riskButtonSx}
                          >
                            {tr('View risk')}
                          </Button>
                          {(risk.lab_ids || []).length > 0 && (
                            <Button
                              variant="outlined"
                              size="small"
                              endIcon={<ArrowForwardIcon sx={{ fontSize: '0.9375rem !important' }} />}
                              onClick={() => navigate(attacksRiskPath(framework.id, risk.code))}
                              sx={riskButtonSx}
                            >
                              {tr('Try in Attack Lab')}
                            </Button>
                          )}
                        </Box>
                      </Box>
                    </AccordionDetails>
                  </Accordion>
                ))}
              </Box>
            </Box>

            <HubRail label={tr('Framework details')}>
              {framework && (
                <Box sx={panel}>
                  <Typography component="h2" sx={sectionTitle}>{framework.name}</Typography>
                  <Typography sx={{ ...meta, mt: 0.25, mb: 1 }}>
                    v{framework.version}
                    {framework.status ? ` · ${framework.status}` : ''}
                    {framework.publisher ? ` · ${framework.publisher}` : ''}
                    {` · ${tr('{count} risks', { count: framework.risks?.length || 0 })}`}
                  </Typography>
                  {(framework.status === 'beta' || framework.status === 'draft') && framework.maturity_note && (
                    <Alert severity="warning" role="note" sx={{ mb: 1 }}>
                      {framework.maturity_note}
                    </Alert>
                  )}
                  <Typography sx={{ color: (t) => t.palette.custom?.text?.body ?? 'text.primary', fontSize: '0.85rem', lineHeight: 1.6 }}>
                    {framework.attribution}
                  </Typography>
                  <Typography sx={{ ...meta, mt: 1 }}>
                    {tr('Source licence: {license}', { license: framework.source_license })}
                  </Typography>
                  {framework.id === 'owasp-mcp-2025' && (
                    <Button component={RouterLink} to="/mcp" size="small" sx={{ mt: 1, textTransform: 'none' }}>
                      {tr('Practice on the MCP page')}
                    </Button>
                  )}
                  {framework.id === 'owasp-agentic-2026' && (
                    <Button component={RouterLink} to="/agent" size="small" sx={{ mt: 1, textTransform: 'none' }}>
                      {tr('Practice on the Agent page')}
                    </Button>
                  )}
                </Box>
              )}

              {selectedId === 'owasp-llm-2026' && (
                <RailPanel title={tr('What changed from 2025 to 2026')}>
                  <Typography sx={{ ...meta, mt: 0.25, mb: 1 }}>
                    {tr('OWASP re-ranked the LLM Top 10 for 2026 as agents, tools, and retrieval moved from side channels to the default architecture. AIGoat maps labs to the 2026 list only. Titles below are OWASP labels; the notes are AIGoat teaching commentary, not the official explanations.')}
                  </Typography>
                  <Box component="ul" sx={{ m: 0, pl: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                    {LLM_2025_TO_2026.map((row) => <ChangeRow key={row.code} row={row} />)}
                  </Box>
                  <Typography sx={{ ...meta, mt: 1.25 }}>
                    {tr('Nothing was added or removed. Agent-specific risks moved to the Agentic Applications list.')}
                  </Typography>
                </RailPanel>
              )}
            </HubRail>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default OwaspTop10Page;
