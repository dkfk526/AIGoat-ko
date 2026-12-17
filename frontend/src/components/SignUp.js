import React, { useState } from 'react';
import {
  Container,
  Typography,
  Card,
  CardContent,
  TextField,
  Button,
  Box,
  Alert,
  Grid,
  InputAdornment,
  IconButton,
  Link as MuiLink,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
} from '@mui/icons-material';
import { useNavigate, Link } from 'react-router-dom';
import { apiClient as axios } from '../config/api';
import { getApiUrl } from '../config/api';
import { tr, tx } from '../i18n';

const SignUp = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: '',
    password: '',
    email: '',
    first_name: '',
    last_name: '',
  });

  const handleInputChange = (field) => (event) => {
    setFormData({ ...formData, [field]: event.target.value });
    if (error) setError('');
  };

  const isFormValid =
    formData.username.trim() &&
    formData.password.trim() &&
    formData.email.trim() &&
    formData.first_name.trim() &&
    formData.last_name.trim();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await axios.post(getApiUrl('/api/auth/signup/'), {
        username: formData.username.trim(),
        password: formData.password,
        email: formData.email.trim(),
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
      });

      if (response.data.success) {
        setSuccess(
          tr('Account created for {name}. Redirecting to login...', { name: response.data.user.first_name || formData.username })
        );
        setTimeout(() => navigate('/login'), 2000);
      }
    } catch (err) {
      const detail = err.response?.data?.detail;
      if (typeof detail === 'string') {
        setError(tx(detail));
      } else if (Array.isArray(detail)) {
        setError(detail.map((d) => tx(d.msg)).join('. '));
      } else {
        setError(tr('Signup failed. Please try again.'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: 'calc(100vh - 120px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Container maxWidth="sm" sx={{ my: 4 }}>
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Box
            component="img"
            src="/media/images/logo.jpg"
            alt={tr('AI Goat Shop Logo')}
            sx={{ height: 60, width: 'auto', mb: 2 }}
          />
          <Typography
            variant="h4"
            component="h1"
            gutterBottom
            sx={{
              color: (t) =>
                t.palette.custom?.text?.heading ?? t.palette.text.primary,
            }}
          >
            {tr('Create Account')}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: (t) =>
                t.palette.custom?.text?.muted ?? t.palette.text.secondary,
            }}
          >
            {tr('Sign up for AI Goat Shop')}
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}

        <Card
          sx={{
            border: (t) =>
              `1px solid ${t.palette.custom?.border?.medium ?? t.palette.divider}`,
            bgcolor: (t) =>
              t.palette.custom?.surface?.main ?? t.palette.background.paper,
          }}
        >
          <CardContent>
            <Box component="form" onSubmit={handleSubmit}>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label={tr('First Name')}
                    value={formData.first_name}
                    onChange={handleInputChange('first_name')}
                    required
                    autoFocus
                    InputLabelProps={{ shrink: true }}
                    placeholder={tr('Alex')}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label={tr('Last Name')}
                    value={formData.last_name}
                    onChange={handleInputChange('last_name')}
                    required
                    InputLabelProps={{ shrink: true }}
                    placeholder={tr('Rivera')}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label={tr('Username')}
                    value={formData.username}
                    onChange={handleInputChange('username')}
                    required
                    InputLabelProps={{ shrink: true }}
                    placeholder="alexrivera"
                    helperText={tr('Choose a unique username for login')}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label={tr('Email Address')}
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange('email')}
                    required
                    InputLabelProps={{ shrink: true }}
                    placeholder="alex@example.com" // i18n-ignore
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label={tr('Password')}
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={handleInputChange('password')}
                    required
                    InputLabelProps={{ shrink: true }}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowPassword(!showPassword)}
                            edge="end"
                            size="small"
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
              </Grid>

              <Button
                type="submit"
                variant="contained"
                fullWidth
                size="large"
                disabled={loading || !isFormValid}
                sx={{ mt: 3, mb: 1 }}
              >
                {loading ? tr('Creating Account...') : tr('Create Account')}
              </Button>

              <Box sx={{ textAlign: 'center', mt: 2 }}>
                <Typography
                  variant="body2"
                  sx={{
                    color: (t) =>
                      t.palette.custom?.text?.muted ?? t.palette.text.secondary,
                  }}
                >
                  {tr('Already have an account?')}{' '}
                  <MuiLink component={Link} to="/login" underline="hover">
                    {tr('Sign in')}
                  </MuiLink>
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};

export default SignUp;
