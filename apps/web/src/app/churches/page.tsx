'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { Card, LoadingState, EmptyState, useTheme } from '@put/ui';
import {
  fetchChurchGeo,
  fetchChurches,
  type ChurchListItem,
  type GeoTree,
} from '@/lib/churches-api';
import { IconChurch } from '@/components/icons';

export default function ChurchesPage() {
  const { t } = useTranslation('churches');
  const { tokens } = useTheme();
  const [geo, setGeo] = useState<GeoTree>([]);
  const [country, setCountry] = useState('');
  const [region, setRegion] = useState('');
  const [city, setCity] = useState('');
  const [q, setQ] = useState('');
  const [items, setItems] = useState<ChurchListItem[] | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void fetchChurchGeo()
      .then(setGeo)
      .catch(() => setGeo([]));
  }, []);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      fetchChurches({
        country: country || undefined,
        region: region || undefined,
        city: city || undefined,
        q: q.trim() || undefined,
      })
        .then(setItems)
        .catch(() => setItems([]))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(timer);
  }, [country, region, city, q]);

  const regions = geo.find((g) => g.country === country)?.regions ?? [];
  const cities = regions.find((r) => r.name === region)?.cities ?? [];
  const field = {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    fontSize: 12,
    color: tokens.textSecondary,
  } as const;
  const control = {
    height: 44,
    padding: '0 12px',
    backgroundColor: tokens.surface,
    color: tokens.text,
    border: `1px solid ${tokens.border}`,
    borderRadius: tokens.radiusButton,
    fontSize: 14,
  } as const;

  return (
    <main className="min-h-screen p-4 md:p-8" style={{ backgroundColor: tokens.background }}>
      <div className="mx-auto flex w-full max-w-[720px] flex-col gap-4">
        <h1 className="text-2xl font-bold" style={{ color: tokens.text }}>
          {t('title')}
        </h1>

        <Card elevation="elevated" padding="normal">
          <div
            style={{
              display: 'grid',
              gap: 12,
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            }}
          >
            <label style={field}>
              {t('country')}
              <select
                value={country}
                style={control}
                onChange={(e) => {
                  setCountry(e.target.value);
                  setRegion('');
                  setCity('');
                }}
              >
                <option value="">—</option>
                {geo.map((g) => (
                  <option key={g.country} value={g.country}>
                    {g.country}
                  </option>
                ))}
              </select>
            </label>
            <label style={field}>
              {t('region')}
              <select
                value={region}
                style={control}
                disabled={!country}
                onChange={(e) => {
                  setRegion(e.target.value);
                  setCity('');
                }}
              >
                <option value="">—</option>
                {regions.map((r) => (
                  <option key={r.name ?? 'none'} value={r.name ?? ''}>
                    {r.name ?? t('noRegion')}
                  </option>
                ))}
              </select>
            </label>
            <label style={field}>
              {t('city')}
              <select
                value={city}
                style={control}
                disabled={!region}
                onChange={(e) => setCity(e.target.value)}
              >
                <option value="">—</option>
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label style={{ ...field, gridColumn: '1 / -1' }}>
              {t('query')}
              <input
                value={q}
                style={control}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t('query')}
              />
            </label>
          </div>
        </Card>

        {loading && <LoadingState message={t('common:states.loading')} />}
        {!loading && items && items.length === 0 && (
          <EmptyState title={t('none')} description={t('noneHint')} />
        )}
        {!loading &&
          items &&
          items.length > 0 &&
          items.map((c) => (
            <Card key={c.id} elevation="elevated" padding="compact">
              <Link
                href={`/churches/${c.id}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  textDecoration: 'none',
                  color: tokens.text,
                }}
              >
                <span style={{ color: tokens.primary, display: 'inline-flex' }}>
                  <IconChurch />
                </span>
                <span style={{ flex: 1 }}>
                  <span style={{ fontWeight: 600, display: 'block' }}>{c.name}</span>
                  <span style={{ fontSize: 12, color: tokens.textSecondary }}>
                    {[c.city, c.region, c.country].filter(Boolean).join(', ')} · {c.memberCount}{' '}
                    {t('membersShort')}
                  </span>
                </span>
              </Link>
            </Card>
          ))}
      </div>
    </main>
  );
}
