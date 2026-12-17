import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { authApi, errorMessage } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import AuthHero from "../components/AuthHero.jsx";
import Message from "../components/Message.jsx";

export default function Register() {
  const { user, saveLogin } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [msg, setMsg] = useState(null);
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setMsg(null);
    if (form.password.length < 8) {
      setMsg({ type: "error", text: "Password must be at least 8 characters" });
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      saveLogin(res.data); // registration also logs the new user in
      navigate("/user");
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
        <h2>Create an account</h2>
        <p className="subtitle">Register to start booking slots.</p>
        <form onSubmit={submit}>
          <label>
            Name
            <input
              name="name"
              placeholder="Your full name"
              value={form.name}
              onChange={change}
              required
            />
          </label>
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
              placeholder="At least 8 characters"
              value={form.password}
              onChange={change}
              required
            />
          </label>
          <button className="btn block" disabled={loading}>
            {loading ? "Registering..." : "Register"}
          </button>
        </form>
        {loading && (
          <p className="hint">The server may take up to a minute to wake up.</p>
        )}
        <Message msg={msg} />
        <p className="hint center">
          Already registered? <Link to="/login">Login</Link>
        </p>
        <p className="hint center">
          Registration creates a USER account. Manager accounts are set up by
          the administrator.
        </p>
      </div>
    </div>
  );
}
