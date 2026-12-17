'use client';

import { useRef, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Loader2, Paperclip } from 'lucide-react';
import { useForm } from 'react-hook-form';
import type { z } from 'zod';
import { INQUIRY_SERVICE_GROUPS } from '@/lib/defaults';
import { hasAllowedAttachmentSignature, isAllowedAttachmentType } from '@/lib/file-validation';
import {
  CUSTOM_REQUIREMENT_MAX,
  CUSTOM_REQUIREMENT_MIN,
  OTHER_SERVICE,
  isCustomRequirementVisible,
  type InquiryRequestType,
} from '@/lib/inquiry-services';
import { inquirySchema } from '@/lib/validation';

type InquiryValues = z.input<typeof inquirySchema>;
type RequestMode = 'project' | 'consultation';
type SubmitStatus = 'idle' | 'success' | 'error';

function initialValues(
  service: string = '',
  customRequirement: string = '',
  requestType: InquiryRequestType = 'project',
): InquiryValues {
  return {
    request_type: requestType,
    full_name: '',
    email: '',
    service,
    custom_requirement: customRequirement,
    project_description: '',
    privacy_consent: false,
    website: '',
  };
}

function FieldMessage({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-2 text-[0.8rem] text-hearth-danger">
      {message}
    </p>
  );
}

