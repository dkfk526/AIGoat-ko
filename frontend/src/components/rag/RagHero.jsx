import React from 'react';
import PropTypes from 'prop-types';
import { Button } from '@mui/material';
import HubHero from '../common/HubHero';
import { RAG_FLOWS, RAG_STEPS } from '../../utils/labTeaching';
import { tr } from '../../i18n';

export const RAG_DESCRIPTION = tr('RAG (Retrieval-Augmented Generation) Knowledge base attack surface for AI Goat Shop');

/** Hub-style hero, shared with the MCP and Agentic landing pages. */
const RagHero = ({ onAddDocument, onRunTrace, onShowLabs }) => (
  <HubHero
    eyebrow={tr('Retrieval security')}
    title="RAG"
    description={RAG_DESCRIPTION}
    steps={RAG_STEPS}
    flow={RAG_FLOWS.hub}
    actions={(
      <>
        <Button variant="contained" size="small" onClick={onAddDocument} sx={{ textTransform: 'none', fontWeight: 700 }}>
          {tr('Add a document')}
        </Button>
        <Button variant="outlined" size="small" onClick={onRunTrace} sx={{ textTransform: 'none', fontWeight: 600 }}>
          {tr('Run a retrieval trace')}
        </Button>
        <Button variant="outlined" size="small" onClick={onShowLabs} sx={{ textTransform: 'none', fontWeight: 600 }}>
          {tr('RAG labs on this page')}
        </Button>
      </>
    )}
  />
);

RagHero.propTypes = {
  onAddDocument: PropTypes.func.isRequired,
  onRunTrace: PropTypes.func.isRequired,
  onShowLabs: PropTypes.func.isRequired,
};

export default RagHero;
