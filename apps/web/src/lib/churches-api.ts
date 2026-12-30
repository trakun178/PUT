import { getJson } from '@/lib/bible-api';

export interface ChurchListItem {
  id: string;
  name: string;
  denomination: string | null;
  country: string;
  region: string | null;
  city: string;
  memberCount: number;
  photoUrl: string | null;
}
export interface ChurchMemberDto {
  id: string;
  fullName: string;
  role: string;
  photoUrl: string | null;
  userId: string | null;
}
export interface ChurchDetail extends ChurchListItem {
  description: string | null;
  address: string | null;
  websiteUrl: string | null;
  members: ChurchMemberDto[];
  photos: Array<{ id: string; url: string; caption: string | null }>;
}
export type GeoTree = Array<{
  country: string;
  regions: Array<{ name: string | null; cities: string[] }>;
}>;

export function fetchChurchGeo(): Promise<GeoTree> {
  return getJson('/churches/geo');
}
export function fetchChurches(f: {
  country?: string;
  region?: string;
  city?: string;
  q?: string;
}): Promise<ChurchListItem[]> {
  const qs = new URLSearchParams();
  if (f.country) qs.set('country', f.country);
  if (f.region) qs.set('region', f.region);
  if (f.city) qs.set('city', f.city);
  if (f.q) qs.set('q', f.q);
  const s = qs.toString();
  return getJson(`/churches${s ? `?${s}` : ''}`);
}
export function fetchChurch(id: string): Promise<ChurchDetail> {
  return getJson(`/churches/${encodeURIComponent(id)}`);
}
