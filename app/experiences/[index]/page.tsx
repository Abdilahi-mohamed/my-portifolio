import { pageFor } from "@/app/portfolio/server";
export const dynamic = "force-dynamic";
const route = pageFor("experiences");
export const generateMetadata = route.generateMetadata;
export default route.Page;
