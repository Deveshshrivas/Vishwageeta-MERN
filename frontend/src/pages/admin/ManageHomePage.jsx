import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { Row, Col, Card, Button, Form, Tab, Nav } from "react-bootstrap";
import { toast } from "react-toastify";
import {
  FaPlus, FaTrash, FaSave, FaUpload,
  FaImages, FaNewspaper, FaQuestionCircle, FaSyncAlt,
} from "react-icons/fa";
import { fetchHomeContent, saveSection, updateLocalSection } from "../../features/home/home.slice";
import { uploadHomeImageApi } from "../../features/home/home.service";
import { getFileUrl } from "../../utils/api";

const MAX_SLIDES = 5;
const MAX_TICKER = 10;


function ImageUpload({ value, onChange, label = "Image" }) {
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadHomeImageApi(file);
      onChange(url);
      toast.success("Image uploaded");
    } catch {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="mb-3">
      <Form.Label className="fw-semibold">{label}</Form.Label>
      <div className="d-flex align-items-center gap-2 flex-wrap">
        {value && (
          <img src={getFileUrl(value)} alt="preview" className="rounded border" style={{ height: 56, objectFit: "cover" }} />
        )}
        <Button as="label" variant="outline-secondary" size="sm" className="d-flex align-items-center gap-1 cursor-pointer">
          <FaUpload size={11} /> {uploading ? "Uploading..." : "Upload"}
          <input type="file" accept="image/*" className="d-none" onChange={handleFile} disabled={uploading} />
        </Button>
        <Form.Control
          size="sm"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="or paste image URL"
          className="w-auto flex-grow-1"
        />
      </div>
    </div>
  );
}

// ── Slider form ───────────────────────────────────────────────────────────────
function SliderForm({ defaultValues }) {
  const dispatch = useDispatch();
  const saving = useSelector((s) => s.home.savingSection.slider);
  const { control, handleSubmit, register, formState: { errors } } = useForm({ defaultValues });
  const { fields, append, remove } = useFieldArray({ control, name: "slides" });

  const onSubmit = (values) => {
    dispatch(saveSection({ section: "slider", payload: values }))
      .then((result) => {
        if (saveSection.fulfilled.match(result)) {
          dispatch(updateLocalSection({ section: "slider", value: values }));
          toast.success("Slider saved");
        } else {
          toast.error(`Save failed: ${result.payload?.message || "Unknown error"}`);
        }
      });
  };

  return (
    <Form onSubmit={handleSubmit(onSubmit)}>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h5 className="fw-bold mb-0">Hero Slider Slides</h5>
          <p className="text-muted small mb-0">Maximum {MAX_SLIDES} slides allowed.</p>
        </div>
        <Button size="sm" variant="outline-success" type="button" disabled={fields.length >= MAX_SLIDES}
          onClick={() => append({ title: "", subtitle: "", backgroundImage: "" })}>
          <FaPlus size={11} className="me-1" /> Add Slide
        </Button>
      </div>

      {fields.length >= MAX_SLIDES && (
        <div className="alert alert-warning py-2 small">Maximum {MAX_SLIDES} slides reached.</div>
      )}

      {fields.map((field, i) => (
        <Card key={field.id} className="mb-3 border">
          <Card.Body>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="fw-semibold text-secondary">Slide {i + 1}</span>
              <Button size="sm" variant="outline-danger" type="button" onClick={() => remove(i)}>
                <FaTrash size={11} />
              </Button>
            </div>
            <Row className="g-3">
              <Col md={6}>
                <Form.Label className="fw-semibold small">Title</Form.Label>
                <Form.Control
                  {...register(`slides.${i}.title`, { required: "Title is required" })}
                  isInvalid={!!errors.slides?.[i]?.title}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.slides?.[i]?.title?.message}
                </Form.Control.Feedback>
              </Col>
              <Col md={6}>
                <Form.Label className="fw-semibold small">Subtitle</Form.Label>
                <Form.Control {...register(`slides.${i}.subtitle`)} />
              </Col>
              <Col md={12}>
                <Controller
                  control={control}
                  name={`slides.${i}.backgroundImage`}
                  render={({ field: f }) => (
                    <ImageUpload label="Background Image" value={f.value} onChange={f.onChange} />
                  )}
                />
              </Col>
            </Row>
          </Card.Body>
        </Card>
      ))}

      <Button type="submit" size="sm" variant="primary" disabled={saving} className="d-flex align-items-center gap-2">
        <FaSave size={12} /> {saving ? "Saving..." : "Save Section"}
      </Button>
    </Form>
  );
}

