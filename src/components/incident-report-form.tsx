"use client";

import { useState, type FormEvent } from "react";
import { AlertTriangle, Send, CheckCircle } from "lucide-react";
import { sanitizeInput, validateTextInput } from "@/utils/security";
import { useAuth } from "@/context/auth-context";
import { cn } from "@/utils";

interface IncidentFormData {
  title: string;
  description: string;
  severity: "low" | "medium" | "high" | "critical";
  zone: string;
}

interface FormErrors {
  title?: string;
  description?: string;
  zone?: string;
}

const ZONE_OPTIONS = [
  "Main Stand",
  "North Stand",
  "VIP Lounge",
  "Concourse A",
  "Concourse B",
  "Parking Level 1",
  "Player Tunnel",
  "Media Center",
] as const;

export function IncidentReportForm(): JSX.Element {
  const { user } = useAuth();
  const [formData, setFormData] = useState<IncidentFormData>({
    title: "",
    description: "",
    severity: "medium",
    zone: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    const titleResult = validateTextInput(formData.title, {
      minLength: 5,
      maxLength: 100,
      fieldName: "Title",
    });
    if (!titleResult.valid && titleResult.error) {
      newErrors.title = titleResult.error;
    }

    const descResult = validateTextInput(formData.description, {
      minLength: 10,
      maxLength: 1000,
      fieldName: "Description",
    });
    if (!descResult.valid && descResult.error) {
      newErrors.description = descResult.error;
    }

    if (!formData.zone) {
      newErrors.zone = "Zone is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: FormEvent): void => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitted(true);
    setTimeout(() => {
      setFormData({ title: "", description: "", severity: "medium", zone: "" });
      setSubmitted(false);
    }, 3000);
  };

  if (submitted) {
    return (
      <div className="bg-white/[0.06] backdrop-blur-2xl border border-white/10 rounded-2xl p-8 text-center shadow-glass">
        <CheckCircle className="h-12 w-12 text-stadium-emerald mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">Incident Reported</h3>
        <p className="text-sm text-white/40">
          Your report has been submitted and logged by {user?.name ?? "Unknown"}.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white/[0.06] backdrop-blur-2xl border border-white/10 rounded-2xl p-6 shadow-glass"
    >
      <div className="flex items-center gap-2 mb-5">
        <AlertTriangle className="h-5 w-5 text-stadium-amber" />
        <h3 className="text-lg font-semibold">Report Incident</h3>
      </div>

      <div className="space-y-4">
        {/* Title */}
        <div>
          <label htmlFor="incident-title" className="block text-xs font-medium text-white/50 mb-1.5">
            Title <span className="text-stadium-rose">*</span>
          </label>
          <input
            id="incident-title"
            type="text"
            value={formData.title}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, title: sanitizeInput(e.target.value) }))
            }
            className={cn(
              "w-full rounded-xl bg-white/5 border px-4 py-2.5 text-sm text-white placeholder-white/20",
              "focus:outline-none focus:ring-2 focus:ring-stadium-blue/50 transition-all",
              errors.title ? "border-stadium-rose/50" : "border-white/10"
            )}
            placeholder="Brief incident title..."
            maxLength={100}
            aria-invalid={!!errors.title}
            aria-describedby={errors.title ? "title-error" : undefined}
          />
          {errors.title && (
            <p id="title-error" className="text-xs text-stadium-rose mt-1" role="alert">
              {errors.title}
            </p>
          )}
        </div>

        {/* Severity */}
        <div>
          <label htmlFor="incident-severity" className="block text-xs font-medium text-white/50 mb-1.5">
            Severity
          </label>
          <select
            id="incident-severity"
            value={formData.severity}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                severity: e.target.value as IncidentFormData["severity"],
              }))
            }
            className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-stadium-blue/50 transition-all"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>

        {/* Zone */}
        <div>
          <label htmlFor="incident-zone" className="block text-xs font-medium text-white/50 mb-1.5">
            Zone <span className="text-stadium-rose">*</span>
          </label>
          <select
            id="incident-zone"
            value={formData.zone}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, zone: sanitizeInput(e.target.value) }))
            }
            className={cn(
              "w-full rounded-xl bg-white/5 border px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-stadium-blue/50 transition-all",
              errors.zone ? "border-stadium-rose/50" : "border-white/10"
            )}
            aria-invalid={!!errors.zone}
            aria-describedby={errors.zone ? "zone-error" : undefined}
          >
            <option value="">Select a zone...</option>
            {ZONE_OPTIONS.map((zone) => (
              <option key={zone} value={zone}>{zone}</option>
            ))}
          </select>
          {errors.zone && (
            <p id="zone-error" className="text-xs text-stadium-rose mt-1" role="alert">
              {errors.zone}
            </p>
          )}
        </div>

        {/* Description */}
        <div>
          <label htmlFor="incident-description" className="block text-xs font-medium text-white/50 mb-1.5">
            Description <span className="text-stadium-rose">*</span>
          </label>
          <textarea
            id="incident-description"
            value={formData.description}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, description: sanitizeInput(e.target.value) }))
            }
            rows={4}
            className={cn(
              "w-full rounded-xl bg-white/5 border px-4 py-2.5 text-sm text-white placeholder-white/20 resize-none",
              "focus:outline-none focus:ring-2 focus:ring-stadium-blue/50 transition-all",
              errors.description ? "border-stadium-rose/50" : "border-white/10"
            )}
            placeholder="Detailed incident description..."
            maxLength={1000}
            aria-invalid={!!errors.description}
            aria-describedby={errors.description ? "desc-error" : undefined}
          />
          {errors.description && (
            <p id="desc-error" className="text-xs text-stadium-rose mt-1" role="alert">
              {errors.description}
            </p>
          )}
          <p className="text-[10px] text-white/20 mt-1 text-right">
            {formData.description.length}/1000
          </p>
        </div>

        <button
          type="submit"
          className="flex items-center gap-2 w-full justify-center rounded-xl bg-gradient-to-r from-stadium-amber to-stadium-rose px-5 py-3 text-sm font-medium text-white shadow-glow hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-stadium-amber/50"
        >
          <Send className="h-4 w-4" />
          Submit Report
        </button>
      </div>
    </form>
  );
}
