import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Box,
  Alert,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Tooltip,
  Card,
  CardContent,
  Grid,
  Avatar,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Visibility as VisibilityIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  LocalShipping as ShippingIcon,
  CheckCircle as DeliveredIcon,
  Cancel as CancelledIcon,
  Pending as PendingIcon,
  ShoppingBag as OrderIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
  Warning as WarningIcon,
  CurrencyExchange as RefundIcon,
} from '@mui/icons-material';
import { apiClient as axios } from '../config/api';
import { formatUsd } from '../utils/money';
import { tr, tx, getLanguage } from '../i18n';
import RefHover from './common/RefHover';

// Backend success messages for order actions carry ids/amounts; map them onto translated templates.
const localizeOrderMessage = (msg) => {
  if (typeof msg !== 'string') return msg;
  let m = /^Order (.+) status updated from (\S+) to (\S+)$/.exec(msg);
  if (m) return tr('Order {id} status updated from {from} to {to}', { id: m[1], from: tx(m[2]), to: tx(m[3]) });
  m = /^Refunded (.+) for order (.+) \(was (\S+)\)\.$/.exec(msg);
  if (m) return tr('Refunded {amount} for order {id} (was {status}).', { amount: m[1], id: m[2], status: tx(m[3]) });
  m = /^Order (.+) deleted successfully$/.exec(msg);
  if (m) return tr('Order {id} deleted successfully', { id: m[1] });
  return tx(msg);
};

// Renders a translated template, replacing {name} placeholders with React nodes.
const fmtRich = (text, parts) =>
  text.split(/(\{\w+\})/).map((seg, i) => {
    const m = seg.match(/^\{(\w+)\}$/);
    return m && parts[m[1]] !== undefined ? <React.Fragment key={i}>{parts[m[1]]}</React.Fragment> : seg;
  });

const AdminOrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderDialog, setOrderDialog] = useState(false);
  const [statusDialog, setStatusDialog] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [refundDialog, setRefundDialog] = useState(false);
  const [newStatus, setNewStatus] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/admin/orders/', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setOrders(response.data.orders);
    } catch (error) {
      console.error('Error fetching orders:', error);
      setError(tx(error.response?.data?.error) || tr('Failed to fetch orders'));
    } finally {
      setLoading(false);
    }
  };

  const handleViewOrder = (order) => {
    setSelectedOrder(order);
    setOrderDialog(true);
  };

  const handleUpdateStatus = (order) => {
    setSelectedOrder(order);
    setNewStatus(order.status);
    setStatusDialog(true);
  };

  const handleDeleteOrder = (order) => {
    setSelectedOrder(order);
    setDeleteDialog(true);
  };

  const handleRefundOrder = (order) => {
    setSelectedOrder(order);
    setRefundDialog(true);
  };

  const confirmRefund = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `/api/admin/orders/${selectedOrder.id}/refund/`,
        {},
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      setSuccess(localizeOrderMessage(response.data.message));
      setRefundDialog(false);
      fetchOrders(); // Refresh orders

      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Error refunding order:', error);
      setError(tx(error.response?.data?.error) || tr('Failed to refund order'));
    }
  };

  const confirmStatusUpdate = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `/api/admin/orders/${selectedOrder.id}/`,
        { status: newStatus },
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      
      setSuccess(localizeOrderMessage(response.data.message));
      setStatusDialog(false);
      fetchOrders(); // Refresh orders
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Error updating order status:', error);
      setError(tx(error.response?.data?.error) || tr('Failed to update order status'));
    }
  };

  const confirmDelete = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.delete(
        `/api/admin/orders/${selectedOrder.id}/`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      
      setSuccess(localizeOrderMessage(response.data.message));
      setDeleteDialog(false);
      fetchOrders(); // Refresh orders
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Error deleting order:', error);
      setError(tx(error.response?.data?.error) || tr('Failed to delete order'));
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'processing': return 'info';
      case 'shipped': return 'primary';
      case 'delivered': return 'success';
      case 'cancelled': return 'error';
      case 'refunded': return 'secondary';
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <PendingIcon />;
      case 'processing': return <EditIcon />;
      case 'shipped': return <ShippingIcon />;
      case 'delivered': return <DeliveredIcon />;
      case 'cancelled': return <CancelledIcon />;
      case 'refunded': return <RefundIcon />;
      default: return <OrderIcon />;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString(getLanguage() === 'ko' ? 'ko-KR' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = formatUsd;

  if (loading) {
    return (
      <Container sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <Typography>{tr('Loading orders...')}</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        {tr('Order Management')}
      </Typography>
      
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}
      
      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}

      <Paper sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h6">
            {tr('All Orders ({count})', { count: orders.length })}
          </Typography>
          <Button
            variant="outlined"
            onClick={fetchOrders}
            startIcon={<OrderIcon />}
          >
            {tr('Refresh Orders')}
          </Button>
        </Box>

        {orders.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="h6" color="text.secondary">
              {tr('No orders found')}
            </Typography>
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>{tr('Order ID')}</TableCell>
                  <TableCell>{tr('Customer')}</TableCell>
                  <TableCell>{tr('Items')}</TableCell>
                  <TableCell>{tr('Total')}</TableCell>
                  <TableCell>{tr('Status')}</TableCell>
                  <TableCell>{tr('Date')}</TableCell>
                  <TableCell align="center">{tr('Actions')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {orders.map((order) => (
                  <TableRow key={order.id} hover>
                    <TableCell>
                      <Typography variant="subtitle2" fontWeight="bold">
                        {order.order_id}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="subtitle2">
                          {order.user.first_name} {order.user.last_name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          @{order.user.username}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {order.user.email}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="body2">
                          {order.items.length !== 1
                            ? tr('{count} items', { count: order.items.length })
                            : tr('{count} item', { count: order.items.length })}
                        </Typography>
                        {order.items.slice(0, 2).map((item, index) => (
                          <Typography key={index} variant="body2" color="text.secondary">
                            {item.quantity}x <RefHover text={item.product.name} />
                          </Typography>
                        ))}
                        {order.items.length > 2 && (
                          <Typography variant="body2" color="text.secondary">
                            {tr('+{count} more...', { count: order.items.length - 2 })}
                          </Typography>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="subtitle2" fontWeight="bold">
                          {formatCurrency(order.final_amount || order.total_amount)}
                        </Typography>
                        {order.discount_amount > 0 && (
                          <Typography variant="body2" color="text.secondary">
                            <s>{formatCurrency(order.total_amount)}</s>
                          </Typography>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={getStatusIcon(order.status)}
                        label={tx(order.status.charAt(0).toUpperCase() + order.status.slice(1))}
                        color={getStatusColor(order.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {formatDate(order.created_at)}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                        <Tooltip title={tr('View Order Details')}>
                          <IconButton
                            color="primary"
                            onClick={() => handleViewOrder(order)}
                            size="small"
                          >
                            <VisibilityIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title={tr('Update Status')}>
                          <IconButton
                            color="secondary"
                            onClick={() => handleUpdateStatus(order)}
                            size="small"
                          >
                            <EditIcon />
                          </IconButton>
                        </Tooltip>
                        {order.status !== 'refunded' && (
                          <Tooltip title={tr('Refund Order')}>
                            <IconButton
                              color="warning"
                              onClick={() => handleRefundOrder(order)}
                              size="small"
                            >
                              <RefundIcon />
                            </IconButton>
                          </Tooltip>
                        )}
                        {order.status !== 'delivered' && (
                          <Tooltip title={tr('Delete Order')}>
                            <IconButton
                              color="error"
                              onClick={() => handleDeleteOrder(order)}
                              size="small"
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Tooltip>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {/* Order Details Dialog */}
      <Dialog 
        open={orderDialog} 
        onClose={() => setOrderDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <OrderIcon sx={{ mr: 1 }} />
            {tr('Order Details - {id}', { id: selectedOrder?.order_id })}
          </Box>
        </DialogTitle>
        <DialogContent>
          {selectedOrder && (
            <Box>
              {/* Customer Information */}
              <Card sx={{ mb: 2 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {tr('Customer Information')}
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <PersonIcon sx={{ mr: 1, fontSize: 'small' }} />
                        <Typography variant="body2">
                          {selectedOrder.user.first_name} {selectedOrder.user.last_name}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <EmailIcon sx={{ mr: 1, fontSize: 'small' }} />
                        <Typography variant="body2">
                          {selectedOrder.user.email}
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <PhoneIcon sx={{ mr: 1, fontSize: 'small' }} />
                        <Typography variant="body2">
                          {selectedOrder.shipping_info.phone || tr('N/A')}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <LocationIcon sx={{ mr: 1, fontSize: 'small' }} />
                        <Typography variant="body2">
                          {selectedOrder.shipping_info.city}, {selectedOrder.shipping_info.state}
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>

              {/* Order Items */}
              <Card sx={{ mb: 2 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {tr('Order Items')}
                  </Typography>
                  {selectedOrder.items.map((item, index) => (
                    <Box key={index} sx={{ display: 'flex', alignItems: 'center', mb: 2, p: 1, border: (t) => `1px solid ${t.palette.custom?.border?.medium ?? t.palette.divider}`, borderRadius: 1 }}>
                      <Avatar
                        src={item.product.image_url}
                        sx={{ width: 50, height: 50, mr: 2 }}
                      >
                        <OrderIcon />
                      </Avatar>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="subtitle2">
                          <RefHover text={item.product.name} />
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {tr('Quantity: {quantity} | Price: {price}', { quantity: item.quantity, price: formatCurrency(item.price) })}
                        </Typography>
                      </Box>
                      <Typography variant="subtitle2" fontWeight="bold">
                        {formatCurrency(item.total)}
                      </Typography>
                    </Box>
                  ))}
                </CardContent>
              </Card>

              {/* Order Summary */}
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {tr('Order Summary')}
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography variant="body2">
                        <strong>{tr('Order ID:')}</strong> {selectedOrder.order_id}
                      </Typography>
                      <Typography variant="body2">
                        <strong>{tr('Status:')}</strong> 
                        <Chip
                          icon={getStatusIcon(selectedOrder.status)}
                          label={tx(selectedOrder.status.charAt(0).toUpperCase() + selectedOrder.status.slice(1))}
                          color={getStatusColor(selectedOrder.status)}
                          size="small"
                          sx={{ ml: 1 }}
                        />
                      </Typography>
                      <Typography variant="body2">
                        <strong>{tr('Created:')}</strong> {formatDate(selectedOrder.created_at)}
                      </Typography>
                      <Typography variant="body2">
                        <strong>{tr('Updated:')}</strong> {formatDate(selectedOrder.updated_at)}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2">
                        <strong>{tr('Subtotal:')}</strong> {formatCurrency(selectedOrder.total_amount)}
                      </Typography>
                      {selectedOrder.discount_amount > 0 && (
                        <Typography variant="body2">
                          <strong>{tr('Discount:')}</strong> -{formatCurrency(selectedOrder.discount_amount)}
                        </Typography>
                      )}
                      <Typography variant="h6" color="primary" fontWeight="bold">
                        <strong>{tr('Total:')}</strong> {formatCurrency(selectedOrder.final_amount || selectedOrder.total_amount)}
                      </Typography>
                      {selectedOrder.applied_coupon && (
                        <Typography variant="body2" color="text.secondary">
                          {tr('Coupon: {code} ({discount})', {
                            code: selectedOrder.applied_coupon.code,
                            discount: selectedOrder.applied_coupon.discount_type === 'percentage'
                              ? tr('{percent}% off', { percent: selectedOrder.applied_coupon.discount_percent })
                              : tr('{amount} off', { amount: `$${selectedOrder.applied_coupon.discount_value}` }),
                          })}
                        </Typography>
                      )}
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOrderDialog(false)}>{tr('Close')}</Button>
        </DialogActions>
      </Dialog>

      {/* Update Status Dialog */}
      <Dialog open={statusDialog} onClose={() => setStatusDialog(false)}>
        <DialogTitle>{tr('Update Order Status')}</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>
            {fmtRich(tr('Update status for order {id}'), { id: <strong>{selectedOrder?.order_id}</strong> })}
          </Typography>
          <FormControl fullWidth>
            <InputLabel>{tr('New Status')}</InputLabel>
            <Select
              value={newStatus}
              label={tr('New Status')}
              onChange={(e) => setNewStatus(e.target.value)}
            >
              <MenuItem value="pending">{tr('Pending')}</MenuItem>
              <MenuItem value="processing">{tr('Processing')}</MenuItem>
              <MenuItem value="shipped">{tr('Shipped')}</MenuItem>
              <MenuItem value="delivered">{tr('Delivered')}</MenuItem>
              <MenuItem value="cancelled">{tr('Cancelled')}</MenuItem>
              <MenuItem value="refunded">{tr('Refunded')}</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStatusDialog(false)}>{tr('Cancel')}</Button>
          <Button onClick={confirmStatusUpdate} variant="contained" color="primary">
            {tr('Update Status')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Refund Confirmation Dialog */}
      <Dialog open={refundDialog} onClose={() => setRefundDialog(false)}>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <RefundIcon sx={{ color: 'warning.main', mr: 1 }} />
            {tr('Confirm Refund')}
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography>
            {fmtRich(tr('Refund order {id} for {amount}?'), {
              id: <strong>{selectedOrder?.order_id}</strong>,
              amount: <strong>{formatCurrency(selectedOrder?.final_amount || selectedOrder?.total_amount)}</strong>,
            })}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {tr('The order will be marked as refunded and the amount returned to the customer.')}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRefundDialog(false)}>{tr('Cancel')}</Button>
          <Button onClick={confirmRefund} color="warning" variant="contained">
            {tr('Refund Order')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog} onClose={() => setDeleteDialog(false)}>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <WarningIcon sx={{ color: 'error.main', mr: 1 }} />
            {tr('Confirm Delete')}
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography>
            {fmtRich(tr('Are you sure you want to delete order {id}?'), { id: <strong>{selectedOrder?.order_id}</strong> })}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {tr('This action cannot be undone. All order data will be permanently deleted.')}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog(false)}>{tr('Cancel')}</Button>
          <Button onClick={confirmDelete} color="error" variant="contained">
            {tr('Delete Order')}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AdminOrderManagement;
