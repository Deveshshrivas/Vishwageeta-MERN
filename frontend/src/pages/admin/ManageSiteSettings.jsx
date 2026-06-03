import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useForm, Controller } from "react-hook-form";
import { Tab, Nav, Form, Row, Col, Button } from "react-bootstrap";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { FiSave, FiRefreshCw } from "react-icons/fi";
import { FaFacebookF, FaTwitter, FaInstagram, FaYoutube, FaLinkedinIn } from "react-icons/fa";
import { MdPhone, MdEmail, MdLocationOn, MdAccessTime, MdMap } from "react-icons/md";
import { toast } from "react-toastify";
import { fetchSiteSettings, saveSiteSettings } from "../../features/siteSettings/siteSettings.slice";

const QUILL_MODULES = {
  toolbar: [
    [{ header: [2, 3, false] }],
    ["bold", "italic", "underline"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["link"], ["clean"],
  ],
};

const SOCIAL_FIELDS = [
  { key: "social_facebook", label: "Facebook", icon: <FaFacebookF /> },
  { key: "social_twitter", label: "Twitter / X", icon: <FaTwitter /> },
  { key: "social_instagram", label: "Instagram", icon: <FaInstagram /> },
  { key: "social_youtube", label: "YouTube", icon: <FaYoutube /> },
  { key: "social_linkedin", label: "LinkedIn", icon: <FaLinkedinIn /> },
];

const EMPTY = {
  privacyContent: "", privacyUpdated: "",
  termsContent: "", termsUpdated: "",
  contactPhone: "", contactPhone2: "",
  contactEmail: "", contactEmail2: "",
  contactAddress: "", contactHours: "", contactMapUrl: "",
  social_facebook: "", social_twitter: "", social_instagram: "",
  social_youtube: "", social_linkedin: "",
};

export default function ManageSiteSettings() {
  const dispatch = useDispatch();
  const { data, status, saving } = useSelector((s) => s.siteSettings);

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm({ defaultValues: EMPTY });

  useEffect(() => {
    if (!data) dispatch(fetchSiteSettings());
  }, [dispatch, data]);

  useEffect(() => {
    if (data) reset({ ...EMPTY, ...data });
  }, [data, reset]);

  const onSubmit = async (values) => {
    const result = await dispatch(saveSiteSettings(values));
    if (result.meta.requestStatus === "fulfilled") {
      toast.success("Settings saved");
    } else {
      toast.error("Failed to save");
    }
  };

  const SaveBtn = () => (
    <Button type="submit" className="btn-admin-primary d-flex align-items-center gap-2" size="sm" disabled={saving}>
      <FiSave size={13} /> {saving ? "Saving…" : "Save Changes"}
    </Button>
  );

  if (status === "loading") return <div className="text-center py-5 text-muted">Loading…</div>;

  return (
    <Form onSubmit={handleSubmit(onSubmit)}>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Site Settings</h1>
          <p className="admin-page-subtitle">Manage Privacy Policy, Terms, Contact &amp; Social Links</p>
        </div>
        <div className="d-flex gap-2">
          <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => dispatch(fetchSiteSettings())} title="Refresh">
            <FiRefreshCw size={14} />
          </button>
          <SaveBtn />
        </div>
      </div>

      <Tab.Container defaultActiveKey="contact">
        <div className="admin-card mb-3">
          <Nav variant="tabs" className="px-3 pt-2">
            <Nav.Item><Nav.Link eventKey="contact">Contact Info</Nav.Link></Nav.Item>
            <Nav.Item><Nav.Link eventKey="social">Social Media</Nav.Link></Nav.Item>
            <Nav.Item><Nav.Link eventKey="privacy">Privacy Policy</Nav.Link></Nav.Item>
            <Nav.Item><Nav.Link eventKey="terms">Terms &amp; Conditions</Nav.Link></Nav.Item>
          </Nav>
        </div>

        <Tab.Content>

          {/* ── Contact Info ── */}
          <Tab.Pane eventKey="contact">
            <div className="admin-card">
              <div className="admin-card-header d-flex justify-content-between align-items-center">
                <h6 className="mb-0">Contact Information</h6>
                <SaveBtn />
              </div>
              <div className="admin-card-body">
                <p className="text-muted small mb-4">
                  These details appear on the public <strong>Contact</strong> page — address card, phone card, email card, and the map embed.
                </p>
                <Row className="g-3">
                  {/* Phone */}
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label className="d-flex align-items-center gap-2">
                        <MdPhone /> Primary Phone
                      </Form.Label>
                      <Form.Control
                        {...register("contactPhone")}
                        placeholder="+91 123-456-7890"
                        isInvalid={!!errors.contactPhone}
                      />
                      <Form.Control.Feedback type="invalid">{errors.contactPhone?.message}</Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label className="d-flex align-items-center gap-2">
                        <MdPhone /> Secondary Phone <span className="text-muted fw-normal">(optional)</span>
                      </Form.Label>
                      <Form.Control
                        {...register("contactPhone2")}
                        placeholder="+91 987-654-3210"
                      />
                    </Form.Group>
                  </Col>

                  {/* Email */}
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label className="d-flex align-items-center gap-2">
                        <MdEmail /> Primary Email
                      </Form.Label>
                      <Form.Control
                        type="email"
                        {...register("contactEmail")}
                        placeholder="info@newvishwageeta.org"
                        isInvalid={!!errors.contactEmail}
                      />
                      <Form.Control.Feedback type="invalid">{errors.contactEmail?.message}</Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label className="d-flex align-items-center gap-2">
                        <MdEmail /> Secondary Email <span className="text-muted fw-normal">(optional)</span>
                      </Form.Label>
                      <Form.Control
                        type="email"
                        {...register("contactEmail2")}
                        placeholder="support@newvishwageeta.org"
                      />
                    </Form.Group>
                  </Col>

                  {/* Address */}
                  <Col xs={12}>
                    <Form.Group>
                      <Form.Label className="d-flex align-items-center gap-2">
                        <MdLocationOn /> Address
                      </Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={2}
                        {...register("contactAddress")}
                        placeholder="Full address shown on the contact page address card"
                      />
                    </Form.Group>
                  </Col>

                  {/* Hours */}
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label className="d-flex align-items-center gap-2">
                        <MdAccessTime /> Office Hours
                      </Form.Label>
                      <Form.Control
                        {...register("contactHours")}
                        placeholder="Mon – Sat: 9:00 AM – 6:00 PM"
                      />
                    </Form.Group>
                  </Col>

                  {/* Map URL */}
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label className="d-flex align-items-center gap-2">
                        <MdMap /> Google Maps URL
                      </Form.Label>
                      <Form.Control
                        {...register("contactMapUrl")}
                        placeholder="https://maps.google.com/maps?q=..."
                      />
                      <Form.Text className="text-muted">
                        Used to embed the map on the contact page. Paste a Google Maps share link.
                      </Form.Text>
                    </Form.Group>
                  </Col>
                </Row>
              </div>
            </div>
          </Tab.Pane>

          {/* ── Social Media ── */}
          <Tab.Pane eventKey="social">
            <div className="admin-card">
              <div className="admin-card-header d-flex justify-content-between align-items-center">
                <h6 className="mb-0">Social Media Links</h6>
                <SaveBtn />
              </div>
              <div className="admin-card-body">
                <p className="text-muted small mb-3">These links appear in the navbar topbar, footer, and contact page sidebar. Leave blank to hide.</p>
                <Row className="g-3">
                  {SOCIAL_FIELDS.map(({ key, label, icon }) => (
                    <Col md={6} key={key}>
                      <Form.Group>
                        <Form.Label className="d-flex align-items-center gap-2">
                          {icon} {label}
                        </Form.Label>
                        <Form.Control
                          {...register(key)}
                          placeholder={`https://${label.toLowerCase().replace(" / x", "")}.com/yourprofile`}
                        />
                      </Form.Group>
                    </Col>
                  ))}
                </Row>
              </div>
            </div>
          </Tab.Pane>

          {/* ── Privacy Policy ── */}
          <Tab.Pane eventKey="privacy">
            <div className="admin-card">
              <div className="admin-card-header d-flex justify-content-between align-items-center">
                <h6 className="mb-0">Privacy Policy Content</h6>
                <SaveBtn />
              </div>
              <div className="admin-card-body">
                <Row className="g-3">
                  <Col md={4}>
                    <Form.Group>
                      <Form.Label>Last Updated</Form.Label>
                      <Form.Control {...register("privacyUpdated")} placeholder="e.g. March 2025" />
                    </Form.Group>
                  </Col>
                  <Col xs={12}>
                    <Form.Label>Content</Form.Label>
                    <Controller
                      name="privacyContent"
                      control={control}
                      render={({ field }) => (
                        <ReactQuill
                          theme="snow"
                          value={field.value}
                          onChange={field.onChange}
                          modules={QUILL_MODULES}
                          className="quill-editor-lg"
                        />
                      )}
                    />
                  </Col>
                </Row>
              </div>
            </div>
          </Tab.Pane>

          {/* ── Terms & Conditions ── */}
          <Tab.Pane eventKey="terms">
            <div className="admin-card">
              <div className="admin-card-header d-flex justify-content-between align-items-center">
                <h6 className="mb-0">Terms &amp; Conditions Content</h6>
                <SaveBtn />
              </div>
              <div className="admin-card-body">
                <Row className="g-3">
                  <Col md={4}>
                    <Form.Group>
                      <Form.Label>Last Updated</Form.Label>
                      <Form.Control {...register("termsUpdated")} placeholder="e.g. March 2025" />
                    </Form.Group>
                  </Col>
                  <Col xs={12}>
                    <Form.Label>Content</Form.Label>
                    <Controller
                      name="termsContent"
                      control={control}
                      render={({ field }) => (
                        <ReactQuill
                          theme="snow"
                          value={field.value}
                          onChange={field.onChange}
                          modules={QUILL_MODULES}
                          className="quill-editor-lg"
                        />
                      )}
                    />
                  </Col>
                </Row>
              </div>
            </div>
          </Tab.Pane>

        </Tab.Content>
      </Tab.Container>
    </Form>
  );
}
