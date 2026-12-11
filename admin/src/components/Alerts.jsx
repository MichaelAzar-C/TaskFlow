import { useState, useEffect } from "react";

// A success message that disappears by itself after a few seconds
export function useNotice() {
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(""), 3500);
    return () => clearTimeout(timer);
  }, [notice]);

  return [notice, setNotice];
}

function Alerts({ error, notice }) {
  return (
    <>
      {error && <p className="alert error" role="alert">{error}</p>}
      {notice && <p className="alert success" role="status">{notice}</p>}
    </>
  );
}

export default Alerts;
