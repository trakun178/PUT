'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Button, Card, useTheme } from '@put/ui';
import { useAuth } from '@/lib/auth-context';
import {
  apiAddPhoto,
  apiDeletePhoto,
  apiListPhotos,
  compressCover,
  compressPhoto,
  type ProfileUser,
  type UserPhotoDto,
} from '@/lib/auth-api';
import {
  apiArchivePost,
  apiCreatePost,
  apiDeletePost,
  apiListPosts,
  type PostDto,
  type PostScope,
} from '@/lib/posts-api';
import { ProfileNav } from '@/components/ProfileNav';
import { IconPin, IconInfo } from '@/components/icons';

const pill = (fg: string, bg: string, bd: string): CSSProperties => ({
  height: 32,
  padding: '0 12px',
  display: 'inline-flex',
  alignItems: 'center',
  borderRadius: 999,
  backgroundColor: bg,
  border: `1px solid ${bd}`,
  color: fg,
  fontSize: 13,
});

function accountAge(days: number, t: (k: string, o?: Record<string, unknown>) => string): string {
  if (days < 30) return t('profile:ageDays', { count: days });
  if (days < 365) return t('profile:ageMonths', { count: Math.floor(days / 30) });
  return t('profile:ageYears', { count: Math.floor(days / 365) });
}
function initialsOf(u: ProfileUser): string {
  if (u.firstName || u.lastName)
    return ((u.firstName?.charAt(0) ?? '') + (u.lastName?.charAt(0) ?? '')).toUpperCase() || 'Г';
  const p = (u.fullName ?? u.displayName ?? u.email ?? '').trim().split(/\s+/).filter(Boolean);
  if (p.length >= 2) return (p[1].charAt(0) + p[0].charAt(0)).toUpperCase();
  return (p[0]?.charAt(0) ?? 'Г').toUpperCase();
}

type Tab = 'photos' | 'moments' | 'achieve';

