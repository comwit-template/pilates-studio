import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Teachers from "@/services/app/page/teachers";

export const metadata = buildMetadata({ title: "강사", description: "강사별 담당 수업과 요일별 시간표를 확인할 수 있습니다.", path: "/teachers" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Teachers />
    </Suspense>
  );
}
