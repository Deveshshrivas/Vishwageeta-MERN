import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Spinner, Button } from "react-bootstrap";
import { checkAkshayNidhiStatusApi } from "../features/akshayNidhi/akshayNidhi.service";
import AkshayNidhiSlip from "../components/AkshayNidhiSlip";

export default function AkshayNidhiCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState("verifying");
  const [donation, setDonation] = useState(null);

  useEffect(() => {
    const ref = searchParams.get("ref");
    if (!ref) { navigate("/akshay-nidhi"); return; }

    let attempts = 0;
    const poll = async () => {
      try {
        const data = await checkAkshayNidhiStatusApi(ref);
        if (data.status === "completed") {
          setDonation(data.donation);
          setStatus("success");
        } else if (data.status === "failed") {
          setStatus("failed");
        } else if (attempts < 10) {
          attempts++;
          setTimeout(poll, 2000);
        } else {
          setStatus("failed");
        }
      } catch {
        setStatus("failed");
      }
    };
    poll();
  }, []);

  if (status === "verifying") return (
    <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16 }}>
      <Spinner animation="border" style={{ color: "#b8621a" }} />
      <p style={{ color: "#b8621a", fontWeight: 600 }}>Verifying your samarpan…</p>
    </div>
  );

  if (status === "failed") return (
    <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16 }}>
      <div style={{ fontSize: "3.5rem" }}>❌</div>
      <h4 style={{ fontWeight: 700, color: "#c0392b" }}>Payment Failed</h4>
      <p className="text-muted mb-3">Your samarpan could not be processed.</p>
      <Button variant="outline-secondary" onClick={() => navigate("/akshay-nidhi")}>← Back</Button>
    </div>
  );

  return (
    <div style={{ maxWidth: 680, margin: "40px auto", padding: "0 16px" }}>
      <div className="d-flex gap-2 mb-3">
        <Button variant="outline-secondary" size="sm" onClick={() => navigate("/")}>🏠 Home</Button>
      </div>
      {donation && <AkshayNidhiSlip donation={donation} onClose={() => navigate("/akshay-nidhi")} autoDownload />}
    </div>
  );
}
