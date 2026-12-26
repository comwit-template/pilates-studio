import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import My from "@/services/app/page/my";

export const metadata = buildMetadata({ title: "내 예약", description: "남은 횟수와 예약 내역, 대기 순번을 확인하고 예약이나 대기를 취소할 수 있습니다.", path: "/my", noIndex: true });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <My />
    </Suspense>
  );
}
