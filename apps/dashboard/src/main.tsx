import React from "react";
import ReactDOM from "react-dom/client";

const App: React.FC = () => {
  return (
    <div style={{ fontFamily: "system-ui, sans-serif", padding: "1.5rem" }}>
      <h1>Soccer Live Dashboard</h1>
      <p>Monorepo scaffold is running. Live match views coming soon.</p>
    </div>
  );
};

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
