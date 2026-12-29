/* What the parent area knows, and small helpers for its forms. */
import type { AVATARS } from '#content'; // only the type: the checking library behind it needs eval, which our pages forbid
import type { Failure } from '../api.ts';

export interface Kid { id: string; name: string; age: number; ageAt: number; avatar: string; username: string; status: 'active' | 'locked'; lessons: number }

export const ANIMALS: Record<(typeof AVATARS)[number], string> = { turtle: 'Rùa', rabbit: 'Thỏ', duck: 'Vịt', frog: 'Ếch', elephant: 'Voi', cow: 'Bò sữa', pig: 'Heo', sheep: 'Cừu', hen: 'Gà', buffalo: 'Trâu', stork: 'Cò', butterfly: 'Bướm', dragonfly: 'Chuồn chuồn', fish: 'Cá' };

const random = (below: number) => { const box = new Uint32Array(1); crypto.getRandomValues(box); return box[0]! % below; };
/** Four figures are enough for a child: after five wrong tries the account waits 15 minutes. */
export function newPin(): string {
  const pin = String(random(10_000)).padStart(4, '0');
  return new Set(pin).size < 3 || '0123456789 9876543210'.includes(pin) ? newPin() : pin; // not 0000, 1212 or 1234
}
/** "Bảo Ngọc" -> "bao.ngoc27". The number makes a name that is still free likely. */
export const suggestUsername = (name: string, number: number) => { const plain = name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '').slice(0, 24); return plain && `${plain}${number}`; };
export const luckyNumber = () => 10 + random(90);

const YEAR = 365 * 24 * 60 * 60_000;
export const ageIsOld = (kid: Kid, now = Date.now()) => now - kid.ageAt > YEAR;

/** What went wrong, for a parent. */
export function explain({ error, message, minutes }: Failure): string {
  switch (error) {
    case 'bad-input': return message || 'Có ô chưa điền đúng. Bạn xem lại nhé.';
    case 'username-taken': return 'Tên đăng nhập này đã có người dùng. Bạn chọn tên khác nhé.';
    case 'too-many-students': return 'Mỗi gia đình có tối đa 12 tài khoản học sinh.';
    case 'wrong-password': return 'Mật khẩu hiện tại chưa đúng.';
    case 'too-many': return `Đã thử sai nhiều lần. Vui lòng chờ ${minutes} phút rồi thử lại.`;
    case 'not-found': return 'Không tìm thấy mục này nữa. Bạn tải lại trang nhé.';
    case 'offline': return 'Không kết nối được. Vui lòng kiểm tra mạng rồi thử lại.';
    default: return 'Có lỗi ở máy chủ. Vui lòng thử lại sau.';
  }
}
