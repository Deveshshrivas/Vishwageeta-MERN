import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Spinner, Button } from "react-bootstrap";
import { checkDonationStatusApi } from "../features/donations/donations.service";
import DonationSlip from "../components/DonationSlip";

export default function DonateCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState("verifying");
  const [donation, setDonation] = useState(null);

  useEffect(() => {
    const ref = searchParams.get("ref");
    if (!ref) { navigate("/donate"); return; }

    let attempts = 0;
    const poll = async () => {
      try {
        const data = await checkDonationStatusApi(ref);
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
      <Spinner animation="border" variant="success" />
      <p style={{ color: "#007d6f", fontWeight: 600 }}>Verifying your donation…</p>
    </div>
  );

  if (status === "failed") return (
    <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16 }}>
      <div style={{ fontSize: "3.5rem" }}>❌</div>
      <h4 style={{ fontWeight: 700, color: "#c0392b" }}>Payment Failed</h4>
      <p className="text-muted mb-3">Your payment could not be processed.</p>
      <Button variant="outline-secondary" onClick={() => navigate("/donate")}>← Back to Donate</Button>
    </div>
  );

  return (
    <div style={{ maxWidth: 680, margin: "40px auto", padding: "0 16px" }}>
      <div className="d-flex gap-2 mb-3">
        <Button variant="outline-secondary" size="sm" onClick={() => navigate("/")}>🏠 Home</Button>
      </div>
      {donation && <DonationSlip donation={donation} onClose={() => navigate("/donate")} autoDownload />}
    </div>
  );
}