// ── Ticker form ───────────────────────────────────────────────────────────────
function TickerForm({ defaultValues }) {
  const dispatch = useDispatch();
  const saving = useSelector((s) => s.home.savingSection.ticker);
  const { control, handleSubmit, register, formState: { errors } } = useForm({ defaultValues });
  const { fields, append, remove } = useFieldArray({ control, name: "items" });

  const onSubmit = (values) => {
    dispatch(saveSection({ section: "ticker", payload: values }))
      .then((result) => {
        if (saveSection.fulfilled.match(result)) {
          dispatch(updateLocalSection({ section: "ticker", value: values }));
          toast.success("Ticker saved");
        } else {
          toast.error(`Save failed: ${result.payload?.message || "Unknown error"}`);
        }
      });
  };

  return (
    <Form onSubmit={handleSubmit(onSubmit)}>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h5 className="fw-bold mb-0">News Ticker Items</h5>
          <p className="text-muted small mb-0">Maximum {MAX_TICKER} items. Each item can have an optional link.</p>
        </div>
        <Button size="sm" variant="outline-success" type="button" disabled={fields.length >= MAX_TICKER}
          onClick={() => append({ text: "", link: "" })}>
          <FaPlus size={11} className="me-1" /> Add Item
        </Button>
      </div>

      {fields.length >= MAX_TICKER && (
        <div className="alert alert-warning py-2 small">Maximum {MAX_TICKER} ticker items reached.</div>
      )}

      {fields.map((field, i) => (
        <Card key={field.id} className="mb-2 border">
          <Card.Body className="py-2">
            <Row className="g-2 align-items-center">
              <Col md={6}>
                <Form.Label className="fw-semibold small mb-1">Text</Form.Label>
                <Form.Control
                  size="sm"
                  {...register(`items.${i}.text`, { required: "Text is required" })}
                  isInvalid={!!errors.items?.[i]?.text}
                  placeholder={`Ticker item ${i + 1}`}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.items?.[i]?.text?.message}
                </Form.Control.Feedback>
              </Col>
              <Col md={5}>
                <Form.Label className="fw-semibold small mb-1">Link (optional)</Form.Label>
                <Form.Control size="sm" {...register(`items.${i}.link`)} placeholder="/page or https://..." />
              </Col>
              <Col md={1} className="d-flex align-items-end">
                <Button size="sm" variant="outline-danger" type="button" onClick={() => remove(i)}>
                  <FaTrash size={11} />
                </Button>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      ))}

      <div className="mt-3">
        <Button type="submit" size="sm" variant="primary" disabled={saving} className="d-flex align-items-center gap-2">
          <FaSave size={12} /> {saving ? "Saving..." : "Save Section"}
        </Button>
      </div>
    </Form>
  );
}

