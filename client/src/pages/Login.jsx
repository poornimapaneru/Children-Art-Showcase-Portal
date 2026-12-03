import { useState } from 'react';
import API_BASE_URL from '../api';
import './Login.css';

function Login({ onAuthSuccess }) {
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        city: '',
        state: '',
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');
        setSuccess('');

        if (!API_BASE_URL) {
            setError('API URL is not configured. Please configure VITE_API_URL.');
            return;
        }

        if (!isLogin && formData.password.length < 8) {
            setError('Password must contain at least 8 characters.');
            return;
        }

        const endpoint = isLogin ? '/auth/login' : '/auth/register';

        const requestBody = isLogin
            ? {
                  email: formData.email,
                  password: formData.password,
              }
            : formData;

        try {
            setLoading(true);

            const response = await fetch(
                `${API_BASE_URL}${endpoint}`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(requestBody),
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || 'Something went wrong.');
            }

            localStorage.setItem('childrenArtToken', data.token);
            localStorage.setItem(
                'childrenArtUser',
                JSON.stringify(data.user)
            );

            setSuccess(data.message || 'Login successful!');

            if (onAuthSuccess) {
                onAuthSuccess(data.user);
            }
        } catch (err) {
            setError(err.message || 'Unable to connect to the server.');
        } finally {
            setLoading(false);
        }
    };

    const switchMode = () => {
        setIsLogin(!isLogin);
        setError('');
        setSuccess('');

        setFormData({
            name: '',
            email: '',
            password: '',
            city: '',
            state: '',
        });
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-header">
                    <div className="auth-logo">🎨</div>

                    <h1>Little Creators</h1>

                    <p>
                        A happy place for children's creativity
                    </p>
                </div>

                <div className="auth-tabs">
                    <button
                        type="button"
                        className={isLogin ? 'active' : ''}
                        onClick={() => setIsLogin(true)}
                    >
                        Login
                    </button>

                    <button
                        type="button"
                        className={!isLogin ? 'active' : ''}
                        onClick={() => setIsLogin(false)}
                    >
                        Register
                    </button>
                </div>

                <h2>
                    {isLogin ? 'Welcome Back!' : 'Create Parent Account'}
                </h2>

                <p className="auth-subtitle">
                    {isLogin
                        ? 'Login to explore your creative community.'
                        : 'Join our community and showcase your child’s creativity.'}
                </p>

                {error && (
                    <div className="auth-error">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="auth-success">
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    {!isLogin && (
                        <>
                            <div className="form-group">
                                <label>Parent Name</label>

                                <input
                                    type="text"
                                    name="name"
                                    placeholder="Enter your name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </>
                    )}

                    <div className="form-group">
                        <label>Email Address</label>

                        <input
                            type="email"
                            name="email"
                            placeholder="Enter your email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Password</label>

                        <input
                            type="password"
                            name="password"
                            placeholder="Enter password"
                            value={formData.password}
                            onChange={handleChange}
                            minLength={8}
                            required
                        />
                    </div>

                    {!isLogin && (
                        <>
                            <div className="form-group">
                                <label>City</label>

                                <input
                                    type="text"
                                    name="city"
                                    placeholder="Enter your city"
                                    value={formData.city}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="form-group">
                                <label>State</label>

                                <input
                                    type="text"
                                    name="state"
                                    placeholder="Enter your state"
                                    value={formData.state}
                                    onChange={handleChange}
                                />
                            </div>
                        </>
                    )}

                    <button
                        type="submit"
                        className="auth-submit"
                        disabled={loading}
                    >
                        {loading
                            ? 'Please wait...'
                            : isLogin
                                ? 'Login'
                                : 'Create Account'}
                    </button>
                </form>

                <div className="auth-switch">
                    {isLogin
                        ? "Don't have an account?"
                        : 'Already have an account?'}

                    <button
                        type="button"
                        onClick={switchMode}
                    >
                        {isLogin ? 'Register here' : 'Login here'}
                    </button>
                </div>

                <p className="auth-safety">
                    🔒 Parent-managed accounts keep our young creators safer.
                </p>
            </div>
        </div>
    );
}

export default Login;