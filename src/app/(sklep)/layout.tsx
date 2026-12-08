import { SiteHeader } from "@/components/SiteHeader";
import { MobileCartBar } from "@/components/MobileCartBar";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="tresc">{children}</main>
      <MobileCartBar />
    </>
  );
}
