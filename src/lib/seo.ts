import { getImage } from 'astro:assets';
import portrait from '../assets/avatar.jpg';
import { profile, profileLinks } from '../data/profile';

/** Full URL of the square avatar, used for link previews and structured data. */
export async function avatarImageUrl(site: URL): Promise<string> {
  const image = await getImage({
    src: portrait,
    width: 600,
    height: 600,
    fit: 'cover',
    format: 'jpg',
  });
  return new URL(image.src, site).href;
}

/** schema.org Person for the site owner. Tells Google who writes this site. */
export async function person(site: URL) {
  return {
    '@type': 'Person',
    '@id': new URL('/#person', site).href,
    name: profile.name,
    jobTitle: profile.title,
    description: profile.tagline,
    url: site.href,
    image: await avatarImageUrl(site),
    sameAs: profileLinks,
  };
}
