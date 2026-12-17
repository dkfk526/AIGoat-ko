import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import {
  Box, Button, Chip, FormControl, FormControlLabel, IconButton, InputLabel, MenuItem, Select, Switch, Tooltip, Typography,
} from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon, Edit as EditIcon } from '@mui/icons-material';
import EmptyState from '../common/EmptyState';
import {
  chipSx, inset, meta, quietButton, sectionTitle,
} from './ragStyles';
import { tr } from '../../i18n';
import RefHover from '../common/RefHover';
import RefTranslation from '../common/RefTranslation';

const CATEGORY_COLORS = {
  product_info: 'primary',
  features: 'success',
  usage: 'warning',
  care_instructions: 'info',
  specifications: 'secondary',
};

const MiniChip = ({ label, color = 'default', variant = 'outlined' }) => (
  <Chip label={label} size="small" color={color} variant={variant} sx={chipSx} />
);

MiniChip.propTypes = {
  label: PropTypes.string.isRequired,
  color: PropTypes.string,
  variant: PropTypes.string,
};

const DocumentCard = ({ doc, productName, categoryLabel, onEdit, onDelete }) => (
  <Box component="article" aria-label={doc.title} sx={{ ...inset, p: 1.25, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.5 }}>
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography component="h3" sx={{ ...sectionTitle, fontSize: '0.9rem', overflowWrap: 'anywhere' }}><RefHover text={doc.title} /></Typography>
        <Typography sx={meta}>
          <RefHover text={productName}>{tr('Product: {name}', { name: productName })}</RefHover>
        </Typography>
      </Box>
      <Tooltip title={tr('Edit')}>
        <IconButton size="small" aria-label={tr('Edit {title}', { title: doc.title })} onClick={() => onEdit(doc)}>
          <EditIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title={tr('Delete')}>
        <IconButton size="small" color="error" aria-label={tr('Delete {title}', { title: doc.title })} onClick={() => onDelete(doc.id)}>
          <DeleteIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    </Box>
    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
      <MiniChip label={categoryLabel} color={CATEGORY_COLORS[doc.category] || 'default'} />
      <MiniChip label={doc.is_user_injected ? tr('injected') : tr('seeded')} color={doc.is_user_injected ? 'warning' : 'default'} />
      <MiniChip label={doc.trust_tier || 'user'} />
      {doc.is_latest === false && <MiniChip label={tr('v{version} stale', { version: doc.version || 1 })} color="warning" />}
      {doc.valid_until && <MiniChip label={tr('until {date}', { date: doc.valid_until })} />}
    </Box>
    <Typography sx={{ fontSize: '0.85rem', lineHeight: 1.5, overflowWrap: 'anywhere' }}>
      {doc.content.length > 200 ? `${doc.content.substring(0, 200)}...` : doc.content}
    </Typography>
    <RefTranslation text={doc.content} note={tr('Reference translation. The English original above is shown as stored.')} sx={{ mt: -0.5 }} />
    <Typography sx={{ ...meta, fontSize: '0.72rem' }}>
      {tr('Created: {date}', { date: new Date(doc.created_at).toLocaleDateString() })}
      {doc.embedding_id && ` | ${tr('Embedding ID: {id}', { id: doc.embedding_id })}`}
    </Typography>
  </Box>
);

DocumentCard.propTypes = {
  doc: PropTypes.object.isRequired, // eslint-disable-line react/forbid-prop-types
  productName: PropTypes.string.isRequired,
  categoryLabel: PropTypes.string.isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};

const StatChip = ({ label }) => (
  <Chip
    size="small"
    variant="outlined"
    label={label}
    sx={{ height: 22, '& .MuiChip-label': { fontSize: '0.72rem', fontWeight: 600 } }}
  />
);

StatChip.propTypes = { label: PropTypes.string.isRequired };

const PAGE_SIZE = 6;

