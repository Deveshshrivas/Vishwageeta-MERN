import { useState } from "react";
import { Form, Row, Col } from "react-bootstrap";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import CaptchaBox from "./CaptchaBox";
import { createAkshayNidhiOrderApi } from "../features/akshayNidhi/akshayNidhi.service";
import "./AkshayNidhiForm.scss";

const QUICK_AMOUNTS = [501, 1001, 2100, 5100, 11000, 21000];

export default function AkshayNidhiForm() {
  const [quickAmt, setQuickAmt] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [captchaValue, setCaptchaValue] = useState("");
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const [captchaError, setCaptchaError] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({ defaultValues: { amount: "" } });

  const amountVal = watch("amount");

  const pickQuick = (amt) => {
    setQuickAmt(amt);
    setValue("amount", amt, { shouldValidate: true });
  };

  const resetAll = () => {
    reset();
    setQuickAmt(null);
    setCaptchaValue("");
    setCaptchaResetKey((k) => k + 1);
    setCaptchaError("");
  };

  const onSubmit = async (data) => {
    if (captchaValue.length !== 6) {
      return setCaptchaError("Please enter valid captcha");
    }

    setSubmitting(true);
    setCaptchaError("");

    try {
      const res = await createAkshayNidhiOrderApi({ ...data, captcha: captchaValue });

      if (!res.success) throw new Error(res.message);

      resetAll();
      window.location.href = res.redirectUrl;

    } catch (err) {
      const msg = err?.response?.data?.message;

      if (msg?.toLowerCase().includes('captcha')) {
        setCaptchaError(msg);
      } else {
        toast.error("Something went wrong");
      }

      setCaptchaValue("");
      setCaptchaResetKey((k) => k + 1);
      setSubmitting(false);
    }
  };

  return (
    <div className="an-form-card">
      <div className="an-form-header">
        <h4>Akshay Nidhi Samarpan</h4>
      </div>
      <Form noValidate onSubmit={handleSubmit(onSubmit)}>

        {/* Quick Amount */}
        <div className="an-amounts">
          {QUICK_AMOUNTS.map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => pickQuick(amt)}
              className={quickAmt === amt ? "active" : ""}
            >
              ₹{amt}
            </button>
          ))}
        </div>

        {/* Amount */}
        <Form.Group className="mt-2">
          <Form.Control
            type="number"
            placeholder="Amount"
            isInvalid={!!errors.amount}
            {...register("amount", {
              required: "Amount is required",
              min: { value: 100, message: "Minimum ₹100" },
            })}
          />
          <Form.Control.Feedback type="invalid">
            {errors.amount?.message}
          </Form.Control.Feedback>
        </Form.Group>

        {/* Name & Mobile */}
        <Row className="mt-2">
          <Col>
            <Form.Group>
              <Form.Control
                placeholder="Name"
                isInvalid={!!errors.donorName}
                {...register("donorName", {
                  required: "Name is required",
                })}
              />
              <Form.Control.Feedback type="invalid">
                {errors.donorName?.message}
              </Form.Control.Feedback>
            </Form.Group>
          </Col>

          <Col>
            <Form.Group>
              <Form.Control
                placeholder="Mobile"
                isInvalid={!!errors.mobile}
                {...register("mobile", {
                  required: "Mobile is required",
                  pattern: {
                    value: /^[6-9]\d{9}$/,
                    message: "Enter valid 10-digit mobile",
                  },
                })}
              />
              <Form.Control.Feedback type="invalid">
                {errors.mobile?.message}
              </Form.Control.Feedback>
            </Form.Group>
          </Col>
        </Row>

        {/* PAN */}
        {Number(amountVal) > 2000 && (
          <Form.Group className="mt-2">
            <Form.Control
              placeholder="PAN (Required above ₹2,000)"
              maxLength={10}
              isInvalid={!!errors.panNumber}
              {...register("panNumber", {
                required: "PAN is required above ₹2,000",
                pattern: {
                  value: /^[A-Z]{5}[0-9]{4}[A-Z]$/,
                  message: "Invalid PAN format",
                },
              })}
              onChange={(e) =>
                setValue("panNumber", e.target.value.toUpperCase())
              }
            />
            <Form.Control.Feedback type="invalid">
              {errors.panNumber?.message}
            </Form.Control.Feedback>
          </Form.Group>
        )}

        {/* CAPTCHA */}
        <div className="mt-3">
          <CaptchaBox
            onChange={setCaptchaValue}
            resetKey={captchaResetKey}
          />
          {captchaError && (
            <div className="text-danger mt-1">{captchaError}</div>
          )}
        </div>

        {/* Submit */}
        <button type="submit" disabled={submitting}>
          {submitting ? "Processing..." : "Submit"}
        </button>

      </Form>
    </div>
  );
}