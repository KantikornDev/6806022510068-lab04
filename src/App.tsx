// App: ขอรายการจาก API แล้วแสดงผล
//
// CP1 ดึงด้วย fetch + useEffect
//   - state 3 ตัว: items, loading (เริ่มที่ true), error (เริ่มที่ "")
//   - useEffect เรียก getItems() จาก ./api
//   - กำลังโหลด: <p>กำลังโหลด...</p>
//   - ผิดพลาด: <p role="alert">ข้อความ</p>
//   - สำเร็จ: บรรทัดสรุป "มีอุปกรณ์ 4 รายการ · ว่าง 2" และ <EquipmentList items={items} />
//     นับที่ว่างด้วย listAvailable(items) จาก ./domain/borrowRules
//
// CP2 เปลี่ยนเป็น useQuery
//   - ครอบแอปด้วย QueryClientProvider ใน main.tsx ก่อน
//   - ลบ useEffect และ state 3 ตัว ใช้ useQuery({ queryKey: ["items"], queryFn: getItems })
//
// CP3 ใส่ <AddForm /> เหนือบรรทัดสรุป แล้วเขียน mutation ใน AddForm.tsx และ EquipmentRow.tsx

import { useEffect, useState } from "react";
import { getItems } from "./api";
import type { Equipment } from "./types";
import { listAvailable } from "./domain/borrowRules";
import { EquipmentList } from "./components/EquipmentList";

export default function App() {
  // CP1: state 3 ตัวตามสเปก (items, loading เริ่มที่ true, error เริ่มที่ "")
  const [items, setItems] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // ธงกัน race condition หาก component unmount หรือ effect รันซ้ำก่อนคำตอบมาถึง
    let ignore = false;

    async function load() {
      // รีเซ็ตสถานะก่อนเริ่มเรียก API
      setLoading(true);
      setError("");

      try {
        // ดึงรายการอุปกรณ์จาก ./api (หาก res.ok เป็น false จะ throw Error)
        const data = await getItems();

        // อัปเดต state เฉพาะเมื่อ effect นี้ยังไม่ถูกยกเลิก
        if (!ignore) {
          setItems(data);
        }
      } catch (err) {
        // เก็บข้อความ error สำหรับแสดงใน <p role="alert">
        if (!ignore) {
          setError(err instanceof Error ? err.message : "โหลดไม่สำเร็จ");
        }
      } finally {
        // ปิดสถานะกำลังโหลดเมื่อจบทั้งกรณีสำเร็จและผิดพลาด
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    // เรียก load() ข้างใน (ห้ามส่ง async function ให้ useEffect ตรง ๆ)
    load();

    // cleanup เมื่อ unmount เพื่อไม่ให้ setState ซ้อนหลังออกจากหน้า
    return () => {
      ignore = true;
    };
  }, []);

  // CP1: สถานะกำลังโหลด
  if (loading) {
    return (
      <main>
        <h1>ระบบยืม-คืนอุปกรณ์</h1>
        <p>กำลังโหลด...</p>
      </main>
    );
  }

  // CP1: สถานะผิดพลาด
  if (error) {
    return (
      <main>
        <h1>ระบบยืม-คืนอุปกรณ์</h1>
        <p role="alert">{error}</p>
      </main>
    );
  }

  // CP1: นับจำนวนอุปกรณ์ที่ว่างด้วย listAvailable จาก ./domain/borrowRules
  const availableCount = listAvailable(items).length;

  // CP1: สถานะสำเร็จ
  return (
    <main>
      <h1>ระบบยืม-คืนอุปกรณ์</h1>
      <p>
        มีอุปกรณ์ {items.length} รายการ · ว่าง {availableCount}
      </p>
      <EquipmentList items={items} />
    </main>
  );
}