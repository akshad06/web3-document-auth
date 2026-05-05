import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { register } from "../services/authService.js";

const Register = () => {
  const [form, setForm] = useState({ name: "", email: "", walletAddress: "", password: "", sector: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(form);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Registration failed");
    }
  };

  return (
    <section className="page auth-page">
      <h2>Create Account</h2>
      <form className="card form-card" onSubmit={handleSubmit}>
        <label>Name<input name="name" value={form.name} onChange={handleChange} required /></label>
        <label>Email<input type="email" name="email" value={form.email} onChange={handleChange} required /></label>
        <label>Wallet Address<input name="walletAddress" value={form.walletAddress} onChange={handleChange} required /></label>
        <label>Password<input type="password" name="password" value={form.password} onChange={handleChange} required minLength="8" /></label>
        <label>Sector<input name="sector" value={form.sector} onChange={handleChange} /></label>
        <button type="submit">Register</button>
        {error && <p className="error">{error}</p>}
      </form>
    </section>
  );
};

export default Register;
