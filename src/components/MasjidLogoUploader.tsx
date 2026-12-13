import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '../api/errors';
import { getConfig } from '../store/config-store';
import { deleteMasjidLogo, uploadMasjidLogo } from '../services/platform-service';
import type { MasjidStatus } from '../store/session-store';

const MAX_BYTES = 2 * 1024 * 1024;
const ACCEPTED_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);

interface MasjidLogoUploaderProps {
  logoUrl?: string | null | undefined;
  masjidName: string;
  status?: MasjidStatus | undefined;
  onChange: (logoUrl: string | null, logoUpdatedAt?: string | null) => void;
}

export function MasjidLogoUploader({
  logoUrl,
  masjidName,
  status,
  onChange,
}: MasjidLogoUploaderProps) {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [confirmRemove, setConfirmRemove] = useState(false);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const baseUrl = getConfig().baseUrl;
  const resolvedLogoUrl =
    logoUrl && status !== 'PENDING_APPROVAL' && status !== 'SUSPENDED'
      ? logoUrl.startsWith('http')
        ? logoUrl
        : new URL(logoUrl, baseUrl).toString()
      : null;

  function choose(next: File | undefined) {
    setError('');
    setNotice('');
    if (!next) return;
    if (!ACCEPTED_TYPES.has(next.type)) {
      setFile(null);
      setError(t('logo.invalidType'));
      return;
    }
    if (next.size > MAX_BYTES) {
      setFile(null);
      setError(t('logo.tooLarge'));
      return;
    }
    setFile(next);
  }

  async function upload() {
    if (!file) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const result = await uploadMasjidLogo(file);
      onChange(result.logoUrl, result.logoUpdatedAt);
      setFile(null);
      if (inputRef.current) inputRef.current.value = '';
      setNotice(t('logo.uploaded'));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t('logo.uploadFailed'));
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await deleteMasjidLogo();
      onChange(null, null);
      setFile(null);
      setConfirmRemove(false);
      if (inputRef.current) inputRef.current.value = '';
      setNotice(t('logo.removed'));
    } catch (err) {
      setError(err instanceof Error ? err.message : t('logo.uploadFailed'));
    } finally {
      setBusy(false);
    }
  }

  const image = previewUrl ?? resolvedLogoUrl;
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 text-2xl font-semibold text-gray-500">
          {image ? (
            <img src={image} alt={masjidName + ' logo'} className="h-full w-full object-contain" />
          ) : (
            (masjidName.trim().slice(0, 1) || 'M').toUpperCase()
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold text-gray-900">{t('logo.title')}</h2>
          <p className="mt-1 text-sm text-gray-500">{t('logo.description')}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => choose(e.target.files?.[0])}
              aria-label={t('logo.choose')}
              className="block min-h-[44px] max-w-full text-sm text-gray-600 file:me-3 file:min-h-[40px] file:rounded-lg file:border-0 file:bg-gray-100 file:px-3 file:text-sm file:font-medium file:text-gray-700 hover:file:bg-gray-200"
            />
            {file && (
              <button
                type="button"
                onClick={() => void upload()}
                disabled={busy}
                className="min-h-[44px] rounded-lg bg-brand-500 px-4 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50"
              >
                {busy ? t('logo.uploading') : t('logo.upload')}
              </button>
            )}
            {file && (
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  if (inputRef.current) inputRef.current.value = '';
                }}
                disabled={busy}
                className="min-h-[44px] rounded-lg border border-gray-200 px-4 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                {t('logo.cancel')}
              </button>
            )}
            {logoUrl && !file && (
              confirmRemove ? (
                <div
                  role="group"
                  aria-label={t('logo.removeConfirm')}
                  className="flex flex-wrap items-center gap-2"
                >
                  <p className="basis-full text-xs text-rose-700">{t('logo.removeConfirm')}</p>
                  <button
                    type="button"
                    onClick={() => void remove()}
                    disabled={busy}
                    className="min-h-[44px] rounded-lg bg-rose-600 px-4 text-sm font-medium text-white transition-colors duration-150 motion-reduce:transition-none hover:bg-rose-700 disabled:opacity-50"
                  >
                    {busy ? t('logo.removing') : t('common.confirm')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmRemove(false)}
                    disabled={busy}
                    className="min-h-[44px] rounded-lg border border-gray-200 px-4 text-sm font-medium text-gray-700 transition-colors duration-150 motion-reduce:transition-none hover:bg-gray-50 disabled:opacity-50"
                  >
                    {t('common.cancel')}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmRemove(true)}
                  disabled={busy}
                  className="min-h-[44px] rounded-lg border border-rose-200 px-4 text-sm font-medium text-rose-700 transition-colors duration-150 motion-reduce:transition-none hover:bg-rose-50 disabled:opacity-50"
                >
                  {t('logo.remove')}
                </button>
              )
            )}
          </div>
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm text-rose-700">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="mt-3 text-sm text-emerald-700">
          {notice}
        </p>
      )}
    </section>
  );
}
