import { pageFor } from "@/app/portfolio/server";
export const dynamic = "force-dynamic";
const route = pageFor("home");
export const generateMetadata = route.generateMetadata;
export default route.Page;