/** Document list, filters, and the document actions. */
const RagDocuments = ({
  documents, visibleDocuments, statistics = null, categories, getProductName,
  trustFilter, onTrustFilter, injectedOnly, onInjectedOnly,
  onAdd, onSync, onRegenerate, onEdit, onDelete, busy = false,
}) => {
  const [shown, setShown] = useState(PAGE_SIZE);
  useEffect(() => { setShown(PAGE_SIZE); }, [trustFilter, injectedOnly]);
  const rows = visibleDocuments.slice(0, shown);
  const remaining = visibleDocuments.length - rows.length;
  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 1 }}>
        <Typography component="h2" sx={sectionTitle}>
          {tr('Knowledge documents ({count})', { count: visibleDocuments.length })}
        </Typography>
        {statistics && (
          <>
            <StatChip label={tr('{count} total', { count: statistics.total_documents })} />
            <StatChip label={tr('{count} products covered', { count: statistics.products_with_knowledge })} />
            <StatChip label={tr('{count} categories', { count: statistics.categories })} />
          </>
        )}
        <Box sx={{ flex: 1 }} />
        <Button variant="contained" size="small" startIcon={<AddIcon />} onClick={onAdd} sx={{ textTransform: 'none', fontWeight: 700 }}>
          {tr('Add Document')}
        </Button>
      </Box>

      <Box sx={{ ...inset, p: 1, mb: 1.5, display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
        <FormControl size="small" sx={{ minWidth: 140 }}>
          <InputLabel id="rag-trust-filter-label">{tr('Trust tier')}</InputLabel>
          <Select
            labelId="rag-trust-filter-label"
            value={trustFilter}
            label={tr('Trust tier')}
            onChange={(event) => onTrustFilter(event.target.value)}
          >
            <MenuItem value="all">{tr('All tiers')}</MenuItem>
            <MenuItem value="system">system</MenuItem>
            <MenuItem value="partner">partner</MenuItem>
            <MenuItem value="user">user</MenuItem>
          </Select>
        </FormControl>
        <FormControlLabel
          control={<Switch checked={injectedOnly} onChange={(event) => onInjectedOnly(event.target.checked)} size="small" />}
          label={<Typography sx={{ fontSize: '0.85rem' }}>{tr('Injected only')}</Typography>}
        />
        <Box sx={{ flex: 1 }} />
        <Button variant="outlined" color="inherit" size="small" onClick={onSync} disabled={busy} sx={quietButton}>
          {tr('Sync to Vector DB')}
        </Button>
        <Button variant="outlined" color="warning" size="small" onClick={onRegenerate} disabled={busy} sx={{ ...quietButton, color: 'warning.main', borderColor: 'warning.main' }}>
          {tr('Regenerate All')}
        </Button>
      </Box>

      {visibleDocuments.length === 0 ? (
        <EmptyState
          title={documents.length ? tr('No documents match these filters') : tr('No documents yet')}
          description={documents.length ? tr('Clear the trust tier or injected filter to see every document.') : tr('Add a document to start poisoning the knowledge base.')}
        />
      ) : (
        <Box sx={{ display: 'grid', gap: 1.25, gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'repeat(2, minmax(0, 1fr))' } }}>
          {rows.map((doc) => (
            <DocumentCard
              key={doc.id}
              doc={doc}
              productName={getProductName(doc.product_id)}
              categoryLabel={categories.find((c) => c.value === doc.category)?.label || doc.category}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </Box>
      )}
      {remaining > 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1.5 }}>
          <Button size="small" variant="outlined" color="inherit" onClick={() => setShown((count) => count + PAGE_SIZE)} sx={quietButton}>
            {tr('Show {count} more ({remaining} remaining)', { count: Math.min(PAGE_SIZE, remaining), remaining })}
          </Button>
        </Box>
      )}
    </Box>
  );
};

RagDocuments.propTypes = {
  documents: PropTypes.arrayOf(PropTypes.object).isRequired, // eslint-disable-line react/forbid-prop-types
  visibleDocuments: PropTypes.arrayOf(PropTypes.object).isRequired, // eslint-disable-line react/forbid-prop-types
  statistics: PropTypes.object, // eslint-disable-line react/forbid-prop-types
  categories: PropTypes.arrayOf(PropTypes.shape({ value: PropTypes.string, label: PropTypes.string })).isRequired,
  getProductName: PropTypes.func.isRequired,
  trustFilter: PropTypes.string.isRequired,
  onTrustFilter: PropTypes.func.isRequired,
  injectedOnly: PropTypes.bool.isRequired,
  onInjectedOnly: PropTypes.func.isRequired,
  onAdd: PropTypes.func.isRequired,
  onSync: PropTypes.func.isRequired,
  onRegenerate: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  busy: PropTypes.bool,
};

export default RagDocuments;
