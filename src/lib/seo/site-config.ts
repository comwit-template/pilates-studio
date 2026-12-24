/** 검색 결과와 공유 카드에 쓰는 기본값. 화면마다 다른 값은 buildMetadata({ ... }) 로 바꾼다. */
export const siteConfig = {
  name: "롱라인 필라테스",
  /** 로고 글자. 관리자와 없는 화면에서 쓴다. 사이트의 이름은 센터 정보를 따른다. */
  wordmark: "LONGLINE",
  title: "롱라인 LONGLINE | 필라테스 수업 예약",
  description: "한 주 시간표에서 수업마다 남은 자리를 보고 횟수권으로 바로 예약하세요. 기한 안에 취소하면 1회가 돌아오고, 자리가 차면 대기할 수 있어요.",
  /** 1200×630, public/og.png */
  ogImage: "/og.png",
  locale: "ko_KR",
  lang: "ko",
  /** X(트위터) 계정. @ 를 포함해 적는다. */
  twitterHandle: "",
} as const;

export type SiteConfig = typeof siteConfig;
