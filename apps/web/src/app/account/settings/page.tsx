'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Card, SegmentedControl, useTheme, type SegmentOption } from '@put/ui';
import { changeLanguage, SUPPORTED_LOCALES, type SupportedLocale } from '@put/i18n';
import type { ThemeSetting } from '@put/design-tokens';
import { useAuth } from '@/lib/auth-context';
import { splitFullName, type ProfileInput } from '@/lib/auth-api';
import { fetchChurches, type ChurchListItem } from '@/lib/churches-api';
import { ProfileNav } from '@/components/ProfileNav';

const field: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  fontSize: 12,
  color: 'inherit',
};
const STATUS_EMOJI = ['🙏', '✨', '❤️', '🕊️', '🔥', '🎉', '😊', '👍'];
const SECTIONS = ['personal', 'contacts', 'geo', 'security', 'appearance'] as const;
type SectionId = (typeof SECTIONS)[number];

export default function AccountSettingsPage() {
  const { t, i18n } = useTranslation(['profile', 'common']);
  const { tokens, setting, setSetting } = useTheme();
  const {
    user,
    status,
    updateProfile,
    changePassword,
    requestEmailVerify,
    requestEmailChange,
    requestPhoneVerify,
    confirmPhoneCode,
  } = useAuth();
  const lang: 'ru' | 'en' = i18n.language === 'en' ? 'en' : 'ru';

  const [churches, setChurches] = useState<ChurchListItem[]>([]);
  const [form, setForm] = useState({
    lastName: '',
    firstName: '',
    middleName: '',
    statusText: '',
    country: '',
    region: '',
    city: '',
    phone: '',
    birthDate: '',
    email: '',
    churchId: '',
    churchCustom: '',
  });
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [msg, setMsg] = useState<string | null>(null);
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void fetchChurches({})
      .then(setChurches)
      .catch(() => setChurches([]));
  }, []);
  useEffect(() => {
    if (!user) return;
    const split = splitFullName(user.fullName, lang);
    setForm({
      lastName: user.lastName ?? split.lastName,
      firstName: user.firstName ?? split.firstName,
      middleName: user.middleName ?? split.middleName,
      statusText: user.statusText ?? '',
      country: user.country ?? '',
      region: user.region ?? '',
      city: user.city ?? '',
      phone: user.phone ?? '',
      birthDate: user.birthDate ?? '',
      email: user.email ?? '',
      churchId: user.church?.id ?? '',
      churchCustom: user.churchCustom ?? '',
    });
  }, [user, lang]);
  useEffect(() => {
    if (!msg) return;
    const id = setTimeout(() => setMsg(null), 3200);
    return () => clearTimeout(id);
  }, [msg]);

  const inputStyle: CSSProperties = {
    height: 44,
    padding: '0 12px',
    backgroundColor: tokens.surface,
    color: tokens.text,
    border: `1px solid ${tokens.border}`,
    borderRadius: tokens.radiusButton,
    fontSize: 14,
  };
  const localeOptions: SegmentOption<SupportedLocale>[] = SUPPORTED_LOCALES.map((lng) => ({
    value: lng,
    label: t(`common:languages.${lng}`),
  }));
  const themeOptions: SegmentOption<ThemeSetting>[] = [
    { value: 'system', label: t('profile:themeSystem') },
    { value: 'light', label: t('profile:themeLight') },
    { value: 'dark', label: t('profile:themeDark') },
  ];
  const sectionLabels: Record<SectionId, string> = {
    personal: t('profile:secPersonal'),
    contacts: t('profile:secContacts'),
    geo: t('profile:secGeo'),
    security: t('profile:secSecurity'),
    appearance: t('profile:secAppearance'),
  };

  function scrollTo(id: SectionId) {
    document.getElementById(`sec-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function onSave() {
    setBusy(true);
    setMsg(null);
    try {
      const input: ProfileInput = {
        lastName: form.lastName.trim(),
        firstName: form.firstName.trim(),
        middleName: form.middleName,
        statusText: form.statusText,
        country: form.country,
        region: form.region,
        city: form.city,
        phone: form.phone,
        birthDate: form.birthDate || null,
        churchId: form.churchId || null,
        churchCustom: form.churchId ? '' : form.churchCustom,
      };
      await updateProfile(input);
      setMsg(t('profile:saved'));
    } catch {
      setMsg(t('profile:saveError'));
    } finally {
      setBusy(false);
    }
  }
  async function onVerifyEmail() {
    const r = await requestEmailVerify();
    setMsg(r.sent ? t('profile:requestSent') : t('profile:alreadyVerified'));
  }
  async function onChangeEmail() {
    const email = form.email.trim();
    if (!email) {
      setMsg(t('profile:emailRequired'));
      return;
    }
    try {
      await requestEmailChange(email);
      setMsg(t('profile:emailChangeHint'));
    } catch {
      setMsg(t('profile:emailTaken'));
    }
  }
  async function onVerifyPhone() {
    const phone = form.phone.trim();
    if (!phone) {
      setMsg(t('profile:phoneSavedFirst'));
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
      setMsg(t('profile:phoneVerified'));
    } catch {
      setMsg(t('profile:codeInvalid'));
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

  if (status !== 'authed' || !user) {
    return (
      <main className="min-h-screen p-4" style={{ backgroundColor: tokens.background }}>
        <Card elevation="elevated" padding="normal" style={{ maxWidth: 560, margin: '0 auto' }}>
          <p className="text-sm" style={{ color: tokens.textSecondary }}>
            {t('profile:guestStatus')}
          </p>
        </Card>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-4 md:p-8" style={{ backgroundColor: tokens.background }}>
      <div
        className="mx-auto grid w-full max-w-[1160px] gap-4 md:grid-cols-[230px_minmax(0,1fr)]"
        style={{ alignItems: 'start' }}
      >
        <aside className="hidden md:block">
          <ProfileNav active="settings" />
        </aside>

        <div className="flex min-w-0 flex-col gap-4">
          <Card elevation="elevated" padding="normal">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt=""
                  style={{ width: 56, height: 56, borderRadius: '50%', objectFit: 'cover' }}
                />
              ) : (
                <span
                  aria-hidden
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: '50%',
                    backgroundColor: tokens.primary,
                    color: tokens.primaryText,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                  }}
                >
                  ?
                </span>
              )}
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 700, color: tokens.text }}>
                  {[user.lastName, user.firstName, user.middleName].filter(Boolean).join(' ') ||
                    user.email}
                </p>
                <p className="text-xs" style={{ color: tokens.textSecondary }}>
                  {user.email}
                </p>
              </div>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: 8,
                marginTop: 12,
                fontSize: 13,
                color: tokens.textSecondary,
                flexWrap: 'wrap',
              }}
            >
              <span>
                {t('profile:verificationRow')}: {t('profile:verificationNone')}
              </span>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setMsg(t('profile:verificationNote'))}
              >
                {t('profile:verificationApply')}
              </Button>
            </div>
          </Card>

          <div
            className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_210px]"
            style={{ alignItems: 'start' }}
          >
            <div className="flex min-w-0 flex-col gap-4">
              <Card elevation="elevated" padding="normal" style={{ color: tokens.text }}>
                <h2
                  id="sec-personal"
                  className="mb-3 text-lg font-semibold"
                  style={{ color: tokens.text }}
                >
                  {t('profile:secPersonal')}
                </h2>
                <div
                  style={{
                    display: 'grid',
                    gap: 12,
                    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  }}
                >
                  <label style={field}>
                    {t('profile:lastName')} *
                    <input
                      value={form.lastName}
                      style={inputStyle}
                      onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                    />
                  </label>
                  <label style={field}>
                    {t('profile:firstName')} *
                    <input
                      value={form.firstName}
                      style={inputStyle}
                      onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                    />
                  </label>
                  <label style={field}>
                    {t('profile:middleName')}
                    <input
                      value={form.middleName}
                      style={inputStyle}
                      onChange={(e) => setForm({ ...form, middleName: e.target.value })}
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
                    {t('profile:statusPlaceholder')}
                    <input
                      value={form.statusText}
                      maxLength={200}
                      style={inputStyle}
                      onChange={(e) => setForm({ ...form, statusText: e.target.value })}
                    />
                  </label>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                  {STATUS_EMOJI.map((em) => (
                    <button
                      key={em}
                      type="button"
                      aria-label={em}
                      onClick={() =>
                        setForm({ ...form, statusText: (form.statusText + em).slice(0, 200) })
                      }
                      style={{
                        fontSize: 20,
                        lineHeight: 1,
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                      }}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </Card>

              <Card elevation="elevated" padding="normal" style={{ color: tokens.text }}>
                <h2
                  id="sec-contacts"
                  className="mb-3 text-lg font-semibold"
                  style={{ color: tokens.text }}
                >
                  {t('profile:secContacts')}
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <label style={field}>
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
                  <label style={field}>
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
              </Card>

              <Card elevation="elevated" padding="normal" style={{ color: tokens.text }}>
                <h2
                  id="sec-geo"
                  className="mb-3 text-lg font-semibold"
                  style={{ color: tokens.text }}
                >
                  {t('profile:secGeo')}
                </h2>
                <div
                  style={{
                    display: 'grid',
                    gap: 12,
                    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  }}
                >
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
                  {/* Церковь: выбор из одобренного каталога; подтягивается в «Подробнее» */}
                  <label style={{ ...field, gridColumn: '1 / -1' }}>
                    {t('profile:churchField')}
                    <select
                      value={form.churchId || (form.churchCustom ? '__custom' : '')}
                      style={inputStyle}
                      onChange={(e) => {
                        const v = e.target.value;
                        if (v === '__custom') setForm({ ...form, churchId: '' });
                        else setForm({ ...form, churchId: v, churchCustom: '' });
                      }}
                    >
                      <option value="">—</option>
                      {churches.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} — {c.city}
                        </option>
                      ))}
                      <option value="__custom">{t('profile:churchCustomOption')}</option>
                    </select>
                  </label>
                  {!form.churchId && (
                    <label style={{ ...field, gridColumn: '1 / -1' }}>
                      {t('profile:churchCustomOption')}
                      <input
                        value={form.churchCustom}
                        maxLength={120}
                        style={inputStyle}
                        placeholder={t('profile:churchCustomOption')}
                        onChange={(e) => setForm({ ...form, churchCustom: e.target.value })}
                      />
                      <span style={{ fontSize: 11, color: tokens.textSecondary }}>
                        {t('profile:churchUnverifiedHint')}
                      </span>
                    </label>
                  )}
                </div>
              </Card>

              <Card elevation="elevated" padding="normal" style={{ color: tokens.text }}>
                <h2
                  id="sec-security"
                  className="mb-3 text-lg font-semibold"
                  style={{ color: tokens.text }}
                >
                  {t('profile:secSecurity')}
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

              <Card elevation="elevated" padding="normal">
                <h2
                  id="sec-appearance"
                  className="mb-3 text-lg font-semibold"
                  style={{ color: tokens.text }}
                >
                  {t('profile:secAppearance')}
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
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

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <Button
                  disabled={busy || !form.lastName.trim() || !form.firstName.trim()}
                  onClick={() => void onSave()}
                >
                  {t('profile:save')}
                </Button>
                {msg && (
                  <span
                    className="text-sm"
                    style={{
                      color:
                        msg === t('profile:saved') || msg === t('profile:phoneVerified')
                          ? tokens.success
                          : tokens.danger,
                    }}
                  >
                    {msg}
                  </span>
                )}
              </div>
            </div>

            <Card
              elevation="elevated"
              padding="compact"
              className="hidden lg:block"
              style={{ position: 'sticky', top: 72 }}
            >
              <nav style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {SECTIONS.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => scrollTo(id)}
                    style={{
                      textAlign: 'left',
                      padding: '8px 10px',
                      borderRadius: tokens.radiusButton,
                      fontSize: 13,
                      color: tokens.text,
                      backgroundColor: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    {sectionLabels[id]}
                  </button>
                ))}
              </nav>
            </Card>
          </div>
        </div>
      </div>
    </main>
  );
}
