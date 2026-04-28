import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser, registerUser } from '../api/api.js';

const Login = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'attendee', campus: '', phone: '' });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    try {
      const response = isRegister
        ? await registerUser(form)
        : await loginUser({ email: form.email, password: form.password });

      const { user, token } = response.data;
      localStorage.setItem('convenehub_user', JSON.stringify(user));
      localStorage.setItem('convenehub_token', token);
      const destination = user.role === 'organizer' ? '/organizer' : user.role === 'promoter' ? '/promoters' : '/events';
      navigate(destination);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to authenticate.');
    }
  };

  return (
    <section className="mx-auto max-w-2xl rounded-3xl bg-gradient-to-br from-fuchsia-50 via-purple-50 to-white p-8 shadow-xl shadow-fuchsia-200/50">
      <h1 className="text-3xl font-semibold text-fuchsia-900">{isRegister ? 'Join ConveneHub' : 'Welcome Back'}</h1>
      <p className="mt-2 text-fuchsia-600">
        {isRegister
          ? 'Create your account to discover events and book tickets with QR codes.'
          : 'Sign in to manage your tickets and discover new events.'}
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        {isRegister && (
          <div>
            <label className="block text-sm font-medium text-slate-700">Name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
              placeholder="Organizer name"
              required
            />
          </div>
        )}
        <div>
          <label className="block text-sm font-medium text-slate-700">Email</label>
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
            placeholder="you@example.com"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Password</label>
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
            placeholder="Enter your password"
            required
          />
        </div>
        {isRegister && (
          <>
            <div>
              <label className="block text-sm font-medium text-slate-700">Role</label>
              <select
                name="role"
                value={form.role}
                onChange={handleChange}
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
              >
                <option value="organizer">Organizer</option>
                <option value="promoter">Promoter</option>
                <option value="attendee">Attendee</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Campus</label>
              <input
                name="campus"
                value={form.campus}
                onChange={handleChange}
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                placeholder="Campus or tenant"
              />
            </div>
          </>
        )}
        <button type="submit" className="w-full rounded-2xl bg-fuchsia-700 px-4 py-3 text-white shadow-md shadow-fuchsia-200/50 transition hover:bg-fuchsia-800">
          {isRegister ? 'Create Account' : 'Login'}
        </button>
      </form>

      {message && <p className="mt-4 text-sm text-rose-600">{message}</p>}

      <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-6 text-sm text-slate-600">
        <span>{isRegister ? 'Already have an account?' : 'Need an account?'}</span>
        <button onClick={() => setIsRegister(!isRegister)} className="font-semibold text-slate-900 hover:text-slate-700">
          {isRegister ? 'Login instead' : 'Register now'}
        </button>
      </div>
    </section>
  );
};

export default Login;
