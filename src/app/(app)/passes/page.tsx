import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Passes from "@/services/app/page/passes";

export const metadata = buildMetadata({ title: "횟수권", description: "그룹 수업과 개인 레슨의 횟수권 가격, 이용 기간, 취소 기한을 비교하고 신청할 수 있습니다.", path: "/passes" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Passes />
    </Suspense>
  );
}
