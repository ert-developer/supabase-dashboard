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
    setLoading(true);
    setWaitlist([]);
    setCount(0);

    await supabase.auth.signOut();

    setSession(null);
    setLoading(false);
  };

  // AUTH SESSION
  useEffect(() => {
    let isMounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (isMounted) setSession(data.session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // FETCH DATA ONLY AFTER LOGIN
  useEffect(() => {
    if (!session) return;
    fetchWaitlistData();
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
    <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "40px" }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h1>Client Dashboard</h1>
        <button onClick={handleLogout}>Logout</button>
      </div>

      <div style={{ marginBottom: "30px" }}>
        <h3>Total Registrations</h3>
        <h2>{loading ? "Loading..." : count}</h2>
      </div>

      <h2>Waitlist Details</h2>

      {loading ? (
        <p>Loading table...</p>
      ) : (
        <table border="1" cellPadding="10" width="100%">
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
      )}
    </div>
  );
}

export default App;
