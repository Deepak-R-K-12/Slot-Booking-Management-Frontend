import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { authApi, errorMessage } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import AuthHero from "../components/AuthHero.jsx";
import Message from "../components/Message.jsx";

export default function Login() {
  const { user, saveLogin } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [msg, setMsg] = useState(null);
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setMsg(null);
    setLoading(true);
    try {
      const res = await authApi.login({
        email: form.email.trim(),
        password: form.password,
      });
      saveLogin(res.data);
      navigate(res.data.role === "MANAGER" ? "/manager" : "/user");
    } catch (err) {
      setMsg({ type: "error", text: errorMessage(err) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">
      <AuthHero />
      <div className="auth-form">
        <h2>Welcome back</h2>
        <p className="subtitle">Log in to book or manage slots.</p>
        <form onSubmit={submit}>
          <label>
            Email
            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={change}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              placeholder="Your password"
              value={form.password}
              onChange={change}
              required
            />
          </label>
          <button className="btn block" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
        {loading && (
          <p className="hint">The server may take up to a minute to wake up.</p>
        )}
        <Message msg={msg} />
        <p className="hint center">
          New here? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  );
}
