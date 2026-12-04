import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export async function getStaticPaths() {
  const docs = (await getCollection('docs')).filter(
    (entry) => (entry.data.version ?? 'latest') === 'latest',
  );
  return docs.map((entry) => ({
    params: { slug: entry.id },
    props: { entry },
  }));
}

export const GET: APIRoute = async ({ props }) => {
  const { entry } = props;
  const markdown = `# ${entry.data.title}\n\n${entry.body?.trim() ?? ''}\n`;
  return new Response(markdown, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
    },
  });
};