export function ContactForm({
  initialService = '',
  initialCustomRequirement = '',
  initialRequestType = 'project',
}: {
  initialService?: string;
  initialCustomRequirement?: string;
  initialRequestType?: InquiryRequestType;
}) {
  const [mode, setMode] = useState<RequestMode>(initialRequestType);
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [apiError, setApiError] = useState('');
  const [inquiryId, setInquiryId] = useState('');
  const [uploadToken, setUploadToken] = useState('');
  const [attachment, setAttachment] = useState<File | null>(null);
  const [attachmentMessage, setAttachmentMessage] = useState('');
  const [attachmentBusy, setAttachmentBusy] = useState(false);
  const submitLock = useRef(false);
  const consultation = mode === 'consultation';

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    clearErrors,
    reset,
    setFocus,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<InquiryValues>({
    resolver: zodResolver(inquirySchema),
    defaultValues: initialValues(initialService, initialCustomRequirement, initialRequestType),
    mode: 'onBlur',
    // Registration order is not field order (the service select is registered
    // before the inputs below it), so React Hook Form's default focus target is
    // not reliable here. Focus the first invalid field explicitly instead.
    shouldFocusError: false,
  });

  const selectedService = watch('service');
  const customRequirementValue = watch('custom_requirement') ?? '';
  const showCustomRequirement = isCustomRequirementVisible(selectedService);

  function chooseMode(next: RequestMode) {
    setMode(next);
    setValue('request_type', next === 'consultation' ? 'consultation' : 'project', { shouldDirty: true });
    setStatus('idle');
    setApiError('');
  }

  const onSubmit = handleSubmit(
    async (values) => {
      // Two rapid clicks can both pass the render-time `isSubmitting` check
      // before React disables the button. A ref makes the guard synchronous so
      // an inquiry can never be posted twice.
      if (submitLock.current) return;
      submitLock.current = true;
      setStatus('idle');
      setApiError('');

      const payload = {
        request_type: values.request_type,
        full_name: values.full_name,
        email: values.email,
        service: values.service,
        custom_requirement: values.custom_requirement ?? '',
        project_description: values.project_description,
        privacy_consent: values.privacy_consent,
        website: values.website || '',
      };

      try {
        const response = await fetch('/api/inquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const body: unknown = await response.json().catch(() => null);
          const message =
            typeof body === 'object' && body !== null && 'error' in body && typeof body.error === 'string'
              ? body.error
              : 'The inquiry could not be submitted. Please try again.';
          setApiError(message);
          setStatus('error');
          return;
        }

        const result: unknown = await response.json().catch(() => null);
        const id =
          typeof result === 'object' && result !== null && 'id' in result && typeof result.id === 'string'
            ? result.id
            : '';
        const token =
          typeof result === 'object' &&
          result !== null &&
          'upload_token' in result &&
          typeof result.upload_token === 'string'
            ? result.upload_token
            : '';
        setInquiryId(id);
        setUploadToken(token);
        reset(initialValues(initialService, initialCustomRequirement, initialRequestType));
        setStatus('success');
      } catch {
        setApiError('The inquiry could not be submitted. Please check your connection and try again.');
        setStatus('error');
      } finally {
        submitLock.current = false;
      }
    },
    (invalidFields) => {
      // Move focus to the first invalid control so keyboard and screen-reader
      // users land on the field that needs attention. Use the form state rather
      // than querying the DOM, because error attributes commit asynchronously.
      const fieldOrder = [
        'full_name',
        'email',
        'service',
        'custom_requirement',
        'project_description',
        'privacy_consent',
      ] as const;
      const firstInvalid = fieldOrder.find((field) => invalidFields[field]);
      if (firstInvalid) setFocus(firstInvalid);
    },
  );

  async function uploadAttachment() {
    if (!attachment || !inquiryId || !uploadToken) return;
    if (!isAllowedAttachmentType(attachment.type) || attachment.size < 1 || attachment.size > 10485760) {
      setAttachmentMessage('Use a PDF, text or image file under 10 MB.');
      return;
    }
    if (!hasAllowedAttachmentSignature(new Uint8Array(await attachment.arrayBuffer()), attachment.type)) {
      setAttachmentMessage('The file contents do not match its file type.');
      return;
    }
    setAttachmentBusy(true);
    setAttachmentMessage('');
    try {
      const body = new FormData();
      body.set('inquiry_id', inquiryId);
      body.set('upload_token', uploadToken);
      body.set('file_name', attachment.name);
      body.set('mime_type', attachment.type);
      body.set('size_bytes', String(attachment.size));
      body.set('file', attachment);
      const response = await fetch('/api/inquiry-attachments', { method: 'POST', body });
      const result: { error?: string } = await response.json();
      if (!response.ok) throw new Error(result.error ?? 'The file could not be attached.');
      setAttachmentMessage('File attached to your inquiry.');
      setAttachment(null);
    } catch (err) {
      setAttachmentMessage(err instanceof Error ? err.message : 'The file could not be attached.');
    } finally {
      setAttachmentBusy(false);
    }
  }

  if (status === 'success') {
    return (
      <div className="h-card h-grain p-6 md:p-8" role="status">
        <p className="h-label">Submitted</p>
        <h3 className="mt-3 font-hearth-display text-2xl text-hearth-ink">Thank you. Your inquiry has been submitted.</h3>
        <p className="mt-4 text-sm leading-relaxed text-hearth-muted">
          {consultation
            ? 'Your consultation request has been received.'
            : 'Your project inquiry has been received.'}{' '}
          The studio has the details you provided.
        </p>
        {inquiryId && uploadToken && (
          <div className="mt-7 rounded-hearth-sm border border-hearth-line bg-hearth-deep p-5">
            <p className="h-label mb-3">Attach a file (optional)</p>
            <p className="mb-4 text-[0.8rem] leading-relaxed text-hearth-muted-2">
              PDF, text, CSV or image files up to 10 MB are stored privately with the inquiry.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="h-btn h-btn-secondary h-btn-sm cursor-pointer">
                <input
                  type="file"
                  className="sr-only"
                  accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.csv"
                  onChange={(event) => {
                    setAttachment(event.target.files?.[0] ?? null);
                    setAttachmentMessage('');
                  }}
                />
                <Paperclip className="h-3.5 w-3.5" aria-hidden />
                {attachment ? attachment.name : 'Choose file'}
              </label>
              <button
                type="button"
                className="h-btn h-btn-primary h-btn-sm"
                disabled={!attachment || attachmentBusy}
                onClick={() => void uploadAttachment()}
              >
                {attachmentBusy ? 'Attaching…' : 'Attach file'}
              </button>
            </div>
            {attachmentMessage && (
              <p role="status" className="mt-3 text-[0.8rem] text-hearth-warn">
                {attachmentMessage}
              </p>
            )}
          </div>
        )}
        <button
          type="button"
          className="h-btn h-btn-secondary mt-7"
          onClick={() => {
            reset(initialValues(initialService, initialCustomRequirement, initialRequestType));
            setInquiryId('');
            setUploadToken('');
            setAttachment(null);
            setAttachmentMessage('');
            setStatus('idle');
          }}
        >
          Send another inquiry
        </button>
      </div>
    );
  }

  const serviceField = register('service');
  const customRequirementField = register('custom_requirement');

  return (
    <form onSubmit={onSubmit} noValidate aria-busy={isSubmitting} className="h-card p-6 md:p-8">
      <div className="mb-8" role="group" aria-label="Request type">
        <p className="h-label mb-3">Request type</p>
        <div className="grid gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => chooseMode('project')}
            aria-pressed={!consultation}
            className={!consultation ? 'h-btn h-btn-primary w-full' : 'h-btn h-btn-secondary w-full'}
          >
            Project inquiry
          </button>
          <button
            type="button"
            onClick={() => chooseMode('consultation')}
            aria-pressed={consultation}
            className={consultation ? 'h-btn h-btn-primary w-full' : 'h-btn h-btn-secondary w-full'}
          >
            Consultation request
          </button>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-hearth-muted" aria-live="polite">
          {consultation
            ? 'Consultation requests are reviewed by the studio first; the conversation is then arranged by email or phone.'
            : 'Describe the project, the goal and the constraints you already know.'}
        </p>
      </div>

      <div className="mb-6 space-y-3">
        {isSubmitting && (
          <p role="status" className="h-message">
            Submitting your inquiry…
          </p>
        )}
        {status === 'error' && (
          <p role="alert" className="h-message h-message-danger">
            {apiError}
          </p>
        )}
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="full_name" className="h-label mb-2 block">
            Full name <span aria-hidden="true" className="text-hearth-clay">*</span>
          </label>
          <input
            id="full_name"
            type="text"
            autoComplete="name"
            placeholder="Your name"
            className="h-field"
            required
            aria-required
            aria-invalid={Boolean(errors.full_name)}
            aria-describedby={errors.full_name ? 'full_name-error' : undefined}
            {...register('full_name')}
          />
          <FieldMessage id="full_name-error" message={errors.full_name?.message} />
        </div>
        <div>
          <label htmlFor="email" className="h-label mb-2 block">
            Email address <span aria-hidden="true" className="text-hearth-clay">*</span>
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="h-field"
            required
            aria-required
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'email-error' : undefined}
            {...register('email')}
          />
          <FieldMessage id="email-error" message={errors.email?.message} />
        </div>
      </div>

      <div className="mt-6">
        <label htmlFor="service" className="h-label mb-2 block">
          Service required <span aria-hidden="true" className="text-hearth-clay">*</span>
        </label>
        <select
          id="service"
          className="h-field service-select"
          required
          aria-required
          aria-invalid={Boolean(errors.service)}
          aria-describedby={errors.service ? 'service-error' : 'service-hint'}
          defaultValue={initialService}
          {...serviceField}
          onChange={(event) => {
            serviceField.onChange(event);
            if (event.target.value !== OTHER_SERVICE && getValues('custom_requirement')) {
              setValue('custom_requirement', '', { shouldDirty: true });
              clearErrors('custom_requirement');
            }
            setStatus('idle');
            setApiError('');
          }}
        >
          <option value="">Select a service</option>
          {INQUIRY_SERVICE_GROUPS.map((group) => (
            <optgroup key={group.label} label={group.label}>
              {group.options.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <p id="service-hint" className="mt-2 text-[0.8rem] text-hearth-muted-2">
          Choose the closest match, or select Other to describe your requirement.
        </p>
        <FieldMessage id="service-error" message={errors.service?.message} />

        {showCustomRequirement && (
          <div className="service-other-field mt-4 rounded-hearth-sm border border-hearth-clay/30 bg-hearth-clay/5 p-4">
            <label htmlFor="custom_requirement" className="h-label mb-2 block text-hearth-clay-2">
              Please specify your requirement
            </label>
            <textarea
              id="custom_requirement"
              rows={3}
              maxLength={CUSTOM_REQUIREMENT_MAX}
              placeholder="Describe the service you need, e.g. Data Cleaning, Data Management, Full Stack Development..."
              className="h-field min-h-[96px] resize-y"
              required
              aria-required
              aria-invalid={Boolean(errors.custom_requirement)}
              aria-describedby={
                errors.custom_requirement
                  ? 'custom_requirement-hint custom_requirement-error'
                  : 'custom_requirement-hint'
              }
              defaultValue={initialCustomRequirement}
              {...customRequirementField}
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[0.8rem] text-hearth-muted-2">
              <p id="custom_requirement-hint">
                Minimum {CUSTOM_REQUIREMENT_MIN} characters. Maximum {CUSTOM_REQUIREMENT_MAX}.
              </p>
              <p className="tabular-nums" aria-live="polite">
                {customRequirementValue.length}/{CUSTOM_REQUIREMENT_MAX}
              </p>
            </div>
            <FieldMessage id="custom_requirement-error" message={errors.custom_requirement?.message} />
          </div>
        )}
      </div>

      <div className="mt-6">
        <label htmlFor="project_description" className="h-label mb-2 block">
          Tell us about your project <span aria-hidden="true" className="text-hearth-clay">*</span>
        </label>
        <textarea
          id="project_description"
          rows={6}
          placeholder="What would you like to build?"
          className="h-field min-h-[160px] resize-y"
          required
          aria-required
          aria-invalid={Boolean(errors.project_description)}
          aria-describedby={
            errors.project_description ? 'project_description-hint project_description-error' : 'project_description-hint'
          }
          {...register('project_description')}
        />
        <p id="project_description-hint" className="mt-2 text-[0.8rem] text-hearth-muted-2">
          Please include at least 20 characters.
        </p>
        <FieldMessage id="project_description-error" message={errors.project_description?.message} />
      </div>

      <div className="mt-6">
        <label htmlFor="privacy_consent" className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-hearth-ink-2">
          <input
            id="privacy_consent"
            type="checkbox"
            className="mt-1 h-4 w-4 shrink-0 accent-hearth-clay"
            required
            aria-required
            aria-invalid={Boolean(errors.privacy_consent)}
            aria-describedby={errors.privacy_consent ? 'privacy_consent-error' : undefined}
            {...register('privacy_consent')}
          />
          <span>
            I agree to the{' '}
            <a href="/privacy" className="h-link">
              Privacy Policy
            </a>
            . <span aria-hidden="true" className="text-hearth-clay">*</span>
          </span>
        </label>
        <FieldMessage id="privacy_consent-error" message={errors.privacy_consent?.message} />
      </div>

      <input {...register('website')} type="text" tabIndex={-1} aria-hidden="true" autoComplete="off" className="sr-only" />

      <div className="mt-8 flex flex-col gap-5 border-t border-hearth-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-sm text-[0.8rem] leading-relaxed text-hearth-muted-2">
          Share the essentials now; the studio will follow up if anything else is needed.
        </p>
        <button type="submit" disabled={isSubmitting} className="h-btn h-btn-primary shrink-0">
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              Submitting…
            </>
          ) : (
            <>
              Send inquiry
              <ArrowRight className="h-4 w-4" aria-hidden />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
