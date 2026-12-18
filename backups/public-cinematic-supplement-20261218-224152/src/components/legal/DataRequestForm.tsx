'use client';

import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import type { z } from 'zod';
import { dataRequestSchema } from '@/lib/validation';

type Values = z.infer<typeof dataRequestSchema>;
type Submission = { reference: string; token: string };
const STORAGE_KEY = 'veyra-data-request';
const TYPES = [
  { value: 'access', label: 'Access my information' },
  { value: 'correction', label: 'Correct my information' },
  { value: 'deletion', label: 'Delete my information' },
  { value: 'portability', label: 'Provide a portable copy' },
  { value: 'objection', label: 'Object to processing' },
] as const;

export function DataRequestForm() {
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [status, setStatus] = useState('');

  useEffect(() => {
    const stored = window.sessionStorage.getItem(STORAGE_KEY);
    if (!stored) return;
    try {
      const parsed = JSON.parse(stored) as Submission;
      if (parsed.reference && parsed.token) setSubmission(parsed);
    } catch {
      window.sessionStorage.removeItem(STORAGE_KEY);
    }
  }, []);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(dataRequestSchema),
    defaultValues: { email: '', request_type: 'access', details: '' },
    mode: 'onBlur',
  });

  const onSubmit = handleSubmit(async (values) => {
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/data-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const json: { error?: string; reference?: string; lookup_token?: string } = await response.json();
      if (!response.ok) throw new Error(json.error ?? 'The request could not be submitted.');
      if (!json.reference || !json.lookup_token) throw new Error('The request could not be tracked. Please contact the studio.');
      const next = { reference: json.reference, token: json.lookup_token };
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setSubmission(next);
      setStatus('');
      reset();
      setNotice(`Request received. Your reference is ${json.reference}. Save the reference and the private status token shown below; the token is not emailed.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The request could not be submitted.');
    }
  });

  async function checkStatus() {
    if (!submission) return;
    setError('');
    setStatus('');
    try {
      const response = await fetch('/api/data-requests/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reference: submission.reference, token: submission.token }),
      });
      const json: { error?: string; data?: { status?: string; updated_at?: string } } = await response.json();
      if (!response.ok) throw new Error(json.error ?? 'The request status could not be loaded.');
      const updated = json.data?.updated_at ? new Date(json.data.updated_at).toLocaleString() : 'not available';
      setStatus(`Status: ${json.data?.status ?? 'unknown'}. Last updated: ${updated}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The request status could not be loaded.');
    }
  }

  return (
    <form onSubmit={(event) => void onSubmit(event)} noValidate className="border border-[color:var(--line)] bg-obsidian p-6 md:p-9">
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="email" className="field-label">Email <span aria-hidden="true" className="text-ember-300">*</span></label>
          <input id="email" type="email" autoComplete="email" className="field" required aria-required aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} {...register('email')} />
          {errors.email && <p id="email-error" role="alert" className="mt-2 text-xs text-rose-300">{errors.email.message}</p>}
        </div>
        <div>
          <label htmlFor="request_type" className="field-label">Request type <span aria-hidden="true" className="text-ember-300">*</span></label>
          <select id="request_type" className="field" required aria-required {...register('request_type')}>
            {TYPES.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
          </select>
        </div>
      </div>
      <div className="mt-6">
        <label htmlFor="details" className="field-label">Details <span aria-hidden="true" className="text-ember-300">*</span></label>
        <textarea id="details" rows={7} className="field min-h-[180px] resize-y" placeholder="Describe the request and include enough detail to identify the relevant information." required aria-required aria-invalid={Boolean(errors.details)} aria-describedby={errors.details ? 'details-error' : undefined} {...register('details')} />
        {errors.details && <p id="details-error" role="alert" className="mt-2 text-xs text-rose-300">{errors.details.message}</p>}
      </div>
      {error && <p role="alert" className="mt-5 text-sm text-rose-300">{error}</p>}
      {notice && <p role="status" className="mt-5 text-sm text-emerald-300">{notice}</p>}
      {submission && (
        <div className="mt-6 rounded-[2px] border border-[color:var(--line)] bg-bone/[0.04] p-4">
          <p className="text-xs uppercase tracking-[0.14em] text-mercury-500">Track this request</p>
          <p className="mt-2 text-sm text-mercury-300">Reference: <span className="font-mono text-bone">{submission.reference}</span></p>
          <p className="mt-2 text-sm text-mercury-300">Private status token: <span className="break-all font-mono text-bone">{submission.token}</span></p>
          <p className="mt-2 text-xs text-mercury-500">Keep this token private. It is required to check progress and is not included in the owner notification email.</p>
          <button type="button" onClick={() => void checkStatus()} className="mt-3 text-sm text-ember-300 hover:text-bone">Check status</button>
          {status && <p role="status" className="mt-3 text-sm text-mercury-300">{status}</p>}
        </div>
      )}
      <div className="mt-8 flex justify-end">
        <button type="submit" className="btn-primary" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <ArrowRight className="h-4 w-4" aria-hidden />}
          Submit request
        </button>
      </div>
    </form>
  );
}
