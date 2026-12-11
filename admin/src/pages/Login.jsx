import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import Alerts from "../components/Alerts";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.post("/auth/login", { email, password });
      // Members are refused here; the API enforces the same rule on every change
      if (res.data.role !== "admin") {
        setError("Admins only. Use the public site to view your projects.");
        return;
      }

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify({ name: res.data.name, role: res.data.role }));
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login">
      <div className="card">
        <h1 className="page-title">TaskFlow Admin</h1>
        <p className="page-sub">Sign in with an admin account.</p>

        <Alerts error={error} />

        <form onSubmit={handleSubmit}>
          <label className="field">
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </label>
          <label className="field">
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </label>
          <button type="submit" disabled={loading} className="btn primary">
            {loading ? "Logging in..." : "Log in"}
          </button>
        </form>
      </div>
    </main>
  );
}

export default Login;