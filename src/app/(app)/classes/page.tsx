import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Classes from "@/services/app/page/classes";

export const metadata = buildMetadata({ title: "수업", description: "리포머, 매트, 체어, 바렐, 개인 레슨. 수업마다 하는 순서와 정원을 적었어요.", path: "/classes" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Classes />
    </Suspense>
  );
}
