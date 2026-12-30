import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

export const ROLE_ORDER = [
  'bishop',
  'pastor',
  'prophet',
  'teacher',
  'worship',
  'deacon',
  'member',
] as const;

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
export interface ChurchPhotoDto {
  id: string;
  url: string;
  caption: string | null;
}
export interface ChurchDetail extends ChurchListItem {
  description: string | null;
  address: string | null;
  websiteUrl: string | null;
  members: ChurchMemberDto[];
  photos: ChurchPhotoDto[];
}
export type GeoTree = Array<{
  country: string;
  regions: Array<{ name: string | null; cities: string[] }>;
}>;
export interface ChurchFilter {
  country?: string;
  region?: string;
  city?: string;
  q?: string;
}

@Injectable()
export class ChurchesService {
  constructor(private readonly prisma: PrismaService) {}

  async geo(): Promise<GeoTree> {
    const rows = await this.prisma.church.findMany({
      where: { status: 'approved' },
      select: { country: true, region: true, city: true },
      distinct: ['country', 'region', 'city'],
      orderBy: [{ country: 'asc' }, { region: 'asc' }, { city: 'asc' }],
    });
    const tree: GeoTree = [];
    for (const r of rows) {
      let c = tree.find((x) => x.country === r.country);
      if (!c) {
        c = { country: r.country, regions: [] };
        tree.push(c);
      }
      let reg = c.regions.find((x) => x.name === r.region);
      if (!reg) {
        reg = { name: r.region, cities: [] };
        c.regions.push(reg);
      }
      if (!reg.cities.includes(r.city)) reg.cities.push(r.city);
    }
    return tree;
  }

  async list(f: ChurchFilter): Promise<ChurchListItem[]> {
    const rows = await this.prisma.church.findMany({
      where: {
        status: 'approved',
        ...(f.country
          ? { country: { equals: f.country, mode: 'insensitive' as const } }
          : {}),
        ...(f.region
          ? { region: { equals: f.region, mode: 'insensitive' as const } }
          : {}),
        ...(f.city
          ? { city: { equals: f.city, mode: 'insensitive' as const } }
          : {}),
        ...(f.q
          ? {
              OR: [
                { name: { contains: f.q, mode: 'insensitive' as const } },
                {
                  denomination: { contains: f.q, mode: 'insensitive' as const },
                },
              ],
            }
          : {}),
      },
      orderBy: [{ country: 'asc' }, { city: 'asc' }, { name: 'asc' }],
      take: 100,
    });
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      denomination: r.denomination,
      country: r.country,
      region: r.region,
      city: r.city,
      memberCount: r.memberCount,
      photoUrl: r.photoUrl,
    }));
  }

  async detail(id: string): Promise<ChurchDetail> {
    const church = await this.prisma.church.findFirst({
      where: { id, status: 'approved' },
      include: { members: true, photos: { orderBy: { createdAt: 'asc' } } },
    });
    if (!church)
      throw new NotFoundException({
        code: 'church_not_found',
        message: 'Church not found',
      });
    const members = church.members.slice().sort((a, b) => {
      const ia = (ROLE_ORDER as readonly string[]).indexOf(a.role);
      const ib = (ROLE_ORDER as readonly string[]).indexOf(b.role);
      return (
        (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) ||
        a.sortOrder - b.sortOrder
      );
    });
    return {
      id: church.id,
      name: church.name,
      denomination: church.denomination,
      country: church.country,
      region: church.region,
      city: church.city,
      memberCount: church.memberCount,
      photoUrl: church.photoUrl,
      description: church.description,
      address: church.address,
      websiteUrl: church.websiteUrl,
      members: members.map((m) => ({
        id: m.id,
        fullName: m.fullName,
        role: m.role,
        photoUrl: m.photoUrl,
        userId: m.userId,
      })),
      photos: church.photos.map((p) => ({
        id: p.id,
        url: p.url,
        caption: p.caption,
      })),
    };
  }
}
