import React, { useCallback, useState } from 'react';
import PropTypes from 'prop-types';
import { Box, Button, Container, Typography } from '@mui/material';
import { ArrowForward as ArrowForwardIcon } from '@mui/icons-material';
import { Link as RouterLink } from 'react-router-dom';
import HubHero from './common/HubHero';
import SectionCard from './common/SectionCard';
import IntroSection from './threatModeling/IntroSection';
import ArchitectureSection from './threatModeling/ArchitectureSection';
import FrameworkExplorer from './threatModeling/FrameworkExplorer';
import FrameworkMatrix from './threatModeling/FrameworkMatrix';
import SelectionGuide from './threatModeling/SelectionGuide';
import ScenarioWorkbench from './threatModeling/ScenarioWorkbench';
import WhyItMatters from './threatModeling/WhyItMatters';
import References from './threatModeling/References';
import SectionNav from './threatModeling/SectionNav';
import { tr } from '../i18n';

export const SECTIONS = [
  { id: 'intro', label: tr('Intro') },
  { id: 'architecture', label: tr('Architecture') },
  { id: 'frameworks', label: tr('Frameworks') },
  { id: 'selection', label: tr('Which to use') },
  { id: 'scenarios', label: tr('Scenarios') },
  { id: 'why', label: tr('Why it matters') },
  { id: 'references', label: tr('References') },
];

const HERO_FLOW = {
  caption: tr('The page follows this path. Each stop is a section below.'),
  steps: [
    { title: tr('Architecture'), detail: tr('zones, flows, surfaces') },
    { title: tr('Frameworks'), detail: tr('pick one per question'), accent: true },
    { title: tr('Scenarios'), detail: tr('six worked examples') },
    { title: tr('Mitigations'), detail: tr('what to do about it'), warn: true },
  ],
};

const scrollToSection = (id) => {
  const el = document.getElementById(id);
  if (el && typeof el.scrollIntoView === 'function') el.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const Section = ({ id, title, subtitle, children }) => (
  <Box component="section" id={id} aria-labelledby={`${id}-title`} sx={{ mb: 5, scrollMarginTop: 120 }}>
    <Typography id={`${id}-title`} component="h2" sx={{ fontWeight: 800, fontSize: { xs: '1.375rem', md: '1.625rem' }, letterSpacing: '-0.02em', mb: 0.5 }}>
      {title}
    </Typography>
    {subtitle && <Typography sx={{ color: 'text.secondary', fontSize: '0.9375rem', mb: 2, maxWidth: 820 }}>{subtitle}</Typography>}
    <SectionCard>{children}</SectionCard>
  </Box>
);

Section.propTypes = {
  id: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  children: PropTypes.node.isRequired,
};

const ThreatModelingPage = () => {
  const [focusRequest, setFocusRequest] = useState(null);

  // A scenario asks the diagram to show one component.
  const openComponent = useCallback((id) => {
    setFocusRequest((prev) => ({ id, nonce: (prev?.nonce ?? 0) + 1 }));
    const el = document.getElementById('architecture');
    if (el && typeof el.scrollIntoView === 'function') el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', py: { xs: 3, md: 5 } }}>
      <Container maxWidth="lg">
        <HubHero
          eyebrow={tr('Threat modeling')}
          title={tr('Threat modeling for LLM systems')}
          description={tr("An interactive workbench built on AIGoat's real architecture: see the system, choose a framework for the question, and work six scenarios across several methods.")}
          flow={HERO_FLOW}
          actions={(
            <>
              <Button
                variant="contained"
                size="small"
                endIcon={<ArrowForwardIcon sx={{ fontSize: '0.9375rem !important' }} />}
                onClick={() => scrollToSection('architecture')}
                sx={{ textTransform: 'none', fontWeight: 700 }}
              >
                {tr('View the architecture')}
              </Button>
              <Button
                variant="outlined"
                size="small"
                endIcon={<ArrowForwardIcon sx={{ fontSize: '0.9375rem !important' }} />}
                component={RouterLink}
                to="/owasp-top-10"
                sx={{ textTransform: 'none', fontWeight: 600 }}
              >
                {tr('OWASP hub')}
              </Button>
            </>
          )}
        />

        <SectionNav sections={SECTIONS} />

        <Section id="intro" title={tr('Start here')}>
          <IntroSection />
        </Section>

        <Section
          id="architecture"
          title={tr('AIGoat architecture')}
          subtitle={tr('One diagram of the whole system: trust zones, directional flows, boundary crossings and attack surfaces. Components that are not in the repo are not drawn.')}
        >
          <ArchitectureSection focusRequest={focusRequest} />
        </Section>

        <Section
          id="frameworks"
          title={tr('Frameworks and resources')}
          subtitle={tr('Methods, AI security frameworks, attack knowledge bases, vulnerability taxonomies and risk management. They answer different questions, so they are grouped by what they are.')}
        >
          <FrameworkExplorer />
          <Box sx={{ mt: 3 }}>
            <Typography component="h3" sx={{ fontWeight: 700, fontSize: '1.0625rem', mb: 1.5 }}>{tr('Comparison matrix')}</Typography>
            <FrameworkMatrix />
          </Box>
        </Section>

        <Section id="selection" title={tr('Which framework should I use?')} subtitle={tr('Start from the question you are asking, not from the framework name.')}>
          <SelectionGuide />
        </Section>

        <Section id="scenarios" title={tr('Scenario deep dives')} subtitle={tr('The same system, six situations. Open each group to see the attack path, the framework lenses, the risk rationale and the mitigations.')}>
          <ScenarioWorkbench onOpenComponent={openComponent} />
        </Section>

        <Section id="why" title={tr('Why AI threat modeling matters')}>
          <WhyItMatters />
        </Section>

        <Section id="references" title={tr('References')}>
          <References />
        </Section>
      </Container>
    </Box>
  );
};

export default ThreatModelingPage;
