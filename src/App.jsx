import { useEffect, useState } from "react";
import { supabase } from "./clientSupabase";
import Login from "./Login";
import "./App.css";

function App() {
  const [count, setCount] = useState(0);
  const [waitlist, setWaitlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSession(null);
  };

  // AUTH SESSION
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // FETCH DATA
  useEffect(() => {
    if (session) fetchWaitlistData();
  }, [session]);

  const fetchWaitlistData = async () => {
    setLoading(true);

    const { count } = await supabase
      .from("waitlist")
      .select("*", { count: "exact", head: true });

    setCount(count || 0);

    const { data } = await supabase
      .from("waitlist")
      .select("name, email, mobile, created_at")
      .order("created_at", { ascending: false });

    setWaitlist(data || []);
    setLoading(false);
  };

  if (!session) return <Login />;

  return (
    <div className="dashboard">
      {/* HEADER */}
      <div className="dashboard-header">
        <h1>Client Dashboard</h1>
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>

      {/* COUNT CARD */}
      <div className="count-card">
        <p>Total Registrations</p>
        <h2>{loading ? "Loading..." : count}</h2>
      </div>

      {/* TABLE */}
      <h2 className="section-title">Waitlist Details</h2>

      {loading ? (
        <p>Loading table...</p>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Mobile</th>
                <th>Registered At</th>
              </tr>
            </thead>
            <tbody>
              {waitlist.map((row, index) => (
                <tr key={index}>
                  <td>{row.name}</td>
                  <td>{row.email}</td>
                  <td>{row.mobile}</td>
                  <td>{new Date(row.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default App;

