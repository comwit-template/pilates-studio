import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import My from "@/services/app/page/my";

export const metadata = buildMetadata({ title: "내 예약", description: "남은 횟수와 다가오는 수업을 확인하고 취소하세요.", path: "/my", noIndex: true });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <My />
    </Suspense>
  );
}
