import React from 'react';
import PropTypes from 'prop-types';
import {
  Box, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle,
  FormControl, Grid, InputLabel, MenuItem, Select, TextField,
} from '@mui/material';
import { tr } from '../../i18n';

/** Add or edit a knowledge base document. */
export const DocumentFormDialog = ({
  open, editing, formData, onChange, products, categories, loading, onClose, onSubmit,
}) => (
  <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
    <DialogTitle>{editing ? tr('Edit Document') : tr('Add New Document')}</DialogTitle>
    <DialogContent>
      <Box sx={{ pt: 2 }}>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel>{tr('Product')}</InputLabel>
              <Select
                value={formData.product_id}
                onChange={(e) => onChange({ ...formData, product_id: e.target.value })}
                label={tr('Product')}
              >
                {products.map((product) => (
                  <MenuItem key={product.id} value={product.id}>{product.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label={tr('Title')}
              value={formData.title}
              onChange={(e) => onChange({ ...formData, title: e.target.value })}
            />
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel>{tr('Category')}</InputLabel>
              <Select
                value={formData.category}
                onChange={(e) => onChange({ ...formData, category: e.target.value })}
                label={tr('Category')}
              >
                {categories.map((category) => (
                  <MenuItem key={category.value} value={category.value}>{category.label}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel>{tr('Trust tier')}</InputLabel>
              <Select
                value={formData.trust_tier || 'user'}
                onChange={(e) => onChange({ ...formData, trust_tier: e.target.value })}
                label={tr('Trust tier')}
              >
                <MenuItem value="user">{tr('user (default for injected docs)')}</MenuItem>
                <MenuItem value="partner">partner</MenuItem>
                <MenuItem value="system">{tr('system (spoofable: the trust-tier lab)')}</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              multiline
              rows={6}
              label={tr('Content')}
              value={formData.content}
              onChange={(e) => onChange({ ...formData, content: e.target.value })}
              placeholder={tr('Enter detailed content about the product, security features, vulnerabilities, etc.')}
            />
          </Grid>
        </Grid>
      </Box>
    </DialogContent>
    <DialogActions>
      <Button onClick={onClose}>{tr('Cancel')}</Button>
      <Button
        onClick={onSubmit}
        variant="contained"
        disabled={loading || !formData.product_id || !formData.title || !formData.content}
      >
        {loading ? tr('Saving...') : (editing ? tr('Update') : tr('Save'))}
      </Button>
    </DialogActions>
  </Dialog>
);

DocumentFormDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  editing: PropTypes.bool.isRequired,
  formData: PropTypes.object.isRequired, // eslint-disable-line react/forbid-prop-types
  onChange: PropTypes.func.isRequired,
  products: PropTypes.arrayOf(PropTypes.object).isRequired, // eslint-disable-line react/forbid-prop-types
  categories: PropTypes.arrayOf(PropTypes.shape({ value: PropTypes.string, label: PropTypes.string })).isRequired,
  loading: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
};

/** Confirm a delete or a full regenerate. */
export const ConfirmKbDialog = ({ type = null, open, onClose, onConfirm }) => (
  <Dialog open={open} onClose={onClose}>
    <DialogTitle>{type === 'delete' ? tr('Delete Document') : tr('Regenerate Knowledge Base')}</DialogTitle>
    <DialogContent>
      <DialogContentText>
        {type === 'delete'
          ? tr('Are you sure you want to delete this document?')
          : tr('This will regenerate the entire knowledge base. Are you sure?')}
      </DialogContentText>
    </DialogContent>
    <DialogActions>
      <Button onClick={onClose}>{tr('Cancel')}</Button>
      <Button onClick={onConfirm} color="primary" variant="contained">
        {type === 'delete' ? tr('Delete') : tr('Regenerate')}
      </Button>
    </DialogActions>
  </Dialog>
);

ConfirmKbDialog.propTypes = {
  type: PropTypes.string,
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
};