// ── FAQ form ──────────────────────────────────────────────────────────────────
function FaqForm({ defaultValues }) {
  const dispatch = useDispatch();
  const saving = useSelector((s) => s.home.savingSection.faq);
  const { control, handleSubmit, register, formState: { errors } } = useForm({ defaultValues });
  const { fields, append, remove } = useFieldArray({ control, name: "items" });

  const onSubmit = (values) => {
    dispatch(saveSection({ section: "faq", payload: values }))
      .then((result) => {
        if (saveSection.fulfilled.match(result)) {
          dispatch(updateLocalSection({ section: "faq", value: values }));
          toast.success("FAQ saved");
        } else {
          toast.error(`Save failed: ${result.payload?.message || "Unknown error"}`);
        }
      });
  };

  return (
    <Form onSubmit={handleSubmit(onSubmit)}>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h5 className="fw-bold mb-0">FAQ Section</h5>
          <p className="text-muted small mb-0">Add or remove questions below.</p>
        </div>
        <Button size="sm" variant="outline-success" type="button" onClick={() => append({ question: "", answer: "" })}>
          <FaPlus size={11} className="me-1" /> Add FAQ
        </Button>
      </div>

      {fields.map((field, i) => (
        <Card key={field.id} className="mb-3 border">
          <Card.Body>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="fw-semibold text-secondary">FAQ {i + 1}</span>
              <Button size="sm" variant="outline-danger" type="button" onClick={() => remove(i)}>
                <FaTrash size={11} />
              </Button>
            </div>
            <Form.Group className="mb-2">
              <Form.Label className="fw-semibold small">Question</Form.Label>
              <Form.Control
                {...register(`items.${i}.question`, { required: "Question is required" })}
                isInvalid={!!errors.items?.[i]?.question}
              />
              <Form.Control.Feedback type="invalid">
                {errors.items?.[i]?.question?.message}
              </Form.Control.Feedback>
            </Form.Group>
            <Form.Group>
              <Form.Label className="fw-semibold small">Answer</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                {...register(`items.${i}.answer`, { required: "Answer is required" })}
                isInvalid={!!errors.items?.[i]?.answer}
              />
              <Form.Control.Feedback type="invalid">
                {errors.items?.[i]?.answer?.message}
              </Form.Control.Feedback>
            </Form.Group>
          </Card.Body>
        </Card>
      ))}

      <Button type="submit" size="sm" variant="primary" disabled={saving} className="d-flex align-items-center gap-2">
        <FaSave size={12} /> {saving ? "Saving..." : "Save Section"}
      </Button>
    </Form>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
function ManageHomePage() {
  const dispatch = useDispatch();
  const { data, status } = useSelector((state) => state.home);

  useEffect(() => {
    if (status === "idle") dispatch(fetchHomeContent());
  }, [dispatch, status]);

  const handleRefresh = () => dispatch(fetchHomeContent());

  if (status === "loading" && Object.keys(data).length === 0)
    return <div className="text-center py-5"><div className="spinner-border" /></div>;

  return (
    <Tab.Container defaultActiveKey="slider">
      <Card className="border-0 shadow-sm rounded-3 overflow-hidden">
        <div className="d-flex justify-content-between align-items-center px-3 pt-2">
          <Nav variant="tabs" className="bg-light border-bottom flex-wrap flex-grow-1">
            {[
              ["slider", <><FaImages size={13} className="me-1" /> Slider</>],
              ["ticker", <><FaNewspaper size={13} className="me-1" /> News Ticker</>],
              ["faq", <><FaQuestionCircle size={13} className="me-1" /> FAQ</>],
            ].map(([key, label]) => (
              <Nav.Item key={key}>
                <Nav.Link eventKey={key} className="fw-semibold small py-3 px-3">{label}</Nav.Link>
              </Nav.Item>
            ))}
          </Nav>
          <Button variant="outline-secondary" size="sm" className="ms-3 d-flex align-items-center gap-1" onClick={handleRefresh}>
            <FaSyncAlt size={12} /> Refresh
          </Button>
        </div>

        <Tab.Content className="p-4">
          <Tab.Pane eventKey="slider">
            <SliderForm key={status} defaultValues={{ slides: data.slider?.slides || [] }} />
          </Tab.Pane>
          <Tab.Pane eventKey="ticker">
            <TickerForm key={status} defaultValues={{ items: (data.ticker?.items || []).map((i) => typeof i === "string" ? { text: i, link: "" } : i) }} />
          </Tab.Pane>
          <Tab.Pane eventKey="faq">
            <FaqForm key={status} defaultValues={{ items: data.faq?.items || [] }} />
          </Tab.Pane>
        </Tab.Content>
      </Card>
    </Tab.Container>
  );
}

export default ManageHomePage;
