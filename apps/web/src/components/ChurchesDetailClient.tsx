'use client';
import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Button, Card, LoadingState, ErrorState, useTheme } from '@put/ui';
import { fetchChurch, type ChurchDetail } from '@/lib/churches-api';
import { IconChurch } from '@/components/icons';

const ROLE_ORDER = ['bishop', 'pastor', 'prophet', 'teacher', 'worship', 'deacon', 'member'];

function initials(fullName: string): string {
  const p = fullName.trim().split(/\s+/);
  return ((p[0]?.charAt(0) ?? '') + (p[1]?.charAt(0) ?? '')).toUpperCase();
}

export function ChurchesDetailClient() {
  const params = useParams<{ id: string }>();
  const id = params.id ?? '';
  const router = useRouter();
  const { t } = useTranslation('churches');
  const { tokens } = useTheme();
  const [data, setData] = useState<ChurchDetail | null>(null);
  const [err, setErr] = useState(false);

  const load = useCallback(async () => {
    setErr(false);
    try {
      setData(await fetchChurch(id));
    } catch {
      setErr(true);
    }
  }, [id]);
  useEffect(() => {
    void load();
  }, [load]);

  if (err)
    return (
      <main className="min-h-screen p-4" style={{ backgroundColor: tokens.background }}>
        <ErrorState message={t('common:states.errorNetwork')} onRetry={() => void load()} />
      </main>
    );
  if (!data)
    return (
      <main className="min-h-screen" style={{ backgroundColor: tokens.background }}>
        <LoadingState message={t('common:states.loading')} />
      </main>
    );

  const present = ROLE_ORDER.filter((r) => data.members.some((m) => m.role === r));
  const extra = [...new Set(data.members.map((m) => m.role))].filter(
    (r) => !ROLE_ORDER.includes(r),
  );

  return (
    <main className="min-h-screen p-4 md:p-8" style={{ backgroundColor: tokens.background }}>
      <div className="mx-auto flex w-full max-w-[720px] flex-col gap-4">
        <div>
          <Button variant="secondary" size="sm" onClick={() => router.push('/churches')}>
            {t('backToList')}
          </Button>
        </div>

        <Card elevation="elevated" padding="normal">
          <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
            {data.photoUrl ? (
              <img
                src={data.photoUrl}
                alt={data.name}
                style={{
                  width: 96,
                  height: 96,
                  borderRadius: tokens.radiusCard,
                  objectFit: 'cover',
                }}
              />
            ) : (
              <span
                style={{
                  width: 96,
                  height: 96,
                  borderRadius: tokens.radiusCard,
                  backgroundColor: tokens.background,
                  border: `1px solid ${tokens.border}`,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: tokens.primary,
                }}
              >
                <IconChurch width={44} height={44} />
              </span>
            )}
            <div>
              <h1 className="text-2xl font-bold" style={{ color: tokens.text }}>
                {data.name}
              </h1>
              {data.denomination && (
                <p className="text-sm" style={{ color: tokens.textSecondary }}>
                  {data.denomination}
                </p>
              )}
              <p className="mt-1 text-sm" style={{ color: tokens.textSecondary }}>
                {[data.city, data.region, data.country].filter(Boolean).join(', ')}
              </p>
              <p className="mt-1 text-sm" style={{ color: tokens.text }}>
                {t('membersCount', { count: data.memberCount })}
              </p>
            </div>
          </div>
          {data.description && (
            <p className="mt-3 text-sm" style={{ color: tokens.text, lineHeight: 1.6 }}>
              {data.description}
            </p>
          )}
          {data.address && (
            <p className="mt-2 text-xs" style={{ color: tokens.textSecondary }}>
              {t('address')}: {data.address}
            </p>
          )}
          {data.websiteUrl && (
            <p className="mt-1 text-xs">
              <a href={data.websiteUrl} style={{ color: tokens.link }}>
                {t('website')}
              </a>
            </p>
          )}
        </Card>

        <Card elevation="elevated" padding="normal">
          <h2 className="mb-3 text-lg font-semibold" style={{ color: tokens.text }}>
            {t('hierarchy')}
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[...present, ...extra].map((role) => (
              <section key={role}>
                <h3 className="mb-2 text-sm font-semibold" style={{ color: tokens.accent }}>
                  {t(`roles.${role}`, { defaultValue: role })}
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {data.members
                    .filter((m) => m.role === role)
                    .map((m) => (
                      <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {m.photoUrl ? (
                          <img
                            src={m.photoUrl}
                            alt={m.fullName}
                            style={{
                              width: 40,
                              height: 40,
                              borderRadius: '50%',
                              objectFit: 'cover',
                            }}
                          />
                        ) : (
                          <span
                            aria-hidden
                            style={{
                              width: 40,
                              height: 40,
                              borderRadius: '50%',
                              backgroundColor: tokens.primary,
                              color: tokens.primaryText,
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: 14,
                              fontWeight: 600,
                            }}
                          >
                            {initials(m.fullName)}
                          </span>
                        )}
                        <span style={{ color: tokens.text, fontSize: 14 }}>{m.fullName}</span>
                      </div>
                    ))}
                </div>
              </section>
            ))}
          </div>
        </Card>

        {data.photos.length > 0 && (
          <Card elevation="elevated" padding="normal">
            <h2 className="mb-3 text-lg font-semibold" style={{ color: tokens.text }}>
              {t('photos')}
            </h2>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                gap: 8,
              }}
            >
              {data.photos.map((p) => (
                <img
                  key={p.id}
                  src={p.url}
                  alt={p.caption ?? data.name}
                  style={{
                    width: '100%',
                    aspectRatio: '4 / 3',
                    objectFit: 'cover',
                    borderRadius: tokens.radiusButton,
                  }}
                />
              ))}
            </div>
          </Card>
        )}

        <p className="text-xs" style={{ color: tokens.textSecondary }}>
          {t('demoNote')}
        </p>
      </div>
    </main>
  );
}
