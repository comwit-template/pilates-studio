import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Timetable from "@/services/app/page/timetable";

export const metadata = buildMetadata({ title: "시간표", description: "한 주 수업과 남은 자리를 보고 횟수권으로 바로 예약하세요. 자리가 차면 대기할 수 있어요.", path: "/timetable" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Timetable />
    </Suspense>
  );
}
