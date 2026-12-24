import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Passes from "@/services/app/page/passes";

export const metadata = buildMetadata({ title: "횟수권", description: "횟수와 기한, 취소하면 돌아오는 때를 보고 횟수권을 신청하세요.", path: "/passes" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Passes />
    </Suspense>
  );
}
