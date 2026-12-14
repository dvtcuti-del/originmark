import type { AdminUser, RegistryRecord, Session } from './types';
import { groupHash, signatureFor } from './format';

const RECORDS_KEY = 'om.records.v2';
const USERS_KEY = 'om.users.v2';
const SESSION_KEY = 'om.session.v2';
const SETTINGS_KEY = 'om.settings.v2';

export interface RegistrySettings {
  orgName: string;
  supportEmail: string;
  address: string;
  jurisdiction: string;
}

const DEFAULT_SETTINGS: RegistrySettings = {
  orgName: 'OriginMark Registry',
  supportEmail: 'ho-so@originmark.registry',
  address: 'Tầng 4, 28 Lý Tự Trọng, Quận 1, TP. Hồ Chí Minh',
  jurisdiction: 'Việt Nam',
};

export const DEFAULT_PASSWORD = 'origin2026';

const DEFAULT_USERS: AdminUser[] = [
  {
    id: 'u-admin',
    name: 'Quản trị viên',
    email: 'admin',
    role: 'admin',
    createdAt: '2026-01-04T02:10:00Z',
    password: DEFAULT_PASSWORD,
  },
  {
    id: 'u-editor',
    name: 'Biên tập hồ sơ',
    email: 'editor',
    role: 'editor',
    createdAt: '2026-02-18T07:35:00Z',
    password: DEFAULT_PASSWORD,
  },
];

