import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const [username, setUsername] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!username.trim() || !name.trim() || !password) {
      setError("All fields are required");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), name: name.trim(), password }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new Error(err?.error || "registration failed");
      }
      await res.json();
      navigate("/login");
    } catch (err: any) {
      setError(err?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded-lg border border-border bg-card p-6">
        <h2 className="text-lg font-semibold mb-4">Register</h2>
        <label className="block mb-2 text-sm">Full name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} className="w-full mb-3 rounded-md border border-border bg-transparent px-3 py-2" />
        <label className="block mb-2 text-sm">Username (email)</label>
        <input value={username} onChange={(e) => setUsername(e.target.value)} className="w-full mb-3 rounded-md border border-border bg-transparent px-3 py-2" />
        <label className="block mb-2 text-sm">Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full mb-3 rounded-md border border-border bg-transparent px-3 py-2" />
        <label className="block mb-2 text-sm">Confirm Password</label>
        <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="w-full mb-4 rounded-md border border-border bg-transparent px-3 py-2" />
        {error ? <div className="text-sm text-red-400 mb-2">{error}</div> : null}
        <button disabled={loading} type="submit" className="w-full rounded-md bg-cyan-500 px-3 py-2 text-sm font-semibold text-background">
          {loading ? "Registering..." : "Register"}
        </button>
      </form>
    </div>
  );
}
