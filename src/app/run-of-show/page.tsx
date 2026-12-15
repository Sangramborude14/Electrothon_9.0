import type { Metadata } from "next";
import RunOfShow from "@/components/RunOfShow/RunOfShow";

export const metadata: Metadata = {
  title: "Run of Show | Electrothon 9.0",
  description: "The two-day schedule for Electrothon 9.0: Kintsugi of Paragons.",
};

export default function RunOfShowPage() {
  return <RunOfShow />;
}
