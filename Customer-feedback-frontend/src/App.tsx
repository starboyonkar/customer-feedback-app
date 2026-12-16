import { useEffect, useState } from "react";
import { Routes, Route, Navigate, Link, useNavigate } from "react-router-dom";
import api from "./api";
import type { User, Feedback } from "./types";

function App() {
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  });
  const navigate = useNavigate();
  function login(data: User) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data));
    setUser(data);
    navigate(data.role === "ADMIN" ? "/admin" : "/feedback");
  }
  function logout() {
    localStorage.clear();
    setUser(null);
    navigate("/login");
  }
  return (
    <>
      <header>
        <Link to="/">Feedback Portal</Link>
        <nav>
          {user ? (
            <>
              <span>
                {user.name} ({user.role})
              </span>
              <button className="secondary" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </nav>
      </header>
      <main>
        <Routes>
          <Route
            path="/"
            element={
              <Navigate
                to={
                  user
                    ? user.role === "ADMIN"
                      ? "/admin"
                      : "/feedback"
                    : "/login"
                }
              />
            }
          />
          <Route path="/login" element={<Auth mode="login" onAuth={login} />} />
          <Route
            path="/register"
            element={<Auth mode="register" onAuth={login} />}
          />
          <Route
            path="/feedback"
            element={
              <Guard user={user} role="USER">
                <UserFeedback />
              </Guard>
            }
          />
          <Route
            path="/admin"
            element={
              <Guard user={user} role="ADMIN">
                <AdminDashboard />
              </Guard>
            }
          />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>
    </>
  );
}
function Guard({
  user,
  role,
  children,
}: {
  user: User | null;
  role: "USER" | "ADMIN";
  children: React.ReactNode;
}) {
  return user && user.role === role ? (
    <>{children}</>
  ) : (
    <Navigate to="/login" />
  );
}

function Auth({
  mode,
  onAuth,
}: {
  mode: "login" | "register";
  onAuth: (u: User) => void;
}) {
  const [name, setName] = useState(""),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [error, setError] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const { data } = await api.post(
        `/auth/${mode}`,
        mode === "register" ? { name, email, password } : { email, password },
      );
      onAuth(data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to complete request");
    }
  }
  return (
    <section className="card narrow">
      <h1>{mode === "login" ? "User Login" : "Create Account"}</h1>
      <form onSubmit={submit}>
        {mode === "register" && (
          <label>
            Full name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={100}
            />
          </label>
        )}
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
          />
        </label>
        {error && <p className="error">{error}</p>}
        <button>{mode === "login" ? "Login" : "Register"}</button>
      </form>
    </section>
  );
}
function UserFeedback() {
  const [feedback, setFeedback] = useState<Feedback | null>(null),
    [message, setMessage] = useState(""),
    [rating, setRating] = useState(5),
    [error, setError] = useState(""),
    [success, setSuccess] = useState("");
  async function load() {
    try {
      const { data } = await api.get("/feedback/me");
      setFeedback(data);
      setMessage(data.message);
      setRating(data.rating);
    } catch (e: any) {
      if (e.response?.status === 404) {
        setFeedback(null);
        setMessage("");
      } else setError(e.response?.data?.message || "Could not load feedback");
    }
  }
  useEffect(() => {
    load();
  }, []);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      const { data } = await api.post("/feedback/me", { message, rating });
      setFeedback(data);
      setMessage(data.message);
      setSuccess("Feedback saved successfully.");
    } catch (e: any) {
      setError(e.response?.data?.message || "Could not save feedback");
    }
  }
  return (
    <section className="card">
      <h1>My Feedback</h1>
      <p>
        {feedback
          ? "You have already submitted feedback. You can edit and save it below."
          : "You have not submitted feedback yet. Please add your feedback."}
      </p>
      <form onSubmit={save}>
        <label>
          Rating
          <select
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} / 5
              </option>
            ))}
          </select>
        </label>
        <label>
          Your feedback
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
            maxLength={1200}
            rows={7}
            placeholder="Share your experience..."
          />
        </label>
        {error && <p className="error">{error}</p>}
        {success && <p className="success">{success}</p>}
        <button>{feedback ? "Update Feedback" : "Submit Feedback"}</button>
      </form>
      {feedback && (
        <p className="muted">
          Last updated: {new Date(feedback.updatedAt).toLocaleString()}
        </p>
      )}
    </section>
  );
}
function AdminDashboard() {
  const [items, setItems] = useState<Feedback[]>([]),
    [viewing, setViewing] = useState<Feedback | null>(null),
    [editing, setEditing] = useState<Feedback | null>(null),
    [message, setMessage] = useState(""),
    [rating, setRating] = useState(5),
    [error, setError] = useState("");
  async function load() {
    try {
      const { data } = await api.get("/admin/feedback");
      setItems(data);
    } catch (e: any) {
      setError(e.response?.data?.message || "Unable to load feedback");
    }
  }
  useEffect(() => {
    load();
  }, []);
  function startEdit(f: Feedback) {
    setViewing(null);
    setEditing(f);
    setMessage(f.message);
    setRating(f.rating);
  }
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    try {
      await api.put(`/admin/feedback/${editing.id}`, { message, rating });
      setEditing(null);
      await load();
    } catch (e: any) {
      setError(e.response?.data?.message || "Update failed");
    }
  }
  async function remove(id: number) {
    if (!confirm("Delete this feedback permanently?")) return;
    try {
      await api.delete(`/admin/feedback/${id}`);
      await load();
    } catch (e: any) {
      setError(e.response?.data?.message || "Delete failed");
    }
  }
  return (
    <section>
      <h1>Admin Dashboard</h1>
      <p>Manage feedback submitted by registered users.</p>
      {error && <p className="error">{error}</p>}
      {editing && (
        <div className="card">
          <h2>Edit feedback #{editing.id}</h2>
          <form onSubmit={save}>
            <label>
              Rating
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} / 5
                  </option>
                ))}
              </select>
            </label>
            <label>
              Feedback
              <textarea
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                maxLength={1200}
              />
            </label>
            <button>Save changes</button>{" "}
            <button
              type="button"
              className="secondary"
              onClick={() => setEditing(null)}
            >
              Cancel
            </button>
          </form>
        </div>
      )}
      {viewing && (
        <div className="card feedback-details">
          <div className="card-heading">
            <h2>Feedback details</h2>
            <button
              type="button"
              className="secondary"
              onClick={() => setViewing(null)}
            >
              Close
            </button>
          </div>
          <dl>
            <div>
              <dt>ID</dt>
              <dd>{viewing.id}</dd>
            </div>
            <div>
              <dt>Submitted by</dt>
              <dd>{viewing.userName} ({viewing.userEmail})</dd>
            </div>
            <div>
              <dt>Rating</dt>
              <dd>{viewing.rating}/5</dd>
            </div>
            <div>
              <dt>Date</dt>
              <dd>{new Date(viewing.updatedAt).toLocaleString()}</dd>
            </div>
            <div className="details-message">
              <dt>Feedback</dt>
              <dd>{viewing.message}</dd>
            </div>
          </dl>
        </div>
      )}
      <div className="card">
        <h2>All feedback ({items.length})</h2>
        {items.length === 0 ? (
          <p>No feedback has been submitted.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Feedback</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((f) => (
                  <tr key={f.id}>
                    <td>{f.id}</td>
                    <td className="message">{f.message}</td>
                    <td>{new Date(f.updatedAt).toLocaleString()}</td>
                    <td className="actions">
                      <button type="button" onClick={() => setViewing(f)}>
                        View
                      </button>
                      <button type="button" onClick={() => startEdit(f)}>
                        Edit
                      </button>
                      <button className="danger" onClick={() => remove(f.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
export default App;
