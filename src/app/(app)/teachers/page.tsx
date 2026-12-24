import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Teachers from "@/services/app/page/teachers";

export const metadata = buildMetadata({ title: "강사", description: "강사마다 한 주에 맡는 수업을 보고 고르세요.", path: "/teachers" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Teachers />
    </Suspense>
  );
}
