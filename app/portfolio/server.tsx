import { cache } from "react";
import { notFound } from "next/navigation";
import { getCollection } from "@/backend/src/lib/mongodb";
import { edit, intro, originalBio, plain, summary, type Data } from "./content";
import Portfolio from "./Portfolio";

const load = cache(async () => {
  const record = await (await getCollection("portfolio")).findOne({ _id: "primary" });
  if (!record?.content) notFound();
  const data = record.content as Data;
  data.projectsSection.projects = data.projectsSection.projects.filter((p) => p.visible);
  return data;
});

type Route = { params: Promise<{ id?: string; index?: string }> };
export function pageFor(group: "projects" | "experiences" | "certificates" | "home") {
  const read = async ({ params }: Route) => {
    const data = await load();
    const { id, index } = await params;
    const position = index && /^\d+$/.test(index) ? Number(index) : -1;
    const project =
      group === "projects" ? data.projectsSection.projects.find((p) => p.id === id) : undefined;
    const job = group === "experiences" ? data.experience[position] : undefined;
    const certificate = group === "certificates" ? data.certificates[position] : undefined;
    if (group !== "home" && !project && !job && !certificate) notFound();
    return { data, project, job, certificate };
  };
  return {
    async generateMetadata(props: Route) {
      const { data, project, job, certificate } = await read(props);
      const name = edit(data.about.profileName);
      const detail = edit(project?.title || job?.role || certificate?.title);
      const title = detail
        ? detail + " — " + name + " — Portfolio"
        : name + " — " + edit(data.about.profileRole);
      const text = plain(
        project
          ? summary(project)
          : job?.desc || certificate?.description || data.about.profileDescription,
      );
      const description = text === originalBio ? intro : text.slice(0, 180);
      const image = project?.image || certificate?.image || job?.image || data.about.photo;
      const images = image ? [new URL(image, "https://abdilahi.vercel.app").href] : [];
      return {
        title,
        description,
        openGraph: { title, description, images },
        twitter: { title, description, images, card: "summary" as const },
      };
    },
    async Page(props: Route) {
      return <Portfolio {...await read(props)} />;
    },
  };
}
