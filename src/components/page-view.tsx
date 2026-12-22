import { buildJsonLd } from "@/lib/schema";
import type { PageRecord } from "@/lib/types";
import { HomeView } from "./home-view";
import { InteriorView } from "./interior-view";
import { JsonLd } from "./json-ld";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

export function PageView({ page }: { page: PageRecord }) {
  return (
    <>
      <JsonLd data={buildJsonLd(page)} />
      <SiteHeader tone={page.image ? "dark" : "light"} />
      <main id="content">{page.template === "home" ? <HomeView page={page} /> : <InteriorView page={page} />}</main>
      <SiteFooter />
    </>
  );
}
