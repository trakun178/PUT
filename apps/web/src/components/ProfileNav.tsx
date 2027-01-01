'use client';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { Card, useTheme } from '@put/ui';
import { SECTION_ICONS, type SectionIconKey } from '@/components/icons';

/**
 * Левая колонка разделов профиля (как в ВК): общая для страницы и настроек.
 * Пункта «Настройки» здесь нет по решению владельца (31.12.2026): вход в
 * настройки — через меню аватара и кнопку «Редактировать профиль».
 */
export function ProfileNav({ active }: { active: 'profile' | 'settings' }) {
  const { t } = useTranslation(['profile', 'common', 'home']);
  const { tokens } = useTheme();
  const pill = {
    fontSize: 11,
    padding: '2px 10px',
    borderRadius: 999,
    backgroundColor: tokens.background,
    border: `1px solid ${tokens.border}`,
    color: tokens.textSecondary,
  } as const;

  const sections: Array<{ icon: SectionIconKey; href: string; label: string; id: 'profile' }> = [
    { icon: 'profile', href: '/account', label: t('profile:navProfile'), id: 'profile' },
    { icon: 'bible', href: '/bible', label: t('common:navBible'), id: 'profile' },
    { icon: 'search', href: '/search', label: t('common:navSearch'), id: 'profile' },
    { icon: 'churches', href: '/churches', label: t('common:churches'), id: 'profile' },
    { icon: 'prayer', href: '/prayer', label: t('profile:navPrayer'), id: 'profile' },
    { icon: 'plans', href: '/plans', label: t('common:navPlans'), id: 'profile' },
  ];
  const soon: Array<[SectionIconKey, string]> = [
    ['feed', t('profile:soonFeed')],
    ['messenger', t('profile:soonMessenger')],
    ['friends', t('profile:soonFriends')],
    ['communities', t('profile:soonCommunities')],
    ['photos', t('profile:soonPhotos')],
    ['music', t('profile:soonMusic')],
    ['video', t('profile:soonVideo')],
    ['clips', t('profile:soonClips')],
    ['market', t('profile:soonMarket')],
  ];

  return (
    <Card elevation="elevated" padding="compact" style={{ position: 'sticky', top: 72 }}>
      <nav style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {sections.map((s) => {
          const Ico = SECTION_ICONS[s.icon];
          const isActive = active === 'profile' && s.href === '/account';
          return (
            <Link
              key={s.href}
              href={s.href}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '8px 10px',
                borderRadius: tokens.radiusButton,
                textDecoration: 'none',
                fontSize: 14,
                fontWeight: isActive ? 700 : 500,
                color: isActive ? tokens.primary : tokens.text,
                backgroundColor: isActive ? tokens.background : 'transparent',
              }}
            >
              <Ico width={20} height={20} />
              <span>{s.label}</span>
            </Link>
          );
        })}
        <div style={{ height: 1, backgroundColor: tokens.border, margin: '6px 0' }} />
        {soon.map(([key, label]) => {
          const Ico = SECTION_ICONS[key];
          return (
            <div
              key={key}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                padding: '8px 10px',
                fontSize: 13,
                color: tokens.textSecondary,
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                <Ico width={18} height={18} />
                {label}
              </span>
              <span style={pill}>{t('home:soonBadge')}</span>
            </div>
          );
        })}
      </nav>
    </Card>
  );
}