function seedRecords(): RegistryRecord[] {
  const base = {
    registryType: 'Certificate of Authorship',
    version: '1.0',
    representative: 'OriginMark Registry',
    hashAlgorithm: 'SHA-256' as const,
    notes: [
      'Hồ sơ được tạo từ dấu vân tay SHA-256 của tệp gốc.',
      'Dấu vân tay dùng để đối chiếu tính toàn vẹn của tệp.',
      'Thông tin chủ sở hữu do người đăng ký tự khai và chịu trách nhiệm.',
    ],
  };

  const mk = (
    partial: Omit<RegistryRecord, keyof typeof base | 'signature' | 'events' | 'image' | 'thumbnail' | 'fingerprintShort'> & {
      image: string;
      fingerprintShort?: string;
      events?: RegistryRecord['events'];
    }
  ): RegistryRecord => {
    const fingerprintShort = partial.fingerprintShort || groupHash(partial.hash).split('-').slice(0, 8).join('-');
    return {
      ...base,
      ...partial,
      thumbnail: partial.image,
      fingerprintShort,
      signature: signatureFor(partial.hash, partial.issuedAt),
      events:
        partial.events ||
        [
          { at: partial.registeredAt, kind: 'register', label: 'Ghi nhận dấu vân tay SHA-256' },
          { at: partial.issuedAt, kind: 'issue', label: `Cấp hồ sơ ${partial.id}` },
        ],
    } as RegistryRecord;
  };

  return [
    mk({
      id: 'OM-2026-0001',
      status: 'Verified',
      chainStatus: 'Intact',
      title: 'Bình minh trên phố cổ',
      subtitle: 'Hồ sơ chứng thực bản quyền hình ảnh',
      author: 'Nguyễn Minh Anh',
      copyrightHolder: 'Nguyễn Minh Anh',
      creator: 'Xưởng Sáng tạo Sài Gòn',
      license: 'All Rights Reserved',
      scope: 'Ảnh số, xuất bản trực tuyến, in ấn và trưng bày thương mại',
      jurisdiction: 'Việt Nam',
      registeredAt: '2026-07-30T01:41:47Z',
      issuedAt: '2026-07-30T01:41:47Z',
      expiresAt: 'Perpetual',
      image: '/generated/artwork-1.jpg',
      fingerprintShort: 'C5EB-83FE-A321-D6A9-3DDC-03E6-7272-CA8C',
      hash: 'C5EB83FEA321D6A93DDC03E6727272CA8C4B7F9D2E6A1C8F035E7B9D4A2C6F8E13',
      description:
        'Tác phẩm ghi lại khoảnh khắc sáng sớm trên tuyến phố cổ, thực hiện bằng máy ảnh film và scan độ phân giải cao.',
      sourceFileName: 'binh-minh-pho-co.tif',
      fileSize: 48213004,
      imageWidth: 4096,
      imageHeight: 4096,
      uploadedAt: '2026-07-30T01:38:02Z',
      package: 'Standard',
      tags: ['nhiếp ảnh', 'phố cổ', 'film'],
      events: [
        { at: '2026-07-30T01:38:02Z', kind: 'register', label: 'Tải tệp và băm SHA-256' },
        { at: '2026-07-30T01:41:47Z', kind: 'issue', label: 'Cấp hồ sơ OM-2026-0001' },
        { at: '2026-08-12T09:02:11Z', kind: 'verify', label: 'Xác minh công khai từ liên kết hồ sơ' },
      ],
    }),
    mk({
      id: 'OM-2026-0002',
      status: 'Verified',
      chainStatus: 'Intact',
      title: 'Hình học của buổi chiều',
      subtitle: 'Hồ sơ chứng thực bản quyền hình ảnh',
      author: 'Trần Bảo Châu',
      copyrightHolder: 'Studio Bảo Châu',
      creator: 'Studio Bảo Châu',
      license: 'CC BY-NC-ND 4.0',
      scope: 'Trưng bày phi thương mại, cổng thông tin học thuật',
      jurisdiction: 'Việt Nam',
      registeredAt: '2026-05-14T03:22:10Z',
      issuedAt: '2026-05-14T03:22:10Z',
      expiresAt: 'Perpetual',
      image: '/generated/artwork-2.jpg',
      hash: '27AE88C1F969A72B137A6F187592D9B70C8F8D8C197FB247EFAF20E9588B9705',
      description:
        'Nghiên cứu hình học trừu tượng trên nền giấy mỹ thuật, sử dụng ba tông màu giới hạn.',
      sourceFileName: 'hinh-hoc-chieu.png',
      fileSize: 1989162,
      imageWidth: 3200,
      imageHeight: 3200,
      uploadedAt: '2026-05-14T03:19:44Z',
      package: 'Standard',
      tags: ['trừu tượng', 'hình học'],
    }),
    mk({
      id: 'OM-2026-0003',
      status: 'Verified',
      chainStatus: 'Intact',
      title: 'Bản vẽ thực vật — Monstera',
      subtitle: 'Hồ sơ chứng thực bản quyền hình ảnh',
      author: 'Lê Hoàng Nam',
      copyrightHolder: 'Lê Hoàng Nam',
      creator: 'Nhà xuất bản Thực vật học',
      license: 'Editorial Use Only',
      scope: 'Ấn phẩm in, sách tham khảo, không dùng cho quảng cáo',
      jurisdiction: 'Việt Nam',
      registeredAt: '2026-03-02T08:11:00Z',
      issuedAt: '2026-03-02T08:11:00Z',
      expiresAt: 'Perpetual',
      image: '/generated/artwork-3.jpg',
      hash: '9A2CD32B33C61D018BFD0E04CE2DAFC0D05D28D5DD90E32A6EABD5DE73625D0A',
      description:
        'Bản vẽ minh hoạ thực vật theo phong cách bản in khoa học thế kỷ 19, mực nét mảnh và màu nước nhạt.',
      sourceFileName: 'monstera-plate.jpg',
      fileSize: 2425913,
      imageWidth: 2800,
      imageHeight: 2800,
      uploadedAt: '2026-03-02T08:07:19Z',
      package: 'Personal',
      tags: ['minh hoạ', 'thực vật'],
    }),
    mk({
      id: 'OM-2026-0004',
      status: 'Verified',
      chainStatus: 'Intact',
      title: 'Ánh sáng trong cầu thang',
      subtitle: 'Hồ sơ chứng thực bản quyền hình ảnh',
      author: 'Phạm Thu Hà',
      copyrightHolder: 'Phạm Thu Hà',
      creator: 'Phòng ảnh Kiến trúc',
      license: 'Commercial Exclusive',
      scope: 'Chiến dịch thương mại, in ấn khổ lớn, quảng cáo ngoài trời',
      jurisdiction: 'Việt Nam',
      registeredAt: '2026-09-19T06:45:30Z',
      issuedAt: '2026-09-19T06:45:30Z',
      expiresAt: 'Perpetual',
      image: '/generated/artwork-4.jpg',
      hash: '2E0854E8D64D7F39C64B7D0C4575405CF347DE6CE9D74AD1A9750455759D0A8F',
      description:
        'Nghiên cứu ánh sáng tự nhiên trong công trình bê tông thô, chụp bằng ống kính góc rộng.',
      sourceFileName: 'cau-thang-anh-sang.jpg',
      fileSize: 2165477,
      imageWidth: 3600,
      imageHeight: 3600,
      uploadedAt: '2026-09-19T06:41:12Z',
      package: 'Organisation',
      tags: ['kiến trúc', 'ánh sáng'],
    }),
    mk({
      id: 'OM-2026-0005',
      status: 'Pending',
      chainStatus: 'Review',
      title: 'Lớp sơn thứ chín',
      subtitle: 'Hồ sơ chứng thực bản quyền hình ảnh',
      author: 'Đỗ Quang Huy',
      copyrightHolder: 'Đỗ Quang Huy',
      creator: 'Xưởng hội hoạ Quận 4',
      license: 'All Rights Reserved',
      scope: 'Trưng bày, in ấn giới hạn ấn bản 30 bản',
      jurisdiction: 'Việt Nam',
      registeredAt: '2026-11-28T10:05:51Z',
      issuedAt: '2026-11-28T10:05:51Z',
      expiresAt: 'Perpetual',
      image: '/generated/artwork-5.jpg',
      hash: '0B7D345B4A4414623D3DBE7C87CD81EF519EBF0BC9B193AE55E666B36148DE94',
      description:
        'Tác phẩm sơn dầu nhiều lớp trên canvas, kết cấu bề mặt dày, tông xanh ô-xít và vàng đất.',
      sourceFileName: 'lop-son-thu-chin.png',
      fileSize: 2905499,
      imageWidth: 3400,
      imageHeight: 3400,
      uploadedAt: '2026-11-28T10:01:33Z',
      package: 'Standard',
      tags: ['sơn dầu', 'kết cấu'],
      events: [
        { at: '2026-11-28T10:01:33Z', kind: 'register', label: 'Tải tệp và băm SHA-256' },
        { at: '2026-11-28T10:05:51Z', kind: 'issue', label: 'Cấp hồ sơ OM-2026-0005' },
        { at: '2026-12-02T04:18:20Z', kind: 'update', label: 'Bổ sung mô tả tác phẩm, chờ niêm phong' },
      ],
    }),
    mk({
      id: 'OM-2025-0142',
      status: 'Verified',
      chainStatus: 'Intact',
      title: 'Vân gỗ trên cửa cũ',
      subtitle: 'Hồ sơ chứng thực bản quyền hình ảnh',
      author: 'Nguyễn Minh Anh',
      copyrightHolder: 'Nguyễn Minh Anh',
      creator: 'Xưởng Sáng tạo Sài Gòn',
      license: 'All Rights Reserved',
      scope: 'Ảnh số, lưu trữ tư liệu',
      jurisdiction: 'Việt Nam',
      registeredAt: '2025-11-04T02:30:19Z',
      issuedAt: '2025-11-04T02:30:19Z',
      expiresAt: 'Perpetual',
      image: '/generated/artwork-1.jpg',
      hash: '1475CFA186FBAC602D4D55611AA8524983EF5E2D015293F7F13000191F345F7A',
      description: 'Chi tiết vân gỗ trên khung cửa cũ, tư liệu cho bộ ảnh về kiến trúc đô thị.',
      sourceFileName: 'van-go-cua-cu.jpg',
      fileSize: 2286796,
      imageWidth: 3000,
      imageHeight: 3000,
      uploadedAt: '2025-11-04T02:26:44Z',
      package: 'Personal',
      tags: ['tư liệu', 'chi tiết'],
    }),
  ];
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function readRecords(): RegistryRecord[] | null {
  if (typeof window === 'undefined') return null;
  const raw = window.localStorage.getItem(RECORDS_KEY);
  if (!raw) return null;
  const parsed = safeParse<RegistryRecord[]>(raw, []);
  return Array.isArray(parsed) && parsed.length ? parsed : null;
}

export function getRecords(): RegistryRecord[] {
  const stored = readRecords();
  if (stored) return stored;
  const seeded = seedRecords();
  writeRecords(seeded);
  return seeded;
}

export function writeRecords(records: RegistryRecord[]): void {
  try {
    window.localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
  } catch {
    throw new Error('QUOTA_EXCEEDED');
  }
}

export function addRecords(records: RegistryRecord[]): void {
  const all = [...records, ...getRecords()];
  writeRecords(all);
}

export function updateRecord(id: string, patch: Partial<RegistryRecord>): RegistryRecord | null {
  const all = getRecords();
  const idx = all.findIndex((r) => r.id === id);
  if (idx < 0) return null;
  const next = { ...all[idx], ...patch };
  all[idx] = next;
  writeRecords(all);
  return next;
}

export function deleteRecord(id: string): void {
  writeRecords(getRecords().filter((r) => r.id !== id));
}

export function getRecord(id: string): RegistryRecord | null {
  return getRecords().find((r) => r.id === id) || null;
}

export function nextRegistrationNumber(): string {
  const all = getRecords();
  const year = new Date().getUTCFullYear();
  const prefix = `OM-${year}-`;
  const max = all
    .filter((r) => r.id.startsWith(prefix))
    .reduce((acc, r) => Math.max(acc, Number(r.id.slice(prefix.length)) || 0), 0);
  return `${prefix}${String(max + 1).padStart(4, '0')}`;
}

// ---------- users ----------
export function getUsers(): AdminUser[] {
  const raw = typeof window === 'undefined' ? null : window.localStorage.getItem(USERS_KEY);
  if (!raw) {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS));
    }
    return DEFAULT_USERS;
  }
  return safeParse<AdminUser[]>(raw, DEFAULT_USERS);
}

