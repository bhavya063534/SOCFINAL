import React, { useState } from "react";
import { useAuth } from "../hooks/use-auth";
import { Link } from "react-router-dom";

export default function Login() {
  const { login, loading } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!username.trim() || !password) {
      setError("username and password are required");
      return;
    }
    try {
      await login(username.trim(), password);
    } catch (err: any) {
      setError(err?.message || "Login failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center">
      <form onSubmit={handleSubmit} className="w-full max-w-sm rounded-lg border border-border bg-card p-6">
        <h2 className="text-lg font-semibold mb-4">Sign in</h2>
        <label className="block mb-2 text-sm">Username</label>
        <input value={username} onChange={(e) => setUsername(e.target.value)} className="w-full mb-3 rounded-md border border-border bg-transparent px-3 py-2" />
        <label className="block mb-2 text-sm">Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full mb-4 rounded-md border border-border bg-transparent px-3 py-2" />

        {error ? <div className="text-sm text-red-400 mb-2">{error}</div> : null}
        <button disabled={loading} type="submit" className="w-full rounded-md bg-cyan-500 px-3 py-2 text-sm font-semibold text-background">
          {loading ? "Signing in..." : "Sign in"}
        </button>

        <div className="mt-3 text-sm text-muted-foreground">
          Not registered? <Link to="/register" className="text-cyan-300">Create an account</Link>
        </div>
      </form>
    </div>
  );
}
