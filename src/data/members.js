// Membership & Loyalty Points System

export const INITIAL_MEMBERS = [
  {
    id: 'MEM-001',
    phone: '0812345678',
    name: 'น้องฟ้าใส (สายชานม)',
    pin: '1234',
    email: 'fah@neonboba.com',
    tier: 'Gold',
    points: 240,
    stamps: 8, // out of 10
    freeCupVouchers: 1,
    totalSpent: 2400,
    joinDate: '2026-08-10'
  },
  {
    id: 'MEM-002',
    phone: '0899998888',
    name: 'พี่กานต์ ม.เกษตร',
    pin: '1234',
    email: 'karn@neonboba.com',
    tier: 'Silver',
    points: 110,
    stamps: 4,
    freeCupVouchers: 0,
    totalSpent: 1100,
    joinDate: '2026-10-01'
  },
  {
    id: 'MEM-003',
    phone: '0951112233',
    name: 'น้องมิว สยามสแควร์',
    pin: '1234',
    email: 'mew@neonboba.com',
    tier: 'VIP',
    points: 580,
    stamps: 9,
    freeCupVouchers: 2,
    totalSpent: 5800,
    joinDate: '2026-05-12'
  }
];

export function getTierBadge(points) {
  if (points >= 500) return { name: 'VIP', color: '#F59E0B', discount: 10 };
  if (points >= 200) return { name: 'Gold', color: '#EAB308', discount: 5 };
  if (points >= 100) return { name: 'Silver', color: '#94A3B8', discount: 0 };
  return { name: 'Member', color: '#10B981', discount: 0 };
}
