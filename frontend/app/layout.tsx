import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "知产小助 · 商标预判",
  description: "用一句话说出品牌名和生意，体验商标近似比对、改名建议和六页预判报告。",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
