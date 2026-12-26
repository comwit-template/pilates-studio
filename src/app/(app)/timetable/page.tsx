import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Timetable from "@/services/app/page/timetable";

export const metadata = buildMetadata({ title: "시간표", description: "주간 시간표에서 수업별 잔여 정원을 확인하고 횟수권으로 예약할 수 있습니다.", path: "/timetable" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Timetable />
    </Suspense>
  );
}
