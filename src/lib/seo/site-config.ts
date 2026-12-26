/** 검색 결과와 공유 카드에 쓰는 기본값. 화면마다 다른 값은 buildMetadata({ ... }) 로 바꾼다. */
export const siteConfig = {
  name: "롱라인 필라테스",
  /** 로고 글자. 관리자와 없는 화면에서 쓴다. 사이트의 이름은 센터 정보를 따른다. */
  wordmark: "LONGLINE",
  title: "롱라인 LONGLINE | 필라테스 수업 예약",
  description: "필라테스 수업별 잔여 정원을 확인하고 횟수권으로 예약할 수 있습니다. 만석인 수업은 대기 신청 후 예약 확정 시 1회를 차감합니다.",
  /** 1200×630, public/og.png */
  ogImage: "/og.png",
  locale: "ko_KR",
  lang: "ko",
  /** X(트위터) 계정. @ 를 포함해 적는다. */
  twitterHandle: "",
} as const;

export type SiteConfig = typeof siteConfig;
