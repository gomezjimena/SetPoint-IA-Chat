"use client";

import { useState } from "react";
import { RotateCcw, Save } from "lucide-react";
import { ConfirmDialog } from "@/components/chat/confirm-dialog";
import { useAdminData } from "@/components/admin/use-admin-data";
import { adminApi, handleAdminError, type AssistantSettings } from "@/lib/admin-client";
import { buttonClass, inputClass } from "@/components/form-styles";

type Fields = { name: string; systemPrompt: string; temperature: number };

const toFields = (s: AssistantSettings): Fields => ({
  name: s.name,
  systemPrompt: s.systemPrompt,
  temperature: s.temperature,
});

const fetchSettings = () => adminApi.getSettings().then((r) => r.settings);

function SettingsForm({ initial }: { initial: AssistantSettings }) {
  const [fields, setFields] = useState<Fields>(() => toFields(initial));
  const [saved, setSaved] = useState<Fields>(() => toFields(initial));
  const [updatedAt, setUpdatedAt] = useState(initial.updatedAt);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const dirty =
    fields.name !== saved.name ||
    fields.systemPrompt !== saved.systemPrompt ||
    fields.temperature !== saved.temperature;

  function apply(s: AssistantSettings) {
    const f = toFields(s);
    setFields(f);
    setSaved(f);
    setUpdatedAt(s.updatedAt);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (fields.systemPrompt.trim().length < 50) {
      setError("El System Prompt debe tener al menos 50 caracteres.");
      return;
    }
    setSaving(true);
    try {
      const res = await adminApi.saveSettings(fields);
      apply(res.settings);
      setNotice("Cambios guardados. El asistente ya usa esta configuración.");
    } catch (err) {
      setError(handleAdminError(err));
    } finally {
      setSaving(false);
    }
  }

  async function reset() {
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const res = await adminApi.resetSettings();
      apply(res.settings);
      setNotice("Se restauró la configuración original.");
    } catch (err) {
      setError(handleAdminError(err));
    } finally {
      setSaving(false);
      setConfirmReset(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <label className="block text-sm font-medium">
        Nombre del asistente
        <input
          value={fields.name}
          maxLength={60}
          onChange={(e) => setFields({ ...fields, name: e.target.value })}
          className={inputClass}
        />
      </label>

      <label className="block text-sm font-medium">
        Temperatura: <span className="tabular-nums">{fields.temperature.toFixed(1)}</span>
        <input
          type="range"
          min={0}
          max={2}
          step={0.1}
          value={fields.temperature}
          onChange={(e) => setFields({ ...fields, temperature: Number(e.target.value) })}
          className="mt-2 w-full accent-[var(--accent)]"
        />
        <span className="mt-1 block text-xs font-normal text-muted">
          Más baja: respuestas más precisas y estables. Más alta: más variadas y creativas.
        </span>
      </label>

      <label className="block text-sm font-medium">
        System Prompt
        <textarea
          value={fields.systemPrompt}
          rows={16}
          maxLength={8000}
          onChange={(e) => setFields({ ...fields, systemPrompt: e.target.value })}
          className={`${inputClass} font-mono text-sm leading-relaxed`}
        />
        <span className="mt-1 block text-xs font-normal text-muted">
          {fields.systemPrompt.length} / 8000 caracteres
          {` · Última actualización: ${new Date(updatedAt).toLocaleString("es-CO")}`}
        </span>
      </label>

      {error && (
        <p role="alert" className="rounded-xl border border-red-400/50 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          <strong>Pelota fuera.</strong> {error}
        </p>
      )}
      {notice && (
        <p role="status" className="rounded-xl border border-border bg-surface-2 px-4 py-3 text-sm">
          {notice}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={saving || !dirty} className={`${buttonClass} inline-flex w-auto items-center gap-2`}>
          <Save className="size-4" /> {saving ? "Guardando…" : "Guardar cambios"}
        </button>
        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-6 py-3 font-semibold transition hover:bg-surface-2 disabled:opacity-60"
        >
          <RotateCcw className="size-4" /> Restaurar original
        </button>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="¿Restaurar el asistente original?"
        description="Se reemplazarán el nombre, el System Prompt y la temperatura por los valores originales del proyecto. Tus cambios se perderán."
        confirmLabel="Restaurar"
        variant="primary"
        loading={saving}
        onConfirm={reset}
        onCancel={() => setConfirmReset(false)}
      />
    </form>
  );
}

export function SettingsPanel() {
  const { data, error, loading } = useAdminData(fetchSettings);

  if (loading && !data) return <p className="text-muted">Cargando configuración…</p>;

  if (!data) {
    return (
      <p role="alert" className="rounded-xl border border-red-400/50 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
        <strong>Pelota fuera.</strong> {error ?? "No se pudo cargar la configuración."}
      </p>
    );
  }

  return <SettingsForm initial={data} />;
}