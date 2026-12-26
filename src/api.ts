// ทุกฟังก์ชันที่คุยกับ API อยู่ไฟล์นี้ที่เดียว component ไม่เรียก fetch เอง
// อย่าลืม export หน้าฟังก์ชัน
//
// CP1
//   - getItems(): Promise<Equipment[]>   GET /api/items
//     ตรวจ res.ok ถ้าไม่ใช่ให้ throw new Error(`โหลดไม่สำเร็จ (${res.status})`)
//
// CP3 (ถ้า res.ok เป็น false ให้ throw ข้อความจาก server คือ body.message)
//   - addRequest(name)              POST   /api/items             ส่ง { name }
//   - borrowRequest(id, userId)     POST   /api/items/:id/borrow  ส่ง { userId }
//   - returnRequest(id)             POST   /api/items/:id/return
//   - removeRequest(id)             DELETE /api/items/:id
//   ทำสำเร็จแล้ว server ตอบ 204 ไม่มีเนื้อหา (ยกเว้นเพิ่ม) จึงไม่ต้อง res.json()

// โครงสร้างข้อมูลอุปกรณ์จาก API (หากโปรเจกต์มีไฟล์ types อยู่แล้ว ให้เปลี่ยนเป็น import type แทน)
import type { Equipment } from "./types";

async function throwServerError(res: Response, fallback: string): Promise<never> {
  let message = fallback;
  try {
    const body = (await res.json()) as { message?: unknown };
    if (typeof body?.message === "string" && body.message.trim() !== "") {
      message = body.message;
    }
  } catch {
    // กรณี response body ไม่ใช่ JSON ให้ใช้ข้อความ fallback
  }
  throw new Error(message);
}

// CP1: ดึงรายการอุปกรณ์ทั้งหมดด้วย GET /api/items
export async function getItems(): Promise<Equipment[]> {
  // ส่งคำขอ GET ไปยัง API
  const res = await fetch("/api/items");

  // ตรวจ res.ok เพราะ fetch ไม่ถือว่า 404/500/502 เป็น error เอง
  if (!res.ok) {
    throw new Error(`โหลดไม่สำเร็จ (${res.status})`);
  }

  // แปลงผลลัพธ์ JSON เป็นอาเรย์ของ Equipment
  return res.json();
}

export async function addRequest(name: string): Promise<Equipment> {
  const res = await fetch("/api/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });

  if (!res.ok) {
    await throwServerError(res, `เพิ่มไม่สำเร็จ (${res.status})`);
  }

  return res.json();
}

export async function borrowRequest(id: string, userId: string): Promise<void> {
  const res = await fetch(`/api/items/${id}/borrow`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId }),
  });

  if (!res.ok) {
    await throwServerError(res, `ยืมไม่สำเร็จ (${res.status})`);
  }
}

export async function returnRequest(id: string): Promise<void> {
  const res = await fetch(`/api/items/${id}/return`, {
    method: "POST",
  });

  if (!res.ok) {
    await throwServerError(res, `คืนไม่สำเร็จ (${res.status})`);
  }
}

export async function removeRequest(id: string): Promise<void> {
  const res = await fetch(`/api/items/${id}`, {
    method: "DELETE",
  });

  if (!res.ok) {
    await throwServerError(res, `ลบไม่สำเร็จ (${res.status})`);
  }
}