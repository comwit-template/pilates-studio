import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Classes from "@/services/app/page/classes";

export const metadata = buildMetadata({ title: "수업", description: "리포머, 매트, 체어, 바렐과 개인 레슨의 난이도, 진행 순서, 정원을 비교할 수 있습니다.", path: "/classes" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Classes />
    </Suspense>
  );
}
