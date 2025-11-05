import { useNavigate } from "react-router-dom";

const Navbar = ({ handleLogout }) => {
  const navigate = useNavigate();

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        height: "100vh",
        width: "200px",
        background: "linear-gradient(180deg, #0099cc 0%, #00cc99 100%)",
        color: "white",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        boxShadow: "2px 0 10px rgba(0,0,0,0.2)",
        padding: "20px 10px",
      }}
    >
      <div>
        <h2
          onClick={() => navigate("/home")}
          style={{
            textAlign: "center",
            cursor: "pointer",
            marginBottom: "40px",
            fontWeight: "bold",
          }}
        >
          📚 Book Club
        </h2>

        <button
          onClick={() => navigate("/your-groups")}
          style={navButtonStyle}
        >
          📖 Your Groups
        </button>

        <button
          onClick={() => navigate("/notifications")}
          style={navButtonStyle}
        >
          🔔 Notifications
        </button>

        <button
          onClick={() => navigate("/progress")}
          style={navButtonStyle}
        >
          📊 Progress
        </button>
      </div>

      <div>
        <button
          onClick={handleLogout}
          style={{
            ...navButtonStyle,
            backgroundColor: "rgba(255, 0, 0, 0.6)",
          }}
        >
          🚪 Logout
        </button>
      </div>
    </div>
  );
};

// Reusable style for buttons
const navButtonStyle = {
  width: "100%",
  background: "transparent",
  border: "none",
  color: "white",
  fontSize: "16px",
  textAlign: "left",
  padding: "10px 15px",
  marginBottom: "10px",
  cursor: "pointer",
  borderRadius: "8px",
  transition: "background 0.3s",
};

export default Navbar;
