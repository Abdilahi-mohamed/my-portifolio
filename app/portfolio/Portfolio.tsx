import Image from "next/image";
import {
  ArrowUpRight,
  ArrowUp,
  ArrowLeft,
  Download,
  Plane,
  Vote,
  GraduationCap,
  BriefcaseBusiness,
  Code2,
  Award,
  MapPin,
  Github,
} from "lucide-react";
import {
  ProgrammingLanguageIcon,
  isProgrammingLanguageIcon,
} from "@/frontend/src/components/programmingIcons";
import { Activity, Contact, Dock, Reveal, ResumeRow } from "./Interactions";
import { edit, intro, originalBio, plain, summary, type Data, type Project } from "./content";

type Props = {
  data: Data;
  project?: Project;
  certificate?: Data["certificates"][number];
  job?: Data["experience"][number];
};
function Photo({
  src,
  alt,
  portrait = false,
  wide = false,
}: {
  src: string;
  alt: string;
  portrait?: boolean;
  wide?: boolean;
}) {
  if (!src) return null;
  if (portrait && src === "/api/media/c44de29ae22617aa63a2a7d007bac6e8.jpg") {
    return <Image src="/abdilahi.webp" alt={alt} width={112} height={112} unoptimized preload />;
  }
  if (wide || !src.startsWith("/api/media/"))
    return <img src={src} alt={alt} loading={portrait ? "eager" : "lazy"} />;
  return (
    <Image
      src={src}
      alt={alt}
      width={portrait ? 112 : 640}
      height={portrait ? 112 : 400}
      sizes={portrait ? "112px" : "(max-width: 620px) 95vw, 328px"}
      preload={portrait}
    />
  );
}
function Text({ value }: { value?: string }) {
  return plain(value)
    .split(/\n+/)
    .filter(Boolean)
    .map((line, i) => (
      <p key={i}>
        {line.split("**").map((part, j) => (j % 2 ? <strong key={j}>{part}</strong> : part))}
      </p>
    ));
}
function Hero({ data }: { data: Data }) {
  const { about, contact } = data;
  const name = edit(about.profileName);
  const location = about.location.startsWith("borama awdal")
    ? "Borama, Somaliland"
    : about.location;
  return (
    <>
      <section id="profile">
        <header>
          {about.photo && (
            <div className="portrait">
              <Photo src={about.photo} alt={name} portrait />
            </div>
          )}
          <div>
            {/open to work|available for work|open for opportunities/i.test(
              contact.availabilityTitle + " " + contact.availabilityDescription,
            ) && (
              <span className="available">
                <i />
                Available for work
              </span>
            )}
            <h1>{name}</h1>
            <div className="job">{edit(about.profileRole)}</div>
          </div>
        </header>
        <p>
          {plain(about.profileDescription) === originalBio
            ? intro
            : plain(about.profileDescription)}
        </p>
        <div className="actions">
          <a className="btn primary" href="#projects">
            View Projects <ArrowUpRight size={17} />
          </a>
          {about.cvUrl ? (
            <a className="btn" href={about.cvUrl} download="cv.pdf">
              Download CV <Download size={16} />
            </a>
          ) : (
            <a className="btn" href="#contact">
              Contact me <ArrowUpRight size={16} />
            </a>
          )}
        </div>
      </section>
      <Reveal id="about">
        <h2>About</h2>
        {plain(about.bio) === originalBio ? (
          <p>
            I’m a software engineering graduate from <a href="#certificates">Amoud University</a>. I
            work with <strong>TypeScript</strong>, <strong>React</strong> and{" "}
            <strong>Next.js</strong> on the frontend, and <strong>Node.js</strong>,{" "}
            <strong>Express</strong> and <strong>MongoDB</strong> on the backend. I enjoy learning
            new tools and figuring out how to turn a rough idea into something people can use.
          </p>
        ) : (
          <Text value={about.bio} />
        )}
        {location && (
          <div className="location">
            <MapPin size={15} />
            {location}
            {about.location.startsWith("borama awdal") && (
              <>
                <span>·</span>Open to remote work
              </>
            )}
          </div>
        )}
      </Reveal>
    </>
  );
}
function Experience({ data }: { data: Data }) {
  return (
    <Reveal id="experience">
      <h2>Experience</h2>
      {data.experience.map((item, i) => {
        const title = edit(item.company);
        const Logo = title.includes("Rihla")
          ? Plane
          : title.includes("Amoud")
            ? GraduationCap
            : title.includes("Election")
              ? Vote
              : BriefcaseBusiness;
        return (
          <ResumeRow
            key={title + i}
            image={item.image}
            logo={<Logo size={22} />}
            title={title || edit(item.role)}
            role={title ? edit(item.role) : ""}
            date={edit(item.year)}
          >
            <div className="location">
              <MapPin size={14} />
              {edit(item.location)}
            </div>
            <Text value={item.desc} />
            <a href={"/experiences/" + i}>
              View experience <ArrowUpRight size={15} />
            </a>
          </ResumeRow>
        );
      })}
    </Reveal>
  );
}
function Credentials({ data }: { data: Data }) {
  if (!data.certificates.length) return null;
  return (
    <Reveal id="certificates">
      <h2 id="education">Certificates</h2>
      {data.certificates.map((c, index) => (
        <article className="credential" key={c.image || index}>
          <div className="credential-thumb">
            {c.image ? <Photo src={c.image} alt="" /> : <Award size={22} />}
          </div>
          <h3 className="organization">{edit(c.title)}</h3>
          <span className="role">{edit(c.issuer)}</span>
          <span className="date">
            {c.title === "degree software engeneering" && c.year === "09/10/2026"
              ? "2022 – 2026"
              : edit(c.year)}
          </span>
          <div className="links">
            <a target="_blank" rel="noreferrer" href={"/certificates/" + index}>
              View credential <ArrowUpRight size={14} />
            </a>
            {c.certificateUrl && (
              <a target="_blank" rel="noreferrer" href={c.certificateUrl}>
                Verify <ArrowUpRight size={14} />
              </a>
            )}
          </div>
        </article>
      ))}
    </Reveal>
  );
}
function credentialText(c: Data["certificates"][number]) {
  return c.description.endsWith("and te")
    ? c.description.split("\n")[0] +
        "\nI studied programming, databases, web development, software design and systems analysis, and gained hands-on experience building, testing and maintaining applications."
    : c.description;
}
function ProjectLinks({ p }: { p: Project }) {
  return (
    <div className="links">
      {p.liveUrl && (
        <a target="_blank" rel="noreferrer" href={p.liveUrl}>
          Live site <ArrowUpRight size={14} />
        </a>
      )}
      {p.githubUrl && (
        <a target="_blank" rel="noreferrer" href={p.githubUrl.replace(/\.git$/, "")}>
          <Github size={14} />
          GitHub
        </a>
      )}
      {p.linkedinUrl && p.linkedinUrl !== p.githubUrl && (
        <a target="_blank" rel="noreferrer" href={p.linkedinUrl}>
          LinkedIn <ArrowUpRight size={14} />
        </a>
      )}
    </div>
  );
}
function Tags({ p }: { p: Project }) {
  const names = p.technologies?.length ? p.technologies.map((t) => t.name) : p.tags;
  return (
    <div className="tags">
      {names.map((t) => (
        <span key={t}>{t}</span>
      ))}
    </div>
  );
}
function Work({ data }: { data: Data }) {
  return (
    <Reveal id="projects">
      <div className="feature">
        <span>Selected Work</span>
        <h2>Projects I’ve built.</h2>
        <p>
          Tools for students, hiring teams and businesses, from online stores to travel agencies.
        </p>
      </div>
      <div className="grid">
        {data.projectsSection.projects.map((p) => (
          <article key={p.id}>
            <a href={"/projects/" + p.id}>
              <div className="shot">
                <Photo src={p.image || p.gallery?.[0]} alt={edit(p.title) + " preview"} />
              </div>
              <h3>
                {edit(p.title)} <ArrowUpRight size={18} />
              </h3>
              <p>{summary(p)}</p>
            </a>
            <Tags p={p} />
            <ProjectLinks p={p} />
          </article>
        ))}
      </div>
    </Reveal>
  );
}
function Skills({ data }: { data: Data }) {
  const groups = new Map<string, Data["skillsSection"]["skills"]>();
  for (const skill of data.skillsSection.skills) {
    const key = skill.category || "Other";
    groups.set(key, [...(groups.get(key) || []), skill]);
  }
  return (
    <Reveal id="skills">
      <h2>Skills</h2>
      {Array.from(groups, ([category, skills]) => (
        <div className="skills" key={category}>
          <h3>{category}</h3>
          <div className="tags">
            {skills.map((skill) => (
              <span key={skill.name}>
                {isProgrammingLanguageIcon(skill.icon) ? (
                  <ProgrammingLanguageIcon name={skill.icon} size={15} color="currentColor" />
                ) : (
                  <Code2 size={15} />
                )}
                {edit(skill.name)}
              </span>
            ))}
          </div>
        </div>
      ))}
    </Reveal>
  );
}
function Detail({ data, project: p, job, certificate: c }: Props) {
  const sections = p
    ? [
        ["Overview", p.projectDescription || p.fullDescription || summary(p)],
        ["Problem", p.problemStatement],
        ["Solution", p.solution],
        ["How it works", p.howItWorks],
      ]
    : [];
  const media = p
    ? [
        ...(p.media || []),
        ...[p.image, ...(p.gallery || [])].map((url) => ({ type: "image", url })),
      ]
    : [];
  const title = edit(p?.title || job?.company || job?.role || c?.title);
  const back = p ? "projects" : job ? "experience" : "certificates";
  return (
    <article className="detail">
      <a href={"/#" + back}>
        <ArrowLeft size={16} /> Back to {back}
      </a>
      <h1>{title}</h1>
      {p ? (
        <>
          <p>
            {[
              edit(data.about.profileName),
              edit(p.category),
              /saas/i.test(p.ownershipLabel || "") ? "SaaS" : p.ownershipLabel,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <Tags p={p} />
          <ProjectLinks p={p} />
          {sections.map(
            ([name, text]) =>
              text && (
                <section key={name}>
                  <h2>{name}</h2>
                  <Text value={text} />
                </section>
              ),
          )}
          {media
            .filter((m, i) => m.url && media.findIndex((n) => n.url === m.url) === i)
            .map((m, i) =>
              m.type === "video" ? (
                <video key={m.url} src={m.url} controls preload="metadata" />
              ) : (
                <Photo key={m.url} src={m.url} alt={title + " screenshot " + (i + 1)} wide />
              ),
            )}
        </>
      ) : (
        <>
          <p>
            {job
              ? [edit(job.role), edit(job.location), edit(job.year)].filter(Boolean).join(" · ")
              : edit(c?.issuer) + " · " + edit(c?.year)}
          </p>
          <Text value={c ? credentialText(c) : job?.desc} />
          {c?.certificateUrl && (
            <a href={c.certificateUrl} target="_blank" rel="noreferrer">
              Verify certificate <ArrowUpRight size={16} />
            </a>
          )}
          <Photo src={job?.image || c?.image || ""} alt={title} wide />
        </>
      )}
    </article>
  );
}
export default function Portfolio(props: Props) {
  const { data, project, job, certificate } = props;
  const detail = project ? "projects" : job ? "experience" : certificate ? "certificates" : "";
  return (
    <div className="pine" id="home">
      <main>
        {detail ? (
          <Detail {...props} />
        ) : (
          <>
            <Hero data={data} />
            <Work data={data} />
            <Skills data={data} />
            <Credentials data={data} />
            <Experience data={data} />
            <Activity />
            <Contact contact={data.contact} />
          </>
        )}
        <footer>
          © {new Date().getFullYear()} {edit(data.about.profileName)}
          <a href="#home">
            Back to top <ArrowUp size={14} />
          </a>
        </footer>
      </main>
      <Dock contact={data.contact} detail={detail} />
    </div>
  );
}
