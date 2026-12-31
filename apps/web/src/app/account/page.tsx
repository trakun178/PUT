'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Button, Card, SegmentedControl, useTheme, type SegmentOption } from '@put/ui';
import { changeLanguage, SUPPORTED_LOCALES, type SupportedLocale } from '@put/i18n';
import type { ThemeSetting } from '@put/design-tokens';
import { useAuth } from '@/lib/auth-context';
import { compressAvatar, type ProfileUser } from '@/lib/auth-api';

const field: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  fontSize: 12,
  color: 'inherit',
};
const control = (bg: string, fg: string, border: string, radius: number): CSSProperties => ({
  height: 44,
  padding: '0 12px',
  backgroundColor: bg,
  color: fg,
  border: `1px solid ${border}`,
  borderRadius: radius,
  fontSize: 14,
});
const pill = (fg: string, bg: string, bd: string): CSSProperties => ({
  ...control(bg, fg, bd, 999),
  height: 32,
  padding: '0 12px',
  display: 'inline-flex',
  alignItems: 'center',
});

function accountAge(days: number, t: (k: string, o?: Record<string, unknown>) => string): string {
  if (days < 30) return t('profile:ageDays', { count: days });
  if (days < 365) return t('profile:ageMonths', { count: Math.floor(days / 30) });
  return t('profile:ageYears', { count: Math.floor(days / 365) });
}
function initialsOf(u: ProfileUser): string {
  const src = (u.fullName ?? u.displayName ?? u.email ?? '').trim();
  const p = src.split(/\s+/).filter(Boolean);
  if (p.length >= 2) return (p[1].charAt(0) + p[0].charAt(0)).toUpperCase(); // Имя + Фамилия
  return (p[0]?.charAt(0) ?? 'Г').toUpperCase();
}

/** Обложка: сжатие по ширине с сохранением пропорций (локальный preview, ADR-035). */
function compressCover(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('not_image'));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const MAX_W = 1200;
        const scale = Math.min(1, MAX_W / img.width);
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('no_ctx');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      } catch (e) {
        reject(e instanceof Error ? e : new Error('compress_failed'));
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('load_failed'));
    };
    img.src = url;
  });
}

function menuItem(tokens: { text: string; radiusButton: number }): CSSProperties {
  return {
    textAlign: 'left',
    padding: '8px 10px',
    borderRadius: tokens.radiusButton,
    fontSize: 14,
    color: tokens.text,
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
  };
}

