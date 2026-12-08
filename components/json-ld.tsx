import { BRAND as brand } from "@/lib/brand.generated";
import { SITE_URL } from "@/lib/site";

// Restaurant structured data, verified facts only: name, cuisine, the DHA address (Foodpanda), both Foodpanda order
// links. Left out on purpose: the Hussainabad address (sources disagree), hours, ratings, phone, geo, price range.
const dha = brand.branches.find((b) => b.id === "dha")!;
const data = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: brand.name,
  url: `${SITE_URL}/`,
  servesCuisine: ["Broast", "Burgers", "Nuggets"], // the words of brand.positioning
  address: {
    "@type": "PostalAddress",
    streetAddress: "Shop No. 2, Plot 22, Badar Commercial Street 11, near UBL Bank, Badar Commercial Area, DHA Phase V",
    addressLocality: "Karachi",
    postalCode: "75500",
    addressCountry: "PK",
  },
  potentialAction: brand.branches.map((b) => ({
    "@type": "OrderAction",
    name: `Order from ${b.name} on Foodpanda`,
    target: { "@type": "EntryPoint", urlTemplate: b.foodpandaUrl },
  })),
};
if (!dha.address?.includes(data.address.streetAddress)) throw new Error("JSON-LD DHA address out of step with data/brand.json");

export function JsonLd() {
  // "<" escaped so the JSON can never close the script element
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
