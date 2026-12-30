'use client';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Card, SegmentedControl, useTheme, type SegmentOption } from '@put/ui';

const PRESETS = [100, 300, 500, 1000];
const PLEDGE_KEY = 'put.donate.pledges';

export default function DonatePage() {
  const { t, i18n } = useTranslation('common');
  const { tokens } = useTheme();
  const [amount, setAmount] = useState<number>(300);
  const [custom, setCustom] = useState<string>('');
  const [period, setPeriod] = useState<'once' | 'monthly'>('once');
  const [pledged, setPledged] = useState(false);

  const effective =
    custom.trim() !== '' && Number.isFinite(Number(custom)) && Number(custom) > 0
      ? Math.round(Number(custom))
      : amount;
  const currency = i18n.language === 'en' ? 'RUB' : '₽';
  const periodLabel = period === 'once' ? t('donateOnce') : t('donateMonthly');
  const periodOpts: SegmentOption<'once' | 'monthly'>[] = [
    { value: 'once', label: t('donateOnce') },
    { value: 'monthly', label: t('donateMonthly') },
  ];

  function submit() {
    // Честно: деньги не списываются — провайдера ещё нет (ADR-028).
    // Сохраняем конфигурацию как обещание поддержки.
    try {
      const list = JSON.parse(localStorage.getItem(PLEDGE_KEY) ?? '[]') as unknown[];
      list.push({ amount: effective, period, at: new Date().toISOString() });
      localStorage.setItem(PLEDGE_KEY, JSON.stringify(list));
    } catch {
      /* ignore */
    }
    setPledged(true);
  }

  return (
    <main className="min-h-screen p-4 md:p-8" style={{ backgroundColor: tokens.background }}>
      <div className="mx-auto flex w-full max-w-[560px] flex-col gap-4">
        <h1 className="text-2xl font-bold" style={{ color: tokens.text }}>
          {t('donateTitle')}
        </h1>

        <Card elevation="outlined" padding="normal">
          <h2 className="mb-2 text-lg font-semibold" style={{ color: tokens.text }}>
            {t('donateInfoTitle')}
          </h2>
          <ul className="list-disc pl-5 text-sm" style={{ color: tokens.textSecondary }}>
            <li>{t('donateInfoServers')}</li>
            <li>{t('donateInfoDev')}</li>
            <li>{t('donateInfoCharity')}</li>
            <li>{t('donateInfoContent')}</li>
          </ul>
        </Card>

        <Card elevation="elevated" padding="normal">
          <div className="flex flex-col gap-4">
            <div>
              <p className="mb-2 text-sm font-medium" style={{ color: tokens.text }}>
                {t('donateAmount')}
              </p>
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <Button
                    key={p}
                    size="sm"
                    variant={effective === p && custom === '' ? 'primary' : 'secondary'}
                    onClick={() => {
                      setAmount(p);
                      setCustom('');
                    }}
                  >
                    {p} {currency}
                  </Button>
                ))}
              </div>
              <input
                type="number"
                min={1}
                value={custom}
                placeholder={`${t('donateAmount')}, ${currency}`}
                onChange={(e) => setCustom(e.target.value)}
                className="mt-2 h-11 w-full px-3 outline-none"
                style={{
                  backgroundColor: tokens.surface,
                  color: tokens.text,
                  border: `1px solid ${tokens.border}`,
                  borderRadius: tokens.radiusButton,
                }}
              />
            </div>
            <div>
              <p className="mb-2 text-sm font-medium" style={{ color: tokens.text }}>
                {t('donatePeriod')}
              </p>
              <SegmentedControl
                options={periodOpts}
                value={period}
                onChange={setPeriod}
                ariaLabel={t('donatePeriod')}
              />
            </div>
            <p className="text-sm" style={{ color: tokens.textSecondary }}>
              {t('donateSummary', { amount: effective, currency, period: periodLabel })}
            </p>
            <Button size="lg" fullWidth onClick={submit}>
              {t('donateSubmit')}
            </Button>
            {pledged && (
              <p role="status" className="text-sm" style={{ color: tokens.success }}>
                {t('donatePledgeSaved')} {t('donateNotice')}
              </p>
            )}
          </div>
        </Card>

        <p className="text-xs" style={{ color: tokens.textSecondary }}>
          {t('donateThirdParty')}
        </p>
      </div>
    </main>
  );
}
