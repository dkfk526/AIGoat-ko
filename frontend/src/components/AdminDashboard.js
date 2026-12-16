import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Box,
  Button,
  Alert,
  Chip,
  LinearProgress,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
} from '@mui/material';
import OllamaStatus from './OllamaStatus';
import { formatUsd } from '../utils/money';
import {
  People as PeopleIcon,
  ShoppingBag as OrderIcon,
  Inventory as InventoryIcon,
  LocalOffer as CouponIcon,
  TrendingUp as TrendingUpIcon,
  AttachMoney as MoneyIcon,
  Assignment as OrderManagementIcon,
  AdminPanelSettings as AdminIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  Refresh as RefreshIcon,
  SmartToy as AIIcon,
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import { apiClient as axios } from '../config/api';
import { useTheme } from '@mui/material/styles';
import { alpha } from '@mui/material/styles';
import { tr, tx, getLanguage } from '../i18n';

const AdminDashboard = () => {
  const theme = useTheme();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalCoupons: 0,
    totalRevenue: '0.00',
    recentOrders: [],
    orderStatusCounts: {},
    inventoryStats: {},
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Chart colors
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const token = localStorage.getItem('token');
      
      const response = await axios.get('/api/admin/dashboard/', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = response.data;
      setStats({
        totalUsers: data.total_users,
        totalOrders: data.total_orders,
        totalProducts: data.total_products,
        totalCoupons: data.total_coupons,
        totalRevenue: data.total_revenue,
        recentOrders: data.recent_orders || [],
        orderStatusCounts: data.order_status_counts || {},
        inventoryStats: data.inventory_stats || {},
      });
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      setError(tr('Failed to load dashboard statistics'));
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'processing': return 'info';
      case 'shipped': return 'primary';
      case 'delivered': return 'success';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <WarningIcon />;
      case 'processing': return <InfoIcon />;
      case 'shipped': return <TrendingUpIcon />;
      case 'delivered': return <CheckCircleIcon />;
      case 'cancelled': return <ErrorIcon />;
      default: return <InfoIcon />;
    }
  };

  const formatCurrency = formatUsd;

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString(getLanguage() === 'ko' ? 'ko-KR' : 'en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Prepare data for charts
  const orderStatusData = Object.entries(stats.orderStatusCounts).map(([status, count]) => ({
    name: tx(status.charAt(0).toUpperCase() + status.slice(1)),
    value: count,
    status: status
  }));

  const revenueTrendData = [
    { name: tr('Jan'), revenue: 1200 },
    { name: tr('Feb'), revenue: 1800 },
    { name: tr('Mar'), revenue: 1600 },
    { name: tr('Apr'), revenue: 2200 },
    { name: tr('May'), revenue: 1900 },
    { name: tr('Jun'), revenue: 2400 },
    { name: tr('Jul'), revenue: 2100 },
    { name: tr('Aug'), revenue: parseFloat(stats.totalRevenue) || 0 },
  ];

  const orderTrendData = [
    { name: tr('Jan'), orders: 15 },
    { name: tr('Feb'), orders: 22 },
    { name: tr('Mar'), orders: 18 },
    { name: tr('Apr'), orders: 28 },
    { name: tr('May'), orders: 25 },
    { name: tr('Jun'), orders: 32 },
    { name: tr('Jul'), orders: 29 },
    { name: tr('Aug'), orders: stats.totalOrders || 0 },
  ];

  const inventoryData = [
    { name: tr('In Stock'), value: stats.totalProducts - (stats.inventoryStats?.out_of_stock || 0) - (stats.inventoryStats?.low_stock || 0) },
    { name: tr('Low Stock'), value: stats.inventoryStats?.low_stock || 0 },
    { name: tr('Out of Stock'), value: stats.inventoryStats?.out_of_stock || 0 },
  ];

  if (loading) {
    return (
      <Container sx={{ mt: 4 }}>
        <LinearProgress />
        <Typography sx={{ mt: 2 }}>{tr('Loading dashboard...')}</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <AdminIcon sx={{ fontSize: 40, mr: 2, color: 'primary.main' }} />
          <Typography variant="h4" component="h1" fontWeight="bold">
            {tr('Admin Dashboard')}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="contained"
            startIcon={<AIIcon />}
            onClick={() => navigate('/admin/assistant')}
          >
            {tr('Admin Assistant')}
          </Button>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={fetchDashboardStats}
            disabled={loading}
          >
            {tr('Refresh Data')}
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Ollama AI Service Status -- Top of dashboard */}
      <Box sx={{ mb: 3 }}>
        <OllamaStatus />
      </Box>

      {/* Key Metrics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ 
            height: '100%', 
            background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.85)} 0%, ${alpha(theme.palette.custom?.brand?.accent || theme.palette.secondary.main, 0.85)} 100%)`,
            color: theme.palette.primary.contrastText || 'white'
          }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <MoneyIcon sx={{ fontSize: 40, mr: 2 }} />
                <Box>
                  <Typography variant="h4" component="div" fontWeight="bold">
                    {formatCurrency(stats.totalRevenue)}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    {tr('Total Revenue')}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ 
            height: '100%', 
            background: `linear-gradient(135deg, ${alpha(theme.palette.custom?.brand?.accent || theme.palette.secondary.main, 0.85)} 0%, ${alpha(theme.palette.error.main, 0.85)} 100%)`,
            color: theme.palette.primary.contrastText || 'white'
          }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <OrderIcon sx={{ fontSize: 40, mr: 2 }} />
                <Box>
                  <Typography variant="h4" component="div" fontWeight="bold">
                    {stats.totalOrders}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    {tr('Total Orders')}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ 
            height: '100%', 
            background: `linear-gradient(135deg, ${alpha(theme.palette.info.main, 0.85)} 0%, ${alpha(theme.palette.custom?.brand?.accent || theme.palette.info.light, 0.85)} 100%)`,
            color: theme.palette.primary.contrastText || 'white'
          }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <PeopleIcon sx={{ fontSize: 40, mr: 2 }} />
                <Box>
                  <Typography variant="h4" component="div" fontWeight="bold">
                    {stats.totalUsers}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    {tr('Total Users')}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ 
            height: '100%', 
            background: `linear-gradient(135deg, ${alpha(theme.palette.success.main, 0.85)} 0%, ${alpha(theme.palette.custom?.brand?.accent || theme.palette.success.light, 0.85)} 100%)`,
            color: theme.palette.primary.contrastText || 'white'
          }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <InventoryIcon sx={{ fontSize: 40, mr: 2 }} />
                <Box>
                  <Typography variant="h4" component="div" fontWeight="bold">
                    {stats.totalProducts}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    {tr('Total Products')}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts Section */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Revenue Trend Chart */}
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
                {tr('Revenue Trend')}
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={revenueTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <RechartsTooltip formatter={(value) => [`$${value}`, tr('Revenue')]} />
                  <Area 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#8884d8" 
                    fill="#8884d8" 
                    fillOpacity={0.3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Order Status Distribution */}
        <Grid item xs={12} lg={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
                {tr('Order Status Distribution')}
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={orderStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {orderStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Second Row Charts */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Order Trend Chart */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
                {tr('Order Trend')}
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={orderTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <RechartsTooltip />
                  <Line 
                    type="monotone" 
                    dataKey="orders" 
                    stroke="#82ca9d" 
                    strokeWidth={3}
                    dot={{ fill: '#82ca9d', strokeWidth: 2, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Inventory Status */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
                {tr('Inventory Status')}
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={inventoryData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <RechartsTooltip />
                  <Bar dataKey="value" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Quick Actions and Recent Orders */}
      <Grid container spacing={3}>
        {/* Quick Actions */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
                {tr('Quick Actions')}
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Button
                  variant="contained"
                  startIcon={<OrderManagementIcon />}
                  onClick={() => navigate('/order-management')}
                  fullWidth
                  sx={{ justifyContent: 'flex-start' }}
                >
                  {tr('Manage Orders')}
                </Button>
                <Button
                  variant="contained"
                  startIcon={<PeopleIcon />}
                  onClick={() => navigate('/user-management')}
                  fullWidth
                  sx={{ justifyContent: 'flex-start' }}
                >
                  {tr('Manage Users')}
                </Button>
                <Button
                  variant="contained"
                  startIcon={<InventoryIcon />}
                  onClick={() => navigate('/inventory')}
                  fullWidth
                  sx={{ justifyContent: 'flex-start' }}
                >
                  {tr('Manage Inventory')}
                </Button>
                <Button
                  variant="contained"
                  startIcon={<CouponIcon />}
                  onClick={() => navigate('/coupons')}
                  fullWidth
                  sx={{ justifyContent: 'flex-start' }}
                >
                  {tr('Manage Coupons')}
                </Button>
                  <Button
                    variant="contained"
                    startIcon={<AIIcon />}
                    onClick={() => navigate('/ollama-ai-service')}
                    fullWidth
                    sx={{ justifyContent: 'flex-start' }}
                  >
                    {tr('AI Service Status')}
                  </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Orders */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
                {tr('Recent Orders')}
              </Typography>
              <List>
                {stats.recentOrders.map((order, index) => (
                  <React.Fragment key={order.id}>
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: getStatusColor(order.status) }}>
                          {getStatusIcon(order.status)}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={tr('Order {id}', { id: order.order_id })}
                        secondary={`${order.user} • ${formatCurrency(order.total_amount)} • ${formatDate(order.created_at)}`}
                      />
                      <Chip 
                        label={tx(order.status)} 
                        color={getStatusColor(order.status)} 
                        size="small" 
                        variant="outlined"
                      />
                    </ListItem>
                    {index < stats.recentOrders.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

    </Container>
  );
};

export default AdminDashboard;
