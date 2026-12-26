// อุปกรณ์หนึ่งแถว (หน้าตาจาก Lab 3 ให้ไว้ ปุ่มยังกดไม่ได้ผล)
//
// CP3
//   - useMutation 3 ตัว: borrow, giveBack, remove (return เป็นคำสงวน ตั้งชื่อตัวแปรไม่ได้)
//     mutationFn เรียกฟังก์ชันจาก ../api
//     onSuccess คืนผลของ queryClient.invalidateQueries({ queryKey: ["items"] })
//   - ใส่ onClick ให้ปุ่ม เช่น onClick={() => borrow.mutate(item.id)}
//     และ disabled ระหว่างที่ isPending
//   - ผิดพลาดให้แสดง <span role="alert">ข้อความจาก server</span> ในแถวนี้
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { borrowRequest, removeRequest, returnRequest } from "../api";
import type { Equipment } from "../types";
import { USER_ID } from "../user";
import "./EquipmentRow.css";

interface RowProps {
  item: Equipment;
}

export function EquipmentRow({ item }: RowProps) {
  const queryClient = useQueryClient();

  const invalidateItems = () =>
    queryClient.invalidateQueries({ queryKey: ["items"] });

const borrow = useMutation({
    mutationFn: (id: number) => borrowRequest(String(id), USER_ID),
    onSuccess: invalidateItems,
  });

  const giveBack = useMutation({
    mutationFn: (id: number) => returnRequest(String(id)),
    onSuccess: invalidateItems,
  });

  const remove = useMutation({
    mutationFn: (id: number) => removeRequest(String(id)),
    onSuccess: invalidateItems,
  });

  const errorMessage =
    borrow.error?.message ?? giveBack.error?.message ?? remove.error?.message ?? "";

  const free = item.status === "available";
  return (
    <li className={free ? "row free" : "row busy"}>
      {item.name} · {free ? "ว่าง" : `${item.borrowedBy ?? "-"}ยืม`}
      {free ? (
        <button
          type="button"
          disabled={borrow.isPending}
          onClick={() => borrow.mutate(item.id)}
        >
          ยืม
        </button>
      ) : (
        <button
          type="button"
          disabled={giveBack.isPending}
          onClick={() => giveBack.mutate(item.id)}
        >
          คืน
        </button>
      )}
      <button
        type="button"
        disabled={remove.isPending}
        onClick={() => remove.mutate(item.id)}
      >
        ลบ
      </button>
      {errorMessage && <span role="alert">{errorMessage}</span>}
    </li>
  );
}