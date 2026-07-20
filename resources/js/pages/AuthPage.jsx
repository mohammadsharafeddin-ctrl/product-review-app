import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
    const { user, loading, login, register } = useAuth();
    const navigate = useNavigate();
    const [mode, setMode] = useState('login');
    const [form, setForm] = useState({
        username: '',
        password: '',
        password_confirmation: '',
    });
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    function updateField(event) {
        setForm((current) => ({
            ...current,
            [event.target.name]: event.target.value,
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError('');
        setSubmitting(true);

        try {
            if (mode === 'login') {
                await login({
                    username: form.username,
                    password: form.password,
                });
            } else {
                await register(form);
            }

            navigate('/reviews');
        } catch (requestError) {
            const errors = requestError.response?.data?.errors;
            const firstError = errors ? Object.values(errors).flat()[0] : null;
            setError(firstError || 'Something went wrong. Please try again.');
        } finally {
            setSubmitting(false);
        }
    }

    if (loading) {
        return <main className="mx-auto max-w-md p-6">Loading...</main>;
    }

    if (user) {
        return (
            <main className="mx-auto max-w-md space-y-4 p-6">
                <h1 className="text-2xl font-bold">You are logged in as {user.username}</h1>
                <Link className="text-blue-600 underline" to="/reviews">
                    Go to reviews
                </Link>
            </main>
        );
    }

    return (
        <main className="mx-auto max-w-md space-y-6 p-6">
            <div>
                <h1 className="text-2xl font-bold">Product Review App</h1>
                <p className="text-sm text-gray-600">Log in or create an account to post reviews.</p>
            </div>

            <div className="flex gap-2">
                <button
                    className={`rounded px-3 py-2 ${mode === 'login' ? 'bg-black text-white' : 'bg-gray-100'}`}
                    type="button"
                    onClick={() => setMode('login')}
                >
                    Login
                </button>
                <button
                    className={`rounded px-3 py-2 ${mode === 'register' ? 'bg-black text-white' : 'bg-gray-100'}`}
                    type="button"
                    onClick={() => setMode('register')}
                >
                    Sign up
                </button>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
                <label className="block">
                    <span className="text-sm font-medium">Username</span>
                    <input
                        className="mt-1 w-full rounded border px-3 py-2"
                        name="username"
                        value={form.username}
                        onChange={updateField}
                        required
                    />
                </label>

                <label className="block">
                    <span className="text-sm font-medium">Password</span>
                    <input
                        className="mt-1 w-full rounded border px-3 py-2"
                        name="password"
                        type="password"
                        value={form.password}
                        onChange={updateField}
                        required
                    />
                </label>

                {mode === 'register' && (
                    <label className="block">
                        <span className="text-sm font-medium">Confirm password</span>
                        <input
                            className="mt-1 w-full rounded border px-3 py-2"
                            name="password_confirmation"
                            type="password"
                            value={form.password_confirmation}
                            onChange={updateField}
                            required
                        />
                    </label>
                )}

                {error && <p className="text-sm text-red-600">{error}</p>}

                <button className="w-full rounded bg-black px-4 py-2 text-white" disabled={submitting}>
                    {submitting ? 'Please wait...' : mode === 'login' ? 'Login' : 'Create account'}
                </button>
            </form>

            <Link className="block text-center text-sm text-blue-600 underline" to="/reviews">
                Continue as guest
            </Link>
        </main>
    );
}
