import { useState, useContext } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { AlertCircle, ArrowRight, Eye, EyeOff, Feather, Lock, Mail, User } from 'lucide-react';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user, loading, register } = useContext(AuthContext);
  const navigate = useNavigate();

  if (!loading && user) {
    return <Navigate to="/" replace />;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const errors = {};
    if (formData.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters.';
    }
    if (!EMAIL_REGEX.test(formData.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }
    if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await register(
        formData.name.trim(),
        formData.email.trim(),
        formData.password,
        formData.confirmPassword
      );
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-4 sm:mt-8">
      <div className="bg-white rounded-3xl p-7 sm:p-9 shadow-sm border border-stone-200/80">
        <div className="text-center mb-7">
          <div className="w-12 h-12 rounded-2xl bg-stone-900 text-white flex items-center justify-center mx-auto mb-4 shadow-sm">
            <Feather className="w-5 h-5" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-stone-900 mb-1.5">
            Join Blinkwell
          </h1>
          <p className="text-sm text-stone-500">
            Create your writer account and start publishing
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 bg-red-50 text-red-700 p-4 rounded-xl mb-6 text-sm font-medium border border-red-200"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="reg-name" className="block text-sm font-semibold text-stone-700 mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <User className="h-4 w-4 text-stone-400" />
              </div>
              <input
                id="reg-name"
                type="text"
                name="name"
                required
                className={`w-full pl-10 pr-4 py-3 bg-stone-50/70 border rounded-xl text-sm text-stone-900 focus:ring-2 focus:ring-primary-500/25 focus:border-primary-600 focus:bg-white transition-all outline-none ${
                  fieldErrors.name ? 'border-red-400' : 'border-stone-200'
                }`}
                placeholder="Jane Austen"
                value={formData.name}
                onChange={handleChange}
              />
            </div>
            {fieldErrors.name && (
              <p className="mt-1 text-xs text-red-600 font-medium">{fieldErrors.name}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-sm font-semibold text-stone-700 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <Mail className="h-4 w-4 text-stone-400" />
              </div>
              <input
                id="reg-email"
                type="email"
                name="email"
                required
                className={`w-full pl-10 pr-4 py-3 bg-stone-50/70 border rounded-xl text-sm text-stone-900 focus:ring-2 focus:ring-primary-500/25 focus:border-primary-600 focus:bg-white transition-all outline-none ${
                  fieldErrors.email ? 'border-red-400' : 'border-stone-200'
                }`}
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
              />
            </div>
            {fieldErrors.email && (
              <p className="mt-1 text-xs text-red-600 font-medium">{fieldErrors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-sm font-semibold text-stone-700 mb-1.5">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <Lock className="h-4 w-4 text-stone-400" />
              </div>
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                required
                minLength={6}
                className={`w-full pl-10 pr-11 py-3 bg-stone-50/70 border rounded-xl text-sm text-stone-900 focus:ring-2 focus:ring-primary-500/25 focus:border-primary-600 focus:bg-white transition-all outline-none ${
                  fieldErrors.password ? 'border-red-400' : 'border-stone-200'
                }`}
                placeholder="Minimum 6 characters"
                value={formData.password}
                onChange={handleChange}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="mt-1 text-xs text-red-600 font-medium">{fieldErrors.password}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-confirm" className="block text-sm font-semibold text-stone-700 mb-1.5">
              Confirm Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <Lock className="h-4 w-4 text-stone-400" />
              </div>
              <input
                id="reg-confirm"
                type={showPassword ? 'text' : 'password'}
                name="confirmPassword"
                required
                minLength={6}
                className={`w-full pl-10 pr-4 py-3 bg-stone-50/70 border rounded-xl text-sm text-stone-900 focus:ring-2 focus:ring-primary-500/25 focus:border-primary-600 focus:bg-white transition-all outline-none ${
                  fieldErrors.confirmPassword ? 'border-red-400' : 'border-stone-200'
                }`}
                placeholder="Re-enter your password"
                value={formData.confirmPassword}
                onChange={handleChange}
              />
            </div>
            {fieldErrors.confirmPassword && (
              <p className="mt-1 text-xs text-red-600 font-medium">{fieldErrors.confirmPassword}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-stone-900 hover:bg-primary-700 text-white text-sm font-semibold rounded-xl shadow-sm hover:shadow-md transition-all disabled:opacity-60 mt-2 cursor-pointer"
          >
            {isSubmitting ? 'Creating account...' : 'Create Account'}
            {!isSubmitting && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <div className="mt-7 pt-6 border-t border-stone-100 text-center text-sm text-stone-600">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-primary-700 hover:text-primary-800 hover:underline transition-all"
          >
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
