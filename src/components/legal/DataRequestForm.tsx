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
      if (!json.reference || !json.lookup_token) {
        throw new Error('The request could not be tracked. Please contact the studio.');
      }
      const next = { reference: json.reference, token: json.lookup_token };
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setSubmission(next);
      setStatus('');
      reset();
      setNotice(
        `Request received. Your reference is ${json.reference}. Save the reference and the private status token shown below; the token is not emailed.`,
      );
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
    <form onSubmit={(event) => void onSubmit(event)} noValidate className="h-card p-6 md:p-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="email" className="h-label mb-2 block">
            Email <span aria-hidden="true" className="text-hearth-clay">*</span>
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            className="h-field"
            required
            aria-required
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'email-error' : undefined}
            {...register('email')}
          />
          {errors.email && (
            <p id="email-error" role="alert" className="mt-2 text-[0.8rem] text-hearth-danger">
              {errors.email.message}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="request_type" className="h-label mb-2 block">
            Request type <span aria-hidden="true" className="text-hearth-clay">*</span>
          </label>
          <select id="request_type" className="h-field" required aria-required {...register('request_type')}>
            {TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="mt-6">
        <label htmlFor="details" className="h-label mb-2 block">
          Details <span aria-hidden="true" className="text-hearth-clay">*</span>
        </label>
        <textarea
          id="details"
          rows={7}
          className="h-field min-h-[180px] resize-y"
          placeholder="Describe the request and include enough detail to identify the relevant information."
          required
          aria-required
          aria-invalid={Boolean(errors.details)}
          aria-describedby={errors.details ? 'details-error' : undefined}
          {...register('details')}
        />
        {errors.details && (
          <p id="details-error" role="alert" className="mt-2 text-[0.8rem] text-hearth-danger">
            {errors.details.message}
          </p>
        )}
      </div>
      {error && (
        <p role="alert" className="h-message h-message-danger mt-5">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="h-message h-message-success mt-5">
          {notice}
        </p>
      )}
      {submission && (
        <div className="mt-6 rounded-hearth-sm border border-hearth-line bg-hearth-deep p-4">
          <p className="h-label">Track this request</p>
          <p className="mt-3 text-sm text-hearth-ink-2">
            Reference: <span className="break-all font-medium text-hearth-ink">{submission.reference}</span>
          </p>
          <p className="mt-2 text-sm text-hearth-ink-2">
            Private status token: <span className="break-all font-medium text-hearth-ink">{submission.token}</span>
          </p>
          <p className="mt-2 text-[0.8rem] leading-relaxed text-hearth-muted-2">
            Keep this token private. It is required to check progress and is not included in the owner notification
            email.
          </p>
          <button
            type="button"
            onClick={() => void checkStatus()}
            className="h-btn h-btn-ghost h-btn-sm mt-3 -ml-3"
          >
            Check status
          </button>
          {status && (
            <p role="status" className="mt-3 text-sm text-hearth-ink-2">
              {status}
            </p>
          )}
        </div>
      )}
      <div className="mt-8 flex justify-end">
        <button type="submit" className="h-btn h-btn-primary" disabled={isSubmitting}>
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <ArrowRight className="h-4 w-4" aria-hidden />
          )}
          Submit request
        </button>
      </div>
    </form>
  );
}