export default function AccountPage() {
  const router = useRouter();
  const { t, i18n } = useTranslation(['profile', 'common']);
  const { tokens } = useTheme();
  const { user, status, uploadAvatar, uploadCover } = useAuth();
  const lang: 'ru' | 'en' = i18n.language === 'en' ? 'en' : 'ru';

  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const storyInputRef = useRef<HTMLInputElement | null>(null);
  const albumInputRef = useRef<HTMLInputElement | null>(null);
  const postPhotosRef = useRef<HTMLInputElement | null>(null);
  const avatarWrapRef = useRef<HTMLDivElement | null>(null);
  const moreWrapRef = useRef<HTMLDivElement | null>(null);

  const [cover, setCover] = useState<string | null>(null);
  const [photos, setPhotos] = useState<UserPhotoDto[]>([]);
  const [tab, setTab] = useState<Tab>('photos');
  const [avatarMenu, setAvatarMenu] = useState(false);
  const [moreMenu, setMoreMenu] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [wallScope, setWallScope] = useState<PostScope>('main');
  const [posts, setPosts] = useState<PostDto[]>([]);
  const [postText, setPostText] = useState('');
  const [postImgs, setPostImgs] = useState<string[]>([]);

  useEffect(() => {
    setCover(user?.coverUrl ?? null);
  }, [user?.coverUrl]);
  const loadPhotos = useCallback(async () => {
    try {
      setPhotos(await apiListPhotos());
    } catch {
      setPhotos([]);
    }
  }, []);
  const loadWall = useCallback(async () => {
    try {
      setPosts(await apiListPosts(wallScope));
    } catch {
      setPosts([]);
    }
  }, [wallScope]);
  useEffect(() => {
    if (status === 'authed') {
      void loadPhotos();
      void loadWall();
    }
  }, [status, loadPhotos, loadWall]);
  useEffect(() => {
    if (!avatarMenu && !moreMenu) return;
    const close = (e: MouseEvent) => {
      if (avatarWrapRef.current && !avatarWrapRef.current.contains(e.target as Node))
        setAvatarMenu(false);
      if (moreWrapRef.current && !moreWrapRef.current.contains(e.target as Node))
        setMoreMenu(false);
    };
    window.addEventListener('mousedown', close);
    return () => window.removeEventListener('mousedown', close);
  }, [avatarMenu, moreMenu]);
  useEffect(() => {
    if (!note) return;
    const id = setTimeout(() => setNote(null), 3600);
    return () => clearTimeout(id);
  }, [note]);

  async function onPickCover(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      const dataUrl = await compressCover(file);
      await uploadCover(dataUrl);
      setCover(dataUrl);
    } catch {
      setNote(t('profile:saveError'));
    } finally {
      setBusy(false);
    }
  }
  async function onPickAvatar(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      await uploadAvatar(await compressPhoto(file));
      setAvatarMenu(false);
    } catch {
      setNote(t('profile:saveError'));
    } finally {
      setBusy(false);
    }
  }
  function onAddPhoto(kind: 'album' | 'story') {
    return async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;
      setBusy(true);
      try {
        await apiAddPhoto({ kind, dataUrl: await compressPhoto(file) });
        await loadPhotos();
        if (kind === 'story') setNote(t('profile:story24h'));
      } catch {
        setNote(t('profile:saveError'));
      } finally {
        setBusy(false);
      }
    };
  }
  async function onDeletePhoto(id: string) {
    if (!window.confirm(t('profile:deletePhotoConfirm'))) return;
    try {
      await apiDeletePhoto(id);
      await loadPhotos();
    } catch {
      setNote(t('profile:saveError'));
    }
  }
  async function onPickPostPhotos(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []).slice(0, 4 - postImgs.length);
    e.target.value = '';
    if (files.length === 0) return;
    setBusy(true);
    try {
      const next = [...postImgs];
      for (const f of files) next.push(await compressPhoto(f));
      setPostImgs(next.slice(0, 4));
    } catch {
      setNote(t('profile:saveError'));
    } finally {
      setBusy(false);
    }
  }
  async function onPublish() {
    const text = postText.trim();
    if (!text && postImgs.length === 0) return;
    setBusy(true);
    try {
      await apiCreatePost({ text: text || '📷', images: postImgs });
      setPostText('');
      setPostImgs([]);
      setWallScope('main');
      await loadWall();
    } catch {
      setNote(t('profile:saveError'));
    } finally {
      setBusy(false);
    }
  }
  async function onPostArchive(id: string, archived: boolean) {
    try {
      await apiArchivePost(id, archived);
      await loadWall();
    } catch {
      setNote(t('profile:saveError'));
    }
  }
  async function onPostDelete(id: string) {
    if (!window.confirm(t('profile:postDeleteConfirm'))) return;
    try {
      await apiDeletePost(id);
      await loadWall();
    } catch {
      setNote(t('profile:saveError'));
    }
  }

  if (status !== 'authed' || !user) {
    return (
      <main className="min-h-screen p-4 md:p-8" style={{ backgroundColor: tokens.background }}>
        <div className="mx-auto max-w-[560px]">
          <Card elevation="elevated" padding="normal">
            <p className="text-sm" style={{ color: tokens.textSecondary }}>
              {t('profile:guestStatus')}
            </p>
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <Button size="sm" onClick={() => router.push('/signin')}>
                {t('profile:signIn')}
              </Button>
              <Button size="sm" variant="secondary" onClick={() => router.push('/signup')}>
                {t('profile:register')}
              </Button>
            </div>
          </Card>
        </div>
      </main>
    );
  }

  const displayName =
    [user.lastName, user.firstName, user.middleName].filter(Boolean).join(' ') ||
    (user.fullName ?? user.displayName ?? user.email ?? '').trim();
  const stories = photos.filter((p) => p.kind === 'story');
  const album = photos.filter((p) => p.kind === 'album');
  const ageDays = Math.max(
    0,
    Math.floor((Date.now() - new Date(user.createdAt).getTime()) / 86400000),
  );
  const points = user.streakLongest * 10 + ageDays;
  const level = Math.floor(points / 100) + 1;
  const toNext = 100 - (points % 100);
  const badges = [
    user.streakLongest >= 7 ? t('profile:badge7') : null,
    user.streakLongest >= 30 ? t('profile:badge30') : null,
    ageDays >= 365 ? t('profile:badgeYear') : null,
  ].filter(Boolean) as string[];
  const hasStory = stories.length > 0;
  const churchLabel = user.church
    ? `${user.church.name} — ${user.church.city}`
    : user.churchCustom
      ? user.churchCustom
      : '—';

  const menuStyle: CSSProperties = {
    position: 'absolute',
    top: 'calc(100% + 6px)',
    right: 0,
    zIndex: 30,
    minWidth: 220,
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
    padding: 6,
    borderRadius: tokens.radiusCard,
    backgroundColor: tokens.surface,
    border: `1px solid ${tokens.border}`,
    boxShadow: tokens.shadowMd,
  };
  const menuItem: CSSProperties = {
    textAlign: 'left',
    padding: '8px 10px',
    borderRadius: tokens.radiusButton,
    fontSize: 14,
    color: tokens.text,
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
  };
  const tabs: Array<{ id: Tab; label: string }> = [
    { id: 'photos', label: t('profile:tabPhotos') },
    { id: 'moments', label: t('profile:tabMoments') },
    { id: 'achieve', label: t('profile:tabAchievements') },
  ];
  const wallTabs: Array<{ id: PostScope; label: string }> = [
    { id: 'main', label: t('profile:tabMain') },
    { id: 'mine', label: t('profile:tabMine') },
    { id: 'archive', label: t('profile:tabArchive') },
  ];
  const fmtDate = (iso: string) =>
    new Date(iso).toLocaleDateString(lang === 'en' ? 'en-US' : 'ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

  return (
    <main className="min-h-screen p-4 md:p-8" style={{ backgroundColor: tokens.background }}>
      <div
        className="mx-auto grid w-full max-w-[1160px] gap-4 md:grid-cols-[230px_minmax(0,1fr)]"
        style={{ alignItems: 'start' }}
      >
        <aside className="hidden md:flex md:flex-col" style={{ gap: 16 }}>
          <ProfileNav active="profile" />
          {/* Рекламный блок: честная заглушка до Этапа 10 (ADR-027) */}
          <Card elevation="elevated" padding="compact">
            <p style={{ fontWeight: 700, color: tokens.text, fontSize: 14 }}>
              {t('profile:adsTitle')}
            </p>
            <p style={{ fontSize: 12, color: tokens.textSecondary, marginTop: 6 }}>
              {t('profile:adsNote')}
            </p>
            <Link
              href="/donate"
              style={{ display: 'inline-block', marginTop: 8, fontSize: 13, color: tokens.link }}
            >
              {t('profile:adsDonate')}
            </Link>
          </Card>
        </aside>

        <div className="flex min-w-0 flex-col gap-4">
          {/* Карточка профиля */}
          <Card elevation="elevated" padding="none" style={{ overflow: 'visible' }}>
            <div
              style={{
                position: 'relative',
                width: '100%',
                aspectRatio: '16 / 5',
                maxHeight: 280,
                borderRadius: `${tokens.radiusCard}px ${tokens.radiusCard}px 0 0`,
                overflow: 'hidden',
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
              <button
                type="button"
                onClick={() => coverInputRef.current?.click()}
                disabled={busy}
                style={{
                  position: 'absolute',
                  right: 12,
                  top: 12,
                  fontSize: 12,
                  color: '#fff',
                  padding: '6px 12px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(8,20,32,0.6)',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                ✎ {t('profile:coverUpload')}
              </button>
              <input
                ref={coverInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => void onPickCover(e)}
              />
            </div>

            <div
              style={{
                padding: '0 20px 20px',
                display: 'flex',
                gap: 20,
                alignItems: 'flex-start',
                flexWrap: 'wrap',
              }}
            >
              <div
                ref={avatarWrapRef}
                style={{
                  position: 'relative',
                  width: 150,
                  height: 150,
                  marginTop: -75,
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    width: 150,
                    height: 150,
                    borderRadius: '50%',
                    padding: hasStory ? 4 : 0,
                    background: hasStory
                      ? 'conic-gradient(#00E5FF, #D500F9, #FFD54F, #00E5FF)'
                      : 'transparent',
                    display: 'inline-flex',
                  }}
                >
                  <div
                    style={{
                      width: '100%',
                      height: '100%',
                      borderRadius: '50%',
                      overflow: 'hidden',
                      border: `4px solid ${tokens.surface}`,
                      backgroundColor: tokens.surface,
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
                          width: '100%',
                          height: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: tokens.primary,
                          color: tokens.primaryText,
                          fontSize: 44,
                          fontWeight: 700,
                        }}
                      >
                        {initialsOf(user)}
                      </span>
                    )}
                  </div>
                </div>
                <span
                  aria-hidden
                  onClick={() => setAvatarMenu((v) => !v)}
                  style={{
                    position: 'absolute',
                    right: 6,
                    bottom: 6,
                    width: 30,
                    height: 30,
                    borderRadius: '50%',
                    backgroundColor: tokens.primary,
                    color: tokens.primaryText,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 20,
                    fontWeight: 700,
                    cursor: 'pointer',
                    border: `2px solid ${tokens.surface}`,
                  }}
                >
                  +
                </span>
                {avatarMenu && (
                  <div style={{ ...menuStyle, left: 0, right: 'auto' }}>
                    <button
                      type="button"
                      style={menuItem}
                      onClick={() => avatarInputRef.current?.click()}
                    >
                      {t('profile:menuUpload')}
                    </button>
                    <button
                      type="button"
                      style={menuItem}
                      onClick={() => storyInputRef.current?.click()}
                    >
                      {t('profile:addStory')}
                    </button>
                    <button
                      type="button"
                      style={menuItem}
                      onClick={() => {
                        setAvatarMenu(false);
                        router.push('/account/settings');
                      }}
                    >
                      {t('profile:editProfile')}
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
                <input
                  ref={storyInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => void onAddPhoto('story')(e)}
                />
              </div>

              <div style={{ flex: 1, minWidth: 240, paddingTop: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <h1
                    style={{
                      color: tokens.text,
                      fontWeight: 700,
                      fontSize: 'clamp(18px, 3.5vw, 26px)',
                    }}
                  >
                    {displayName}
                  </h1>
                  {user.isVerified && (
                    <span
                      title={t('profile:verifiedAccount')}
                      style={{ color: tokens.primary, fontWeight: 700 }}
                    >
                      ✔
                    </span>
                  )}
                </div>
                {user.statusText && (
                  <p className="text-sm" style={{ color: tokens.text, marginTop: 2 }}>
                    {user.statusText}
                  </p>
                )}
                {user.city && (
                  <p
                    className="text-sm"
                    style={{
                      color: tokens.textSecondary,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      marginTop: 4,
                    }}
                  >
                    <IconPin width={14} height={14} />
                    {user.city}
                    {user.region ? `, ${user.region}` : ''}
                  </p>
                )}

                {/* Одна строка: Подробнее слева, кнопки справа (пункт 2 владельца) */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    marginTop: 10,
                    flexWrap: 'wrap',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setAboutOpen((v) => !v)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: 13,
                      color: tokens.link,
                      padding: 0,
                    }}
                  >
                    <IconInfo width={15} height={15} />
                    {t('profile:tabAbout')}
                  </button>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => router.push('/account/settings')}
                    >
                      {t('profile:editProfile')}
                    </Button>
                    <div ref={moreWrapRef} style={{ position: 'relative' }}>
                      <Button
                        size="sm"
                        variant="secondary"
                        aria-expanded={moreMenu}
                        onClick={() => setMoreMenu((v) => !v)}
                      >
                        {t('profile:moreMenu')} ⌄
                      </Button>
                      {moreMenu && (
                        <div style={menuStyle}>
                          <button
                            type="button"
                            style={menuItem}
                            onClick={() => {
                              setMoreMenu(false);
                              router.push('/donate');
                            }}
                          >
                            {t('common:donate')}
                          </button>
                          <button
                            type="button"
                            style={menuItem}
                            onClick={() => {
                              setMoreMenu(false);
                              router.push('/home');
                            }}
                          >
                            {t('common:navHome')}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Подробнее раскрывается в ЭТОЙ же карточке (пункт 3 владельца) */}
                {aboutOpen && (
                  <dl
                    style={{
                      margin: '10px 0 0',
                      display: 'grid',
                      gridTemplateColumns: 'auto 1fr',
                      gap: '6px 16px',
                      fontSize: 13,
                    }}
                  >
                    <dt style={{ color: tokens.textSecondary }}>{t('profile:churchField')}</dt>
                    <dd style={{ color: tokens.text, margin: 0 }}>
                      {churchLabel}
                      {!user.church && user.churchCustom && (
                        <span style={{ color: tokens.textSecondary, fontSize: 11 }}>
                          {' '}
                          · {t('profile:churchUnverified')}
                        </span>
                      )}
                    </dd>
                    <dt style={{ color: tokens.textSecondary }}>{t('profile:country')}</dt>
                    <dd style={{ color: tokens.text, margin: 0 }}>{user.country || '—'}</dd>
                    <dt style={{ color: tokens.textSecondary }}>{t('profile:region')}</dt>
                    <dd style={{ color: tokens.text, margin: 0 }}>{user.region || '—'}</dd>
                    <dt style={{ color: tokens.textSecondary }}>{t('profile:phone')}</dt>
                    <dd style={{ color: tokens.text, margin: 0 }}>
                      {user.phone || '—'}
                      {user.phoneVerified ? ' ✓' : ''}
                    </dd>
                    <dt style={{ color: tokens.textSecondary }}>{t('profile:email')}</dt>
                    <dd style={{ color: tokens.text, margin: 0 }}>
                      {user.email}
                      {user.emailVerified ? ' ✓' : ''}
                    </dd>
                    <dt style={{ color: tokens.textSecondary }}>{t('profile:birthDate')}</dt>
                    <dd style={{ color: tokens.text, margin: 0 }}>{user.birthDate || '—'}</dd>
                    <dt style={{ color: tokens.textSecondary }}>{t('profile:verificationRow')}</dt>
                    <dd style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ color: tokens.textSecondary }}>
                        {t('profile:verificationNone')}
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setNote(t('profile:verificationNote'))}
                      >
                        {t('profile:verificationApply')}
                      </Button>
                    </dd>
                  </dl>
                )}
                {note && (
                  <p role="status" className="mt-2 text-xs" style={{ color: tokens.accent }}>
                    {note}
                  </p>
                )}
              </div>
            </div>
          </Card>

          {/* Вкладки: Фото / Моменты / Достижения (без «Подробнее») */}
          <Card elevation="elevated" padding="compact">
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {tabs.map((tb) => (
                <Button
                  key={tb.id}
                  size="sm"
                  variant={tab === tb.id ? 'primary' : 'ghost'}
                  onClick={() => setTab(tb.id)}
                >
                  {tb.label}
                </Button>
              ))}
            </div>
          </Card>

          {tab === 'photos' && (
            <Card elevation="elevated" padding="normal">
              <div
                style={{
                  display: 'grid',
                  gap: 8,
                  gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
                }}
              >
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    aspectRatio: '1',
                    border: `1px dashed ${tokens.border}`,
                    borderRadius: tokens.radiusButton,
                    color: tokens.textSecondary,
                    cursor: 'pointer',
                    fontSize: 30,
                  }}
                >
                  +
                  <input
                    ref={albumInputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => void onAddPhoto('album')(e)}
                  />
                </label>
                {album.map((p) => (
                  <div
                    key={p.id}
                    style={{
                      position: 'relative',
                      aspectRatio: '1',
                      borderRadius: tokens.radiusButton,
                      overflow: 'hidden',
                      border: `1px solid ${tokens.border}`,
                    }}
                  >
                    <img
                      src={p.url}
                      alt={p.caption ?? ''}
                      onClick={() => setLightbox(p.url)}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        cursor: 'pointer',
                      }}
                    />
                    <button
                      type="button"
                      aria-label={t('profile:deletePhotoConfirm')}
                      onClick={() => void onDeletePhoto(p.id)}
                      style={{
                        position: 'absolute',
                        top: 6,
                        right: 6,
                        width: 24,
                        height: 24,
                        borderRadius: '50%',
                        border: 'none',
                        backgroundColor: 'rgba(8,20,32,0.65)',
                        color: '#fff',
                        cursor: 'pointer',
                        fontSize: 12,
                      }}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
              {album.length === 0 && (
                <p className="mt-3 text-sm" style={{ color: tokens.textSecondary }}>
                  {t('profile:photosEmpty')}
                </p>
              )}
            </Card>
          )}

          {tab === 'moments' && (
            <Card elevation="elevated" padding="normal">
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 72,
                    height: 72,
                    borderRadius: '50%',
                    border: `1px dashed ${tokens.border}`,
                    color: tokens.textSecondary,
                    cursor: 'pointer',
                    fontSize: 26,
                  }}
                >
                  +
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => void onAddPhoto('story')(e)}
                  />
                </label>
                {stories.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setLightbox(s.url)}
                    style={{
                      width: 72,
                      height: 72,
                      borderRadius: '50%',
                      padding: 3,
                      background: 'conic-gradient(#00E5FF, #D500F9, #FFD54F, #00E5FF)',
                      border: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    <img
                      src={s.url}
                      alt={s.caption ?? ''}
                      style={{
                        width: '100%',
                        height: '100%',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: `3px solid ${tokens.surface}`,
                      }}
                    />
                  </button>
                ))}
              </div>
              <p className="mt-3 text-xs" style={{ color: tokens.textSecondary }}>
                {t('profile:story24h')}
              </p>
              {stories.length === 0 && (
                <p className="mt-1 text-sm" style={{ color: tokens.textSecondary }}>
                  {t('profile:momentsEmpty')}
                </p>
              )}
            </Card>
          )}

          {tab === 'achieve' && (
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
          )}

          {/* Композер поста */}
          <Card elevation="elevated" padding="normal">
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt=""
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    objectFit: 'cover',
                    flexShrink: 0,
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
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  {initialsOf(user)}
                </span>
              )}
              <div
                style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 8 }}
              >
                <textarea
                  value={postText}
                  maxLength={4000}
                  onChange={(e) => setPostText(e.target.value)}
                  placeholder={t('profile:postPlaceholder')}
                  style={{
                    minHeight: 64,
                    padding: 10,
                    backgroundColor: tokens.surface,
                    color: tokens.text,
                    border: `1px solid ${tokens.border}`,
                    borderRadius: tokens.radiusButton,
                    fontSize: 14,
                    resize: 'vertical',
                    fontFamily: 'inherit',
                  }}
                />
                {postImgs.length > 0 && (
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {postImgs.map((src, i) => (
                      <div
                        key={i}
                        style={{
                          position: 'relative',
                          width: 72,
                          height: 72,
                          borderRadius: tokens.radiusButton,
                          overflow: 'hidden',
                          border: `1px solid ${tokens.border}`,
                        }}
                      >
                        <img
                          src={src}
                          alt=""
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        <button
                          type="button"
                          aria-label="✕"
                          onClick={() => setPostImgs(postImgs.filter((_, x) => x !== i))}
                          style={{
                            position: 'absolute',
                            top: 2,
                            right: 2,
                            width: 20,
                            height: 20,
                            borderRadius: '50%',
                            border: 'none',
                            backgroundColor: 'rgba(8,20,32,0.65)',
                            color: '#fff',
                            cursor: 'pointer',
                            fontSize: 10,
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => postPhotosRef.current?.click()}
                  >
                    {t('profile:postAttach')}
                  </Button>
                  <input
                    ref={postPhotosRef}
                    type="file"
                    accept="image/*"
                    multiple
                    hidden
                    onChange={(e) => void onPickPostPhotos(e)}
                  />
                  <Button
                    size="sm"
                    disabled={busy || (!postText.trim() && postImgs.length === 0)}
                    onClick={() => void onPublish()}
                  >
                    {t('profile:postPublish')}
                  </Button>
                </div>
              </div>
            </div>
          </Card>

          {/* Стена: Главная / Мои посты / Архив */}
          <Card elevation="elevated" padding="normal">
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
              {wallTabs.map((wt) => (
                <Button
                  key={wt.id}
                  size="sm"
                  variant={wallScope === wt.id ? 'primary' : 'ghost'}
                  onClick={() => setWallScope(wt.id)}
                >
                  {wt.label}
                </Button>
              ))}
            </div>
            {posts.length === 0 && (
              <p className="text-sm" style={{ color: tokens.textSecondary }}>
                {wallScope === 'archive' ? t('profile:postsEmptyArchive') : t('profile:postsEmpty')}
              </p>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {posts.map((p) => (
                <article
                  key={p.id}
                  style={{
                    border: `1px solid ${tokens.border}`,
                    borderRadius: tokens.radiusButton,
                    padding: 12,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {user.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt=""
                        style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' }}
                      />
                    ) : (
                      <span
                        aria-hidden
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: '50%',
                          backgroundColor: tokens.primary,
                          color: tokens.primaryText,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 13,
                          fontWeight: 700,
                        }}
                      >
                        {initialsOf(user)}
                      </span>
                    )}
                    <div style={{ flex: 1 }}>
                      <p style={{ fontWeight: 600, color: tokens.text, fontSize: 14 }}>
                        {displayName}
                      </p>
                      <p style={{ color: tokens.textSecondary, fontSize: 12 }}>
                        {fmtDate(p.createdAt)}
                      </p>
                    </div>
                  </div>
                  {p.text !== '📷' && (
                    <p
                      style={{
                        color: tokens.text,
                        fontSize: 14,
                        lineHeight: 1.6,
                        marginTop: 8,
                        whiteSpace: 'pre-wrap',
                      }}
                    >
                      {p.text}
                    </p>
                  )}
                  {p.images.length > 0 && (
                    <div
                      style={{
                        display: 'grid',
                        gap: 8,
                        gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                        marginTop: 8,
                      }}
                    >
                      {p.images.map((src, i) => (
                        <img
                          key={i}
                          src={src}
                          alt=""
                          onClick={() => setLightbox(src)}
                          style={{
                            width: '100%',
                            aspectRatio: '1',
                            objectFit: 'cover',
                            borderRadius: tokens.radiusButton,
                            border: `1px solid ${tokens.border}`,
                            cursor: 'pointer',
                          }}
                        />
                      ))}
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                    {wallScope === 'archive' ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => void onPostArchive(p.id, false)}
                      >
                        {t('profile:postUnarchive')}
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => void onPostArchive(p.id, true)}
                      >
                        {t('profile:postArchive')}
                      </Button>
                    )}
                    <Button size="sm" variant="ghost" onClick={() => void onPostDelete(p.id)}>
                      {t('profile:postDelete')}
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 70,
            backgroundColor: 'rgba(0,0,0,0.85)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            cursor: 'zoom-out',
          }}
        >
          <img
            src={lightbox}
            alt=""
            style={{ maxWidth: '92vw', maxHeight: '92vh', borderRadius: tokens.radiusButton }}
          />
        </div>
      )}
    </main>
  );
}