export function saveUsers(users: AdminUser[]): void {
  window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getSession(): Session | null {
  const raw = typeof window === 'undefined' ? null : window.localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  return safeParse<Session | null>(raw, null);
}

export function setSession(session: Session | null): void {
  if (!session) {
    window.localStorage.removeItem(SESSION_KEY);
    return;
  }
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function authenticate(account: string, password: string): Session | null {
  const needle = account.trim().toLowerCase();
  const user = getUsers().find(
    (u) => u.email.toLowerCase() === needle || u.name.toLowerCase() === needle
  );
  if (!user) return null;
  if (password !== (user.password || DEFAULT_PASSWORD)) return null;
  const session: Session = { userId: user.id, name: user.name, role: user.role, at: new Date().toISOString() };
  setSession(session);
  return session;
}

// ---------- settings ----------
export function getSettings(): RegistrySettings {
  const raw = typeof window === 'undefined' ? null : window.localStorage.getItem(SETTINGS_KEY);
  if (!raw) return DEFAULT_SETTINGS;
  return { ...DEFAULT_SETTINGS, ...safeParse<Partial<RegistrySettings>>(raw, {}) };
}

export function saveSettings(next: RegistrySettings): void {
  window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
}

// ---------- user management ----------
export function createUser(input: { name: string; account: string; password: string; role: AdminUser['role'] }): AdminUser | null {
  const account = input.account.trim();
  if (!account) return null;
  const users = getUsers();
  if (users.some((u) => u.email.toLowerCase() === account.toLowerCase())) return null;
  const user: AdminUser = {
    id: `u-${Date.now().toString(36)}`,
    name: input.name.trim() || account,
    email: account,
    role: input.role,
    createdAt: new Date().toISOString(),
    password: input.password || DEFAULT_PASSWORD,
  };
  saveUsers([...users, user]);
  return user;
}

export function removeUser(id: string): void {
  saveUsers(getUsers().filter((u) => u.id !== id));
}

export function setUserRole(id: string, role: AdminUser['role']): void {
  saveUsers(getUsers().map((u) => (u.id === id ? { ...u, role } : u)));
}

export function setUserPassword(id: string, password: string): void {
  saveUsers(getUsers().map((u) => (u.id === id ? { ...u, password } : u)));
}