export default function AccountPage() {
  const router = useRouter();
  const { t, i18n } = useTranslation(['profile', 'common']);
  const { tokens, setting, setSetting } = useTheme();
  const {
    user,
    status,
    signOut,
    updateProfile,
    uploadAvatar,
    changePassword,
    requestEmailVerify,
    requestEmailChange,
    requestPhoneVerify,
    confirmPhoneCode,
  } = useAuth();

  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const formCardRef = useRef<HTMLDivElement | null>(null); // ref на div-обёртку, не на Card
  const avatarWrapRef = useRef<HTMLDivElement | null>(null);

  const [cover, setCover] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hasStory, setHasStory] = useState(false);
  const [form, setForm] = useState({
    fullName: user?.fullName ?? '',
    country: user?.country ?? '',
    region: user?.region ?? '',
    city: user?.city ?? '',
    phone: user?.phone ?? '',
    birthDate: user?.birthDate ?? '',
    email: user?.email ?? '',
  });
  const [saveMsg, setSaveMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  // Локальный флаг «история» (рамка). Реальные публикации историй — Этап 2–3 с модерацией (ADR-030/035).
  useEffect(() => {
    if (!user) return;
    try {
      setHasStory(window.localStorage.getItem(`put.story.${user.id}`) === '1');
    } catch {
      /* ignore */
    }
  }, [user]);
  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: MouseEvent) => {
      if (avatarWrapRef.current && !avatarWrapRef.current.contains(e.target as Node))
        setMenuOpen(false);
    };
    window.addEventListener('mousedown', close);
    return () => window.removeEventListener('mousedown', close);
  }, [menuOpen]);
  useEffect(() => {
    if (!note) return;
    const id = setTimeout(() => setNote(null), 3200);
    return () => clearTimeout(id);
  }, [note]);

  const localeOptions: SegmentOption<SupportedLocale>[] = SUPPORTED_LOCALES.map((lng) => ({
    value: lng,
    label: t(`common:languages.${lng}`),
  }));
  const themeOptions: SegmentOption<ThemeSetting>[] = [
    { value: 'system', label: t('profile:themeSystem') },
    { value: 'light', label: t('profile:themeLight') },
    { value: 'dark', label: t('profile:themeDark') },
  ];

  async function onPickAvatar(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      await uploadAvatar(await compressAvatar(file));
      setMenuOpen(false);
    } catch {
      setSaveMsg(t('profile:saveError'));
    } finally {
      setBusy(false);
    }
  }
  async function onPickCover(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setCover(await compressCover(file));
    } catch {
      /* ignore */
    }
  }
  function onEditRequest() {
    setMenuOpen(false);
    formCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function onToggleStory() {
    setMenuOpen(false);
    const next = !hasStory;
    setHasStory(next);
    if (user) {
      try {
        window.localStorage.setItem(`put.story.${user.id}`, next ? '1' : '0');
      } catch {
        /* ignore */
      }
    }
    setNote(next ? t('profile:storyOn') : t('profile:storyOff'));
  }

  async function onSaveProfile() {
    setBusy(true);
    setSaveMsg(null);
    try {
      await updateProfile({
        fullName: form.fullName,
        country: form.country,
        region: form.region,
        city: form.city,
        phone: form.phone,
        birthDate: form.birthDate || null,
      });
      setSaveMsg(t('profile:saved'));
    } catch {
      setSaveMsg(t('profile:saveError'));
    } finally {
      setBusy(false);
    }
  }
  async function onVerifyEmail() {
    const r = await requestEmailVerify();
    setSaveMsg(r.sent ? t('profile:requestSent') : t('profile:alreadyVerified'));
  }
  async function onChangeEmail() {
    const email = form.email.trim();
    if (!email) {
      setSaveMsg(t('profile:emailRequired'));
      return;
    }
    try {
      await requestEmailChange(email);
      setSaveMsg(t('profile:emailChangeHint'));
    } catch {
      setSaveMsg(t('profile:emailTaken'));
    }
  }
  async function onVerifyPhone() {
    const phone = form.phone.trim();
    if (!phone) {
      setSaveMsg(t('profile:phoneSavedFirst'));
      return;
    }
    const r = await requestPhoneVerify(phone);
    const code = window.prompt(
      t('profile:codePrompt') + (r.devCode ? ` (dev: ${r.devCode})` : ''),
      r.devCode ?? '',
    );
    if (!code) return;
    try {
      await confirmPhoneCode(code);
      setSaveMsg(t('profile:phoneVerified'));
    } catch {
      setSaveMsg(t('profile:codeInvalid'));
    }
  }
  async function onChangePassword() {
    setPwMsg(null);
    if (pw.next.length < 8) {
      setPwMsg(t('profile:newPassword'));
      return;
    }
    if (pw.next !== pw.confirm) {
      setPwMsg(t('profile:passwordMismatch'));
      return;
    }
    setBusy(true);
    try {
      await changePassword(pw.current, pw.next);
      setPw({ current: '', next: '', confirm: '' });
      setPwMsg(t('profile:passwordChanged'));
    } catch {
      setPwMsg(t('profile:passwordError'));
    } finally {
      setBusy(false);
    }
  }

  const ageDays = user
    ? Math.max(0, Math.floor((Date.now() - new Date(user.createdAt).getTime()) / 86400000))
    : 0;
  const points = user ? user.streakLongest * 10 + ageDays : 0;
  const level = Math.floor(points / 100) + 1;
  const toNext = 100 - (points % 100);
  const badges = user
    ? ([
        user.streakLongest >= 7 ? t('profile:badge7') : null,
        user.streakLongest >= 30 ? t('profile:badge30') : null,
        ageDays >= 365 ? t('profile:badgeYear') : null,
      ].filter(Boolean) as string[])
    : [];

  const inputStyle = control(tokens.surface, tokens.text, tokens.border, tokens.radiusButton);
  const displayName = user ? (user.fullName ?? user.displayName ?? user.email ?? '').trim() : '';
  const statusParts = user
    ? [
        user.emailVerified
          ? `✓ ${t('profile:email')}`
          : `${t('profile:email')}: ${t('profile:notVerified')}`,
        user.phoneVerified
          ? `✓ ${t('profile:phone')}`
          : `${t('profile:phone')}: ${t('profile:notVerified')}`,
      ]
    : [];
  const allVerified = !!user && user.emailVerified && user.phoneVerified;

  return (
    <main className="min-h-screen p-4 md:p-8" style={{ backgroundColor: tokens.background }}>
      <div className="mx-auto flex w-full max-w-[560px] flex-col gap-4">
        {/* Шапка раздела: заголовок + Пожертвовать + Выйти */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <h1 className="text-2xl font-bold" style={{ color: tokens.text }}>
            {t('profile:myAccount')}
          </h1>
          <div style={{ display: 'flex', gap: 8 }}>
            <Button size="sm" onClick={() => router.push('/donate')}>
              {t('common:donate')}
            </Button>
            {status === 'authed' && (
              <Button size="sm" variant="secondary" onClick={() => void signOut()}>
                {t('profile:logout')}
              </Button>
            )}
          </div>
        </div>

        {status === 'authed' && user ? (
          <>
            {/* Профиль: обложка + аватар с меню + имя + строка статуса */}
            <Card elevation="elevated" padding="none" style={{ overflow: 'visible' }}>
              <div
                onClick={() => coverInputRef.current?.click()}
                style={{
                  position: 'relative',
                  width: '100%',
                  aspectRatio: '16 / 6',
                  borderRadius: `${tokens.radiusCard}px ${tokens.radiusCard}px 0 0`,
                  overflow: 'hidden',
                  cursor: 'pointer',
                  background: cover
                    ? undefined
                    : 'linear-gradient(120deg, #12365C, #1E4E79 55%, #D6A94E)',
                }}
              >
                {cover && (
                  <img
                    src={cover}
                    alt=""
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                )}
                <span
                  style={{
                    position: 'absolute',
                    right: 12,
                    bottom: 10,
                    fontSize: 12,
                    color: '#fff',
                    padding: '4px 10px',
                    borderRadius: 999,
                    backgroundColor: 'rgba(8,20,32,0.55)',
                  }}
                >
                  {t('profile:coverUpload')}
                </span>
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => void onPickCover(e)}
                />
              </div>

              <div style={{ padding: '0 16px 16px' }}>
                <div
                  ref={avatarWrapRef}
                  style={{ position: 'relative', width: 84, height: 84, marginTop: -42 }}
                >
                  <div
                    onClick={() => setMenuOpen((v) => !v)}
                    style={{
                      width: 84,
                      height: 84,
                      borderRadius: '50%',
                      padding: 3,
                      cursor: 'pointer',
                      background: hasStory
                        ? 'linear-gradient(135deg, #00E5FF, #D500F9, #FFD54F)'
                        : 'transparent',
                      display: 'inline-flex',
                    }}
                    aria-label={t('profile:avatarMenu')}
                  >
                    <div
                      style={{
                        width: 78,
                        height: 78,
                        borderRadius: '50%',
                        overflow: 'hidden',
                        border: `2px solid ${tokens.surface}`,
                        backgroundColor: tokens.surface,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {user.avatarUrl ? (
                        <img
                          src={user.avatarUrl}
                          alt=""
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      ) : (
                        <span
                          aria-hidden
                          style={{
                            color: tokens.primaryText,
                            backgroundColor: tokens.primary,
                            width: '100%',
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 28,
                            fontWeight: 700,
                          }}
                        >
                          {initialsOf(user)}
                        </span>
                      )}
                    </div>
                  </div>
                  {menuOpen && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 90,
                        left: 0,
                        zIndex: 30,
                        minWidth: 200,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 2,
                        padding: 6,
                        borderRadius: tokens.radiusCard,
                        backgroundColor: tokens.surface,
                        border: `1px solid ${tokens.border}`,
                        boxShadow: tokens.shadowMd,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => avatarInputRef.current?.click()}
                        style={menuItem(tokens)}
                      >
                        {t('profile:menuUpload')}
                      </button>
                      <button type="button" onClick={onEditRequest} style={menuItem(tokens)}>
                        {t('profile:menuEdit')}
                      </button>
                      <button type="button" onClick={onToggleStory} style={menuItem(tokens)}>
                        {hasStory ? t('profile:menuStoryOff') : t('profile:menuStoryOn')}
                      </button>
                    </div>
                  )}
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => void onPickAvatar(e)}
                  />
                </div>

                {/* ИМЯ и СТАТУС — под обложкой, на фоне карточки (контраст, видно) */}
                <h2 className="mt-2 text-xl font-bold" style={{ color: tokens.text }}>
                  {displayName}
                </h2>
                <p
                  className="text-sm"
                  style={{ color: allVerified ? tokens.success : tokens.textSecondary }}
                >
                  {statusParts.join('  ·  ')}
                </p>
                {note && (
                  <p role="status" className="mt-1 text-xs" style={{ color: tokens.accent }}>
                    {note}
                  </p>
                )}
              </div>
            </Card>

            {/* Данные профиля: ФИО/гео/дата в 2 колонки; телефон и email — на всю ширину.
                ref висит на div-обёртке, т.к. Card не принимает ref. */}
            <div ref={formCardRef}>
              <Card elevation="elevated" padding="normal" style={{ color: tokens.text }}>
                <h2 className="mb-3 text-lg font-semibold" style={{ color: tokens.text }}>
                  {t('profile:profileData')}
                </h2>
                <div
                  style={{
                    display: 'grid',
                    gap: 12,
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  }}
                >
                  <label style={field}>
                    {t('profile:fullName')}
                    <input
                      value={form.fullName}
                      style={inputStyle}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    />
                  </label>
                  <label style={field}>
                    {t('profile:country')}
                    <input
                      value={form.country}
                      style={inputStyle}
                      onChange={(e) => setForm({ ...form, country: e.target.value })}
                    />
                  </label>
                  <label style={field}>
                    {t('profile:region')}
                    <input
                      value={form.region}
                      style={inputStyle}
                      onChange={(e) => setForm({ ...form, region: e.target.value })}
                    />
                  </label>
                  <label style={field}>
                    {t('profile:city')}
                    <input
                      value={form.city}
                      style={inputStyle}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                    />
                  </label>
                  <label style={field}>
                    {t('profile:birthDate')}
                    <input
                      type="date"
                      value={form.birthDate}
                      style={inputStyle}
                      onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
                    />
                  </label>
                  <label style={{ ...field, gridColumn: '1 / -1' }}>
                    {t('profile:phone')}
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <input
                        value={form.phone}
                        style={{ ...inputStyle, flex: 1 }}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      />
                      {user.phoneVerified ? (
                        <span
                          title={t('profile:verified')}
                          style={{ color: tokens.success, fontWeight: 700, fontSize: 18 }}
                        >
                          ✓
                        </span>
                      ) : (
                        <Button size="sm" variant="secondary" onClick={() => void onVerifyPhone()}>
                          {t('profile:verifyPhone')}
                        </Button>
                      )}
                    </div>
                  </label>
                  <label style={{ ...field, gridColumn: '1 / -1' }}>
                    {t('profile:email')}
                    <div
                      style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}
                    >
                      <input
                        value={form.email}
                        style={{ ...inputStyle, flex: 1, minWidth: 180 }}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                      />
                      {user.emailVerified ? (
                        <span
                          title={t('profile:verified')}
                          style={{ color: tokens.success, fontWeight: 700, fontSize: 18 }}
                        >
                          ✓
                        </span>
                      ) : (
                        <Button size="sm" variant="secondary" onClick={() => void onVerifyEmail()}>
                          {t('profile:verifyEmail')}
                        </Button>
                      )}
                      <Button size="sm" variant="ghost" onClick={() => void onChangeEmail()}>
                        {t('profile:emailChange')}
                      </Button>
                    </div>
                  </label>
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    marginTop: 12,
                    flexWrap: 'wrap',
                  }}
                >
                  <Button size="sm" disabled={busy} onClick={() => void onSaveProfile()}>
                    {t('profile:save')}
                  </Button>
                  {saveMsg && (
                    <span
                      className="text-sm"
                      style={{
                        color:
                          saveMsg === t('profile:saved') || saveMsg === t('profile:phoneVerified')
                            ? tokens.success
                            : tokens.danger,
                      }}
                    >
                      {saveMsg}
                    </span>
                  )}
                </div>
              </Card>
            </div>

            {/* Достижения */}
            <Card elevation="elevated" padding="normal">
              <h2 className="mb-3 text-lg font-semibold" style={{ color: tokens.text }}>
                {t('profile:achievements')}
              </h2>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <span style={{ fontWeight: 700, color: tokens.accent }}>
                  {t('profile:level', { level })}
                </span>
                <span className="text-sm" style={{ color: tokens.textSecondary }}>
                  {t('profile:points', { points })}
                </span>
              </div>
              <div
                style={{
                  height: 8,
                  borderRadius: 999,
                  backgroundColor: tokens.background,
                  border: `1px solid ${tokens.border}`,
                  marginTop: 8,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${points % 100}%`,
                    backgroundColor: tokens.accent,
                  }}
                />
              </div>
              <p className="mt-1 text-xs" style={{ color: tokens.textSecondary }}>
                {t('profile:levelProgress', { toNext })}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <span style={pill(tokens.text, tokens.surface, tokens.border)}>
                  🔥 {t('profile:streakCurrent', { count: user.streakCurrent })}
                </span>
                <span style={pill(tokens.text, tokens.surface, tokens.border)}>
                  🏆 {t('profile:streakLongest', { count: user.streakLongest })}
                </span>
                <span style={pill(tokens.text, tokens.surface, tokens.border)}>
                  📅 {t('profile:accountAge', { value: accountAge(ageDays, t as never) })}
                </span>
              </div>
              {badges.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                  {badges.map((b) => (
                    <span key={b} style={pill(tokens.accentText, tokens.accent, tokens.accent)}>
                      {b}
                    </span>
                  ))}
                </div>
              )}
            </Card>

            {/* Смена пароля */}
            <Card elevation="elevated" padding="normal">
              <h2 className="mb-3 text-lg font-semibold" style={{ color: tokens.text }}>
                {t('profile:changePassword')}
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <label style={field}>
                  {t('profile:currentPassword')}
                  <input
                    type="password"
                    autoComplete="current-password"
                    value={pw.current}
                    style={inputStyle}
                    onChange={(e) => setPw({ ...pw, current: e.target.value })}
                  />
                </label>
                <label style={field}>
                  {t('profile:newPassword')}
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={pw.next}
                    style={inputStyle}
                    onChange={(e) => setPw({ ...pw, next: e.target.value })}
                  />
                </label>
                <label style={field}>
                  {t('profile:confirmPassword')}
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={pw.confirm}
                    style={inputStyle}
                    onChange={(e) => setPw({ ...pw, confirm: e.target.value })}
                  />
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  <Button size="sm" disabled={busy} onClick={() => void onChangePassword()}>
                    {t('profile:passwordSubmit')}
                  </Button>
                  {pwMsg && (
                    <span
                      className="text-sm"
                      style={{
                        color:
                          pwMsg === t('profile:passwordChanged') ? tokens.success : tokens.danger,
                      }}
                    >
                      {pwMsg}
                    </span>
                  )}
                </div>
              </div>
            </Card>
          </>
        ) : (
          <Card elevation="elevated" padding="normal">
            <div className="flex flex-col gap-3">
              <p className="text-sm" style={{ color: tokens.textSecondary }}>
                {t('profile:guestStatus')}
              </p>
              <Button size="lg" fullWidth onClick={() => router.push('/signin')}>
                {t('profile:signIn')}
              </Button>
              <Button
                size="lg"
                fullWidth
                variant="secondary"
                onClick={() => router.push('/signup')}
              >
                {t('profile:register')}
              </Button>
            </div>
          </Card>
        )}

        {/* Язык и тема — доступны и гостю */}
        <Card elevation="elevated" padding="normal">
          <div className="flex flex-col gap-4">
            <div>
              <p className="mb-2 text-sm font-medium" style={{ color: tokens.text }}>
                {t('profile:language')}
              </p>
              <SegmentedControl
                options={localeOptions}
                value={
                  (SUPPORTED_LOCALES as readonly string[]).includes(i18n.language)
                    ? (i18n.language as SupportedLocale)
                    : 'ru'
                }
                onChange={(lng) => void changeLanguage(lng)}
                ariaLabel={t('profile:language')}
              />
            </div>
            <div>
              <p className="mb-2 text-sm font-medium" style={{ color: tokens.text }}>
                {t('profile:theme')}
              </p>
              <SegmentedControl
                options={themeOptions}
                value={setting}
                onChange={(v) => setSetting(v)}
                ariaLabel={t('profile:theme')}
              />
            </div>
          </div>
        </Card>
      </div>
    </main>
  );
}
