"use client";
import {
  Button,
  Input,
} from "@/components/ui";

import { useState } from "react";

interface GeneralDetailsFormProps {
  initialName: string;
  initialEmail: string;
  onUpdateSuccess: () => void;
  onError: (msg: string) => void;
}

export default function GeneralDetailsForm({
  initialName,
  initialEmail,
  onUpdateSuccess,
  onError,
}: GeneralDetailsFormProps) {
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("email", email);

      const res = await fetch("/api/profile", {
        method: "PATCH",
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        onUpdateSuccess();
      } else {
        onError(data.error || "Failed to update profile details.");
      }
    } catch {
      onError("An error occurred while saving profile info.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
      <div className="space-y-1">
        <h3 className="text-base font-semibold text-slate-900">Personal information</h3>
        <p className="text-xs text-slate-500 leading-relaxed">
          Update the details associated with your administrator account.
        </p>
      </div>

      <div className="md:col-span-2 space-y-5">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
            Full Name
          </label>
          <Input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="h-10 px-3.5 rounded-xl bg-slate-50/50 text-xs sm:text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
            Email Address
          </label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="h-10 px-3.5 rounded-xl bg-slate-50/50 text-xs sm:text-sm"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setName(initialName);
              setEmail(initialEmail);
            }}
            className="rounded-xl border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Discard changes
          </Button>
          <Button
            type="submit"
            isLoading={saving}
            className="rounded-xl bg-teal-600 hover:bg-teal-700 text-white shadow-xs cursor-pointer"
          >
            Save changes
          </Button>
        </div>
      </div>
    </form>
  );
}