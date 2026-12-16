import { pageFor } from "@/app/portfolio/server";
export const dynamic = "force-dynamic";
const route = pageFor("certificates");
export const generateMetadata = route.generateMetadata;
export default route.Page;
