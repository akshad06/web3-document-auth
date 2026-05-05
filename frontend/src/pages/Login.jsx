import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../services/authService.js";

const Login = ({ onLogin }) => {
  const [credentials, setCredentials] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => setCredentials({ ...credentials, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await login(credentials);
      onLogin(response.user);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Login failed");
    }
  };

  return (
    <section className="page auth-page">
      <h2>Login</h2>
      <form className="card form-card" onSubmit={handleSubmit}>
        <label>Email<input type="email" name="email" value={credentials.email} onChange={handleChange} required /></label>
        <label>Password<input type="password" name="password" value={credentials.password} onChange={handleChange} required /></label>
        <button type="submit">Login</button>
        {error && <p className="error">{error}</p>}
      </form>
    </section>
  );
};

export default Login;
