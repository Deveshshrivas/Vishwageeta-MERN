import { useState, useEffect } from "react";
import {
  Container, Row, Col, Card, Button, Spinner, Alert, Form, Image,
} from "react-bootstrap";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import API from "../utils/api";
import { useAuth } from '../hooks/useAuth';
import { FaCheck, FaCheckCircle, FaArrowRight } from "react-icons/fa";
import MembershipStepper from "../components/MembershipStepper";
import "./Membership.scss";

const BACKEND = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

const STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat",
  "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh",
  "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
  "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh",
  "Uttarakhand", "West Bengal", "Delhi", "Jammu & Kashmir", "Ladakh",
];

function parseJsonField(val, fallback = []) {
  if (Array.isArray(val)) return val;
  if (typeof val === "string") { try { return JSON.parse(val); } catch { return fallback; } }
  return fallback;
}

function durationLabel(plan) {
  if (!plan) return "";
  if (plan.durationType === "lifetime") return "Lifetime";
  if (plan.durationType === "years") return `${plan.durationValue} Year${plan.durationValue > 1 ? "s" : ""}`;
  return `${plan.durationValue} Month${plan.durationValue > 1 ? "s" : ""}`;
}

export default function Membership() {
  const { t } = useTranslation("membership");
  const navigate = useNavigate();
  const { user, fetchMe } = useAuth();

  const [step, setStep] = useState(1);
  const [plans, setPlans] = useState([]);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [currentSub, setCurrentSub] = useState(null);

  // Step 1
  const [selectedPlan, setSelectedPlan] = useState(null);

  // Step 2 — profile form
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileFetching, setProfileFetching] = useState(false);
  const [profilePreview, setProfilePreview] = useState(null);
  const [profileForm, setProfileForm] = useState({
    fullName: "", phone: "", dob: "", fatherName: "",
    state: "", city: "", address: "", occupation: "", photo: null,
  });

  // Step 5 — paying
  const [paying, setPaying] = useState(false);

  // ── Load plans + subscription ──────────────────────────────────────────────
  useEffect(() => {
    Promise.all([
      API.get("/membership/plans"),
      user ? API.get("/membership/my-subscription").catch(() => null) : Promise.resolve(null),
    ]).then(([plansRes, subRes]) => {
      setPlans(
        (plansRes.data.plans || []).map((p) => ({
          ...p, features: parseJsonField(p.features),
        }))
      );
      if (subRes) setCurrentSub(subRes.data.subscription);
    }).catch(() => toast.error("Failed to load plans"))
      .finally(() => setLoadingPlans(false));
  }, [user]);

  const isActive = currentSub?.status === "active" &&
    (!currentSub.endDate || new Date(currentSub.endDate) > new Date());

  // ── Step 1 → 2: plan selected ──────────────────────────────────────────────
  const handleSelectPlan = async (plan) => {
    if (!user) { navigate("/login"); return; }
    if (user.role !== "user") { toast.info("Please login as a member."); return; }
    if (isActive) return;
    setSelectedPlan(plan);

    // Pre-load existing profile
    setProfileFetching(true);
    try {
      const r = await API.get("/membership/profile");
      const p = r.data.profile;
      if (p) {
        setProfileForm({
          fullName: p.fullName || "", phone: p.phone || "", dob: p.dob || "",
          fatherName: p.fatherName || "", state: p.state || "", city: p.city || "",
          address: p.address || "", occupation: p.occupation || "", photo: null,
        });
        if (p.photo) setProfilePreview(`${BACKEND}/uploads/${p.photo}`);
      }
    } catch { /* ignore */ }
    finally { setProfileFetching(false); }
    setStep(2);
  };

  // ── Step 2 → 3: save profile ───────────────────────────────────────────────
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    try {
      const fd = new FormData();
      Object.entries(profileForm).forEach(([k, v]) => { if (v !== null) fd.append(k, v); });
      await API.post("/membership/profile", fd, { headers: { "Content-Type": "multipart/form-data" } });
      if (profileForm.fullName?.trim()) {
        await API.put("/auth/profile/name", { name: profileForm.fullName.trim() }).catch(() => { });
      }
      await fetchMe();
      window.dispatchEvent(new Event("profile-updated"));
      setStep(3);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save profile");
    } finally {
      setProfileLoading(false);
    }
  };

  // ── Step 5: initiate payment ───────────────────────────────────────────────
  const handlePay = async () => {
    setPaying(true);
    try {
      const { data } = await API.post("/membership/create-order", { planId: selectedPlan.id });
      if (!data.success) throw new Error(data.message);
      window.location.href = data.redirectUrl;
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Could not initiate payment.";
      toast.error(msg);
      setPaying(false);
    }
  };

  const setP = (k, v) => setProfileForm((f) => ({ ...f, [k]: v }));

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="membership-page">
      <div className="membership-hero">
        <Container>
          <h1>{t("heroTitle")}</h1>
          <p>{t("heroSubtitle")}</p>
        </Container>
      </div>

      <Container className="py-5">
        {/* Active membership banner */}
        {isActive && step === 1 && (
          <Alert variant="success" className="mb-4" style={{ borderRadius: 12, maxWidth: 600, margin: "0 auto 24px" }}>
            <FaCheckCircle className="me-2" style={{ color: "#007d6f" }} />
            {t("activeMembership", { plan: currentSub.plan?.name })}{" "}
            {currentSub.endDate
              ? t("validUntil", { date: new Date(currentSub.endDate).toLocaleDateString("en-IN") })
              : t("lifetime")}
            {" "}
            <Link to="/portal/membership" style={{ fontWeight: 600 }}>
              {t("goToDashboard")} <FaArrowRight size={12} />
            </Link>
          </Alert>
        )}

        {/* Stepper — show from step 2 onwards */}
        {step >= 2 && step <= 3 && <MembershipStepper current={step} />}

        {/* ── STEP 1: Plan Selection ── */}
        {step === 1 && (
          loadingPlans ? (
            <div className="text-center py-5"><Spinner animation="border" variant="warning" /></div>
          ) : plans.length === 0 ? (
            <div className="text-center py-5 text-muted">{t("noPlans")}</div>
          ) : (
            <Row className="justify-content-center g-4">
              {plans.map((plan, i) => (
                <Col key={plan.id} xs={12} sm={6} lg={4}>
                  <Card className={`membership-card ${i === 1 ? "featured" : ""}`}>
                    {i === 1 && <div className="featured-badge">{t("mostPopular")}</div>}
                    <Card.Body className="d-flex flex-column">
                      <div className="plan-duration">{durationLabel(plan)}</div>
                      <h3 className="plan-name">{plan.name}</h3>
                      <div className="plan-price">
                        <span className="currency">₹</span>
                        <span className="amount">{Math.round(Number(plan.price)).toLocaleString("en-IN")}</span>
                      </div>
                      {plan.description && <p className="plan-desc">{plan.description}</p>}
                      {plan.features?.length > 0 && (
                        <ul className="plan-features">
                          {plan.features.map((f, fi) => (
                            <li key={fi}><FaCheck className="check" /> {f}</li>
                          ))}
                        </ul>
                      )}
                      <Button
                        className={`plan-btn mt-auto ${i === 1 ? "featured-btn" : ""}`}
                        onClick={() => handleSelectPlan(plan)}
                        disabled={isActive}
                        style={isActive ? { background: "#ccc", border: "none" } : {}}
                      >
                        {isActive ? t("currentlyActive") : t("getStarted")}
                      </Button>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          )
        )}

        {/* ── STEP 2: Profile Form ── */}
        {step === 2 && (
          <div style={{ maxWidth: 640, margin: "0 auto" }}>
            <div className="step-card">
              <h5 className="step-title">Complete Your Profile</h5>
              {profileFetching ? (
                <div className="text-center py-4"><Spinner animation="border" variant="warning" /></div>
              ) : (
                <Form onSubmit={handleSaveProfile}>
                  {/* Photo */}
                  <div className="text-center mb-4">
                    <div style={{ position: "relative", display: "inline-block" }}>
                      {profilePreview
                        ? <Image src={profilePreview} roundedCircle style={{ width: 80, height: 80, objectFit: "cover", border: "3px solid #6B2C91" }} />
                        : <div style={{ width: 80, height: 80, borderRadius: "50%", background: "#f0e8ff", border: "3px dashed #6B2C91", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.6rem" }}>👤</div>
                      }
                      <label htmlFor="mem-photo" style={{ position: "absolute", bottom: 0, right: 0, background: "#6B2C91", color: "white", borderRadius: "50%", width: 24, height: 24, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: "0.7rem" }}>✏️</label>
                      <input id="mem-photo" type="file" accept="image/*" style={{ display: "none" }}
                        onChange={(e) => { const f = e.target.files[0]; if (f) { setP("photo", f); setProfilePreview(URL.createObjectURL(f)); } }} />
                    </div>
                  </div>
                  <Row className="g-3">
                    <Col md={6}><Form.Group><Form.Label>Full Name *</Form.Label><Form.Control value={profileForm.fullName} onChange={(e) => setP("fullName", e.target.value)} required /></Form.Group></Col>
                    <Col md={6}><Form.Group><Form.Label>Phone *</Form.Label><Form.Control value={profileForm.phone} onChange={(e) => setP("phone", e.target.value)} required /></Form.Group></Col>
                    <Col md={6}><Form.Group><Form.Label>Date of Birth *</Form.Label><Form.Control type="date" value={profileForm.dob} onChange={(e) => setP("dob", e.target.value)} required /></Form.Group></Col>
                    <Col md={6}><Form.Group><Form.Label>Father's Name *</Form.Label><Form.Control value={profileForm.fatherName} onChange={(e) => setP("fatherName", e.target.value)} required /></Form.Group></Col>
                    <Col md={6}><Form.Group><Form.Label>State *</Form.Label>
                      <Form.Select value={profileForm.state} onChange={(e) => setP("state", e.target.value)} required>
                        <option value="">Select State</option>
                        {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </Form.Select>
                    </Form.Group></Col>
                    <Col md={6}><Form.Group><Form.Label>City *</Form.Label><Form.Control value={profileForm.city} onChange={(e) => setP("city", e.target.value)} required /></Form.Group></Col>
                    <Col md={12}><Form.Group><Form.Label>Address *</Form.Label><Form.Control as="textarea" rows={2} value={profileForm.address} onChange={(e) => setP("address", e.target.value)} required /></Form.Group></Col>
                    <Col md={12}><Form.Group><Form.Label>Occupation</Form.Label><Form.Control value={profileForm.occupation} onChange={(e) => setP("occupation", e.target.value)} /></Form.Group></Col>
                  </Row>
                  <div className="d-flex gap-2 mt-4">
                    <Button variant="outline-secondary" onClick={() => setStep(1)}>← Back</Button>
                    <Button type="submit" disabled={profileLoading} style={{ background: "#6B2C91", border: "none", flex: 1 }}>
                      {profileLoading ? <Spinner size="sm" /> : "Save & Continue →"}
                    </Button>
                  </div>
                </Form>
              )}
            </div>
          </div>
        )}

        {/* ── STEP 3: Review Details + Order Summary ── */}
        {step === 3 && selectedPlan && (
          <div style={{ maxWidth: 680, margin: "0 auto" }}>
            <div className="step-card">
              <h5 className="step-title">Review & Order Summary</h5>
              <Row className="g-4">
                {/* Profile preview */}
                <Col md={7}>
                  <div className="fw-semibold mb-3" style={{ color: "#6B2C91", fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.05em" }}>Your Details</div>
                  <div className="d-flex align-items-center gap-3 mb-3">
                    {profilePreview
                      ? <Image src={profilePreview} roundedCircle style={{ width: 60, height: 60, objectFit: "cover", border: "2px solid #6B2C91", flexShrink: 0 }} />
                      : <div style={{ width: 60, height: 60, borderRadius: "50%", background: "#f0e8ff", border: "2px dashed #6B2C91", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.4rem", flexShrink: 0 }}>👤</div>
                    }
                    <div>
                      <div style={{ fontWeight: 700, fontSize: "1rem" }}>{profileForm.fullName}</div>
                      <div style={{ fontSize: "0.82rem", color: "#888" }}>{profileForm.city}, {profileForm.state}</div>
                    </div>
                  </div>
                  <table className="preview-table">
                    <tbody>
                      {[
                        ["Phone", profileForm.phone],
                        ["Date of Birth", profileForm.dob],
                        ["Father's Name", profileForm.fatherName],
                        ["Address", profileForm.address],
                        profileForm.occupation && ["Occupation", profileForm.occupation],
                      ].filter(Boolean).map(([k, v]) => (
                        <tr key={k}>
                          <td className="preview-label">{k}</td>
                          <td className="preview-value">{v}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Col>

                {/* Order summary */}
                <Col md={5}>
                  <div className="fw-semibold mb-3" style={{ color: "#6B2C91", fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.05em" }}>Order Summary</div>
                  <div className="order-summary">
                    <div className="order-row"><span>Plan</span><strong>{selectedPlan.name}</strong></div>
                    <div className="order-row"><span>Duration</span><strong>{durationLabel(selectedPlan)}</strong></div>
                    <div className="order-row order-total">
                      <span>Total</span>
                      <strong>₹{Math.round(Number(selectedPlan.price)).toLocaleString("en-IN")}</strong>
                    </div>
                  </div>
                  <p style={{ fontSize: "0.78rem", color: "#aaa", marginTop: 10 }}>
                    🔒 Secure payment via PhonePe
                  </p>
                </Col>
              </Row>

              <div className="d-flex gap-2 mt-4">
                <Button variant="outline-secondary" onClick={() => setStep(2)}>← Edit Profile</Button>
                <Button onClick={handlePay} disabled={paying} style={{ background: "#6B2C91", border: "none", flex: 1 }}>
                  {paying ? <><Spinner size="sm" className="me-2" />Redirecting…</> : "Proceed to Payment →"}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* ── STEP 4: Payment ── */}
        {step === 4 && selectedPlan && (
          <div style={{ maxWidth: 420, margin: "0 auto", textAlign: "center" }}>
            <div className="step-card">
              <div style={{ fontSize: "3rem", marginBottom: 12 }}>💳</div>
              <h5 className="step-title">Ready to Pay</h5>
              <p style={{ color: "#666", fontSize: "0.9rem", marginBottom: 20 }}>
                You will be redirected to PhonePe to complete your payment of{" "}
                <strong>₹{Math.round(Number(selectedPlan.price)).toLocaleString("en-IN")}</strong>{" "}
                for <strong>{selectedPlan.name}</strong>.
              </p>
              <Button
                onClick={handlePay}
                disabled={paying}
                style={{ background: "#6B2C91", border: "none", borderRadius: 30, padding: "12px 40px", fontWeight: 700, fontSize: "1rem", width: "100%" }}
              >
                {paying ? <><Spinner size="sm" className="me-2" />Redirecting…</> : "Pay Now →"}
              </Button>
              <Button variant="link" className="mt-2 d-block w-100" style={{ color: "#888", fontSize: "0.82rem" }} onClick={() => setStep(3)}>
                ← Back
              </Button>
            </div>
          </div>
        )}
      </Container>
    </div>
  );
}
