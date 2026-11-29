import { useState, useEffect } from 'react';
import { CheckCircle2, Upload, X, Phone, MessageCircle } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { buildPhoneTel, buildWhatsAppUrl } from '../data/siteContentSchema';
import {
  EnquiryFormErrors,
  EnquiryFormValues,
  validateEnquiryForm,
} from '../utils/tileCalculator';
import {
  submitEnquiry,
  EnquiryRecord,
  IncomingImagePayload,
} from '../utils/apiClient';

interface EnquiryFormProps {
  submitLabel?: string;
  defaultLocation?: string;
  defaultService?: string;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error(`Failed to read "${file.name}".`));
    reader.readAsDataURL(file);
  });
}

export function EnquiryForm({
  submitLabel = 'Submit Enquiry',
  defaultLocation = '',
  defaultService = '',
}: EnquiryFormProps) {
  const { content } = useSiteContent();
  const { company, tilesServices } = content;
  const phonePrimaryTel = buildPhoneTel(company.phonePrimary);
  const whatsappTilesCrafts = buildWhatsAppUrl(
    company.whatsappDigits,
    `Hello ${company.subBrandName}, I am interested in your tile installation services.`
  );

  const [values, setValues] = useState<EnquiryFormValues>({
    fullName: '',
    email: '',
    phone: '',
    location: defaultLocation,
    area: '',
    surveyDate: '',
    serviceRequired: defaultService,
    propertyType: '',
    message: '',
  });
  const [errors, setErrors] = useState<EnquiryFormErrors>({});
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<EnquiryRecord | null>(null);

  useEffect(() => {
    if (defaultLocation) {
      setValues((prev) => ({ ...prev, location: defaultLocation }));
    }
  }, [defaultLocation]);

  const handleField = (field: keyof EnquiryFormValues, val: string) => {
    setValues((prev) => ({ ...prev, [field]: val }));
    if (errors[field as keyof EnquiryFormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length > 5) {
      setUploadError('Maximum 5 images allowed.');
      return;
    }
    const invalidType = files.find(
      (f) => !['image/jpeg', 'image/png', 'image/webp'].includes(f.type)
    );
    if (invalidType) {
      setUploadError(`"${invalidType.name}" must be JPG, PNG, or WebP.`);
      return;
    }
    const oversized = files.find((f) => f.size > 5 * 1024 * 1024);
    if (oversized) {
      setUploadError(`"${oversized.name}" exceeds 5 MB limit.`);
      return;
    }
    setUploadError(null);
    setAttachedFiles(files);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const validation = validateEnquiryForm(values);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    setSubmitting(true);
    try {
      const encodedImages: IncomingImagePayload[] = await Promise.all(
        attachedFiles.map(async (f) => ({
          name: f.name,
          mimeType: f.type,
          dataBase64: await fileToBase64(f),
        }))
      );

      const { enquiry } = await submitEnquiry({
        ...values,
        images: encodedImages,
      });
      setSubmittedRecord(enquiry);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to submit enquiry. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmittedRecord(null);
    setSubmitError(null);
    setValues({
      fullName: '',
      email: '',
      phone: '',
      location: defaultLocation,
      area: '',
      surveyDate: '',
      serviceRequired: defaultService,
      propertyType: '',
      message: '',
    });
    setAttachedFiles([]);
    setErrors({});
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
      <div className="lg:col-span-8 bg-white border border-[#271316]/10 p-6 sm:p-8">
        {submittedRecord ? (
          <div className="py-6 space-y-5" role="status" aria-live="polite">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-[#5E141E] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-[#5E141E] font-medium">
                  Enquiry Recorded · Ref {submittedRecord.id}
                </p>
                <h3 className="font-serif text-3xl text-[#271316] mt-1">
                  Thank you, {submittedRecord.fullName}.
                </h3>
                <p className="text-sm text-[#66585A] mt-2 leading-relaxed">
                  Our site engineering coordinator has received your enquiry for{' '}
                  <strong className="text-[#271316]">{submittedRecord.serviceRequired}</strong> in{' '}
                  <strong className="text-[#271316]">{submittedRecord.location}</strong> and will
                  contact you on <span className="tabular-nums">{submittedRecord.phone}</span>.
                </p>
              </div>
            </div>

            <div className="border-t border-[#271316]/10 pt-4 flex flex-wrap gap-3">
              <a
                href={buildWhatsAppUrl(
                  company.whatsappDigits,
                  `Hello ${company.subBrandName}, I submitted enquiry ${submittedRecord.id} for ${submittedRecord.serviceRequired} in ${submittedRecord.location}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#5E141E] text-white text-xs font-medium hover:bg-[#7A1A27] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Send via WhatsApp Now
              </a>
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center px-5 py-2.5 rounded-full border border-[#271316]/20 text-xs font-medium text-[#271316] hover:bg-[#FCFBF9]"
              >
                Submit Another Request
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="enquiry-fullName"
                  className="block text-xs font-medium text-[#271316] mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="enquiry-fullName"
                  type="text"
                  value={values.fullName}
                  onChange={(e) => handleField('fullName', e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF9] border border-[#271316]/15 focus:border-[#5E141E] focus:outline-none"
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs text-[#9E1B2B]">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="enquiry-email"
                  className="block text-xs font-medium text-[#271316] mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="enquiry-email"
                  type="email"
                  value={values.email}
                  onChange={(e) => handleField('email', e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF9] border border-[#271316]/15 focus:border-[#5E141E] focus:outline-none"
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-[#9E1B2B]">{errors.email}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="enquiry-phone"
                  className="block text-xs font-medium text-[#271316] mb-1.5"
                >
                  Phone Number
                </label>
                <input
                  id="enquiry-phone"
                  type="tel"
                  value={values.phone}
                  onChange={(e) => handleField('phone', e.target.value)}
                  placeholder="03XX-XXXXXXX"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF9] border border-[#271316]/15 focus:border-[#5E141E] focus:outline-none tabular-nums"
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-[#9E1B2B]">{errors.phone}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="enquiry-location"
                  className="block text-xs font-medium text-[#271316] mb-1.5"
                >
                  Project Location
                </label>
                <input
                  id="enquiry-location"
                  type="text"
                  value={values.location}
                  onChange={(e) => handleField('location', e.target.value)}
                  placeholder="e.g. DHA Phase 2, Islamabad"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF9] border border-[#271316]/15 focus:border-[#5E141E] focus:outline-none"
                />
                {errors.location && (
                  <p className="mt-1 text-xs text-[#9E1B2B]">{errors.location}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="enquiry-area"
                  className="block text-xs font-medium text-[#271316] mb-1.5"
                >
                  Estimated Project Area
                </label>
                <input
                  id="enquiry-area"
                  type="text"
                  value={values.area}
                  onChange={(e) => handleField('area', e.target.value)}
                  placeholder="e.g. 2,500 sq ft"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF9] border border-[#271316]/15 focus:border-[#5E141E] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="enquiry-surveyDate"
                  className="block text-xs font-medium text-[#271316] mb-1.5"
                >
                  Preferred Survey Date
                </label>
                <input
                  id="enquiry-surveyDate"
                  type="date"
                  value={values.surveyDate}
                  onChange={(e) => handleField('surveyDate', e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF9] border border-[#271316]/15 focus:border-[#5E141E] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="enquiry-service"
                  className="block text-xs font-medium text-[#271316] mb-1.5"
                >
                  Service Required
                </label>
                <select
                  id="enquiry-service"
                  value={values.serviceRequired}
                  onChange={(e) => handleField('serviceRequired', e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF9] border border-[#271316]/15 focus:border-[#5E141E] focus:outline-none"
                >
                  <option value="">Select a service</option>
                  {tilesServices.map((svc) => (
                    <option key={svc.slug} value={svc.title}>
                      {svc.title}
                    </option>
                  ))}
                  <option value="Other / Discuss with the team">
                    Other / Discuss with the team
                  </option>
                </select>
                {errors.serviceRequired && (
                  <p className="mt-1 text-xs text-[#9E1B2B]">{errors.serviceRequired}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="enquiry-propertyType"
                  className="block text-xs font-medium text-[#271316] mb-1.5"
                >
                  Property Type
                </label>
                <select
                  id="enquiry-propertyType"
                  value={values.propertyType}
                  onChange={(e) => handleField('propertyType', e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF9] border border-[#271316]/15 focus:border-[#5E141E] focus:outline-none"
                >
                  <option value="">Select a property type</option>
                  <option value="Residential">Residential</option>
                  <option value="Commercial">Commercial</option>
                  <option value="Hotel">Hotel</option>
                  <option value="Office">Office</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="enquiry-message"
                className="block text-xs font-medium text-[#271316] mb-1.5"
              >
                Message
              </label>
              <textarea
                id="enquiry-message"
                rows={4}
                value={values.message}
                onChange={(e) => handleField('message', e.target.value)}
                placeholder="Share tile dimensions, surface conditions, or target timeline..."
                className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF9] border border-[#271316]/15 focus:border-[#5E141E] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="enquiry-images"
                className="block text-xs font-medium text-[#271316] mb-1.5"
              >
                Upload Project Images
              </label>
              <label
                htmlFor="enquiry-images"
                className="flex items-center justify-between px-4 py-3 border border-dashed border-[#271316]/25 bg-[#FCFBF9] hover:border-[#5E141E] cursor-pointer text-xs text-[#66585A]"
              >
                <span className="flex items-center gap-2">
                  <Upload className="w-4 h-4 text-[#5E141E]" />
                  <span>
                    {attachedFiles.length > 0
                      ? `${attachedFiles.length} file(s) attached`
                      : 'Up to 5 images · JPG, PNG or WebP · 5 MB each'}
                  </span>
                </span>
                <span className="text-[#5E141E] font-medium">Browse</span>
              </label>
              <input
                id="enquiry-images"
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFiles}
                className="sr-only"
              />
              {uploadError && (
                <p className="mt-1 text-xs text-[#9E1B2B]">{uploadError}</p>
              )}
              {attachedFiles.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {attachedFiles.map((file) => (
                    <span
                      key={file.name}
                      className="inline-flex items-center gap-1.5 text-xs text-[#271316] bg-[#FCFBF9] border border-[#271316]/15 px-2.5 py-1"
                    >
                      {file.name}
                      <button
                        type="button"
                        aria-label={`Remove ${file.name}`}
                        onClick={() =>
                          setAttachedFiles((prev) => prev.filter((f) => f.name !== file.name))
                        }
                        className="text-[#66585A] hover:text-[#271316]"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {submitError && (
              <p className="text-xs text-[#9E1B2B]" role="alert">
                {submitError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="px-7 py-3 rounded-full bg-[#5E141E] hover:bg-[#7A1A27] disabled:opacity-60 text-white text-xs font-medium tracking-wide transition-colors"
            >
              {submitting ? 'Submitting...' : submitLabel}
            </button>
          </form>
        )}
      </div>

      <aside className="lg:col-span-4 bg-[#4A0D16] text-white p-7 sm:p-8 space-y-5">
        <h2 className="font-serif text-3xl font-normal">Let&rsquo;s talk.</h2>
        <a
          href={phonePrimaryTel}
          className="inline-flex items-center gap-2 text-base font-medium text-white hover:underline tabular-nums"
        >
          <Phone className="w-4 h-4 text-white/75" aria-hidden="true" />
          <span>{company.phonePrimary}</span>
        </a>
        <p className="text-sm text-white/80 leading-relaxed">{company.address}</p>
        <p className="text-xs uppercase tracking-[0.12em] text-white/70">
          {company.hours}
        </p>
        <div className="pt-2">
          <a
            href={whatsappTilesCrafts}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 w-full py-3 px-5 rounded-full bg-white text-[#4A0D16] text-xs font-semibold hover:bg-white/90 transition-colors"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>Chat on WhatsApp</span>
          </a>
        </div>
      </aside>
    </div>
  );
}
