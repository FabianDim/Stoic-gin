import { fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '@/App';
import ShareButtons from '@/components/blog/ShareButtons';
import { musePosts, postParagraphs } from '@/content/silverMuse';
import { renderShop } from './helpers';

jest.mock('@/pages/DefaultPageLayout', () => ({ children }) => children);
jest.mock('@/components/SlideShow', () => () => null);
jest.mock('@react-google-maps/api', () => ({ useJsApiLoader: () => ({ isLoaded: false }) }));

test('renders every JSON post in newest-first order with the original local images', () => {
  renderShop(<App />, { route: '/silver-muse' });
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Silver Muse Blog');
  const articles = screen.getAllByRole('article');
  expect(articles).toHaveLength(6);
  expect(within(articles[0]).getByRole('heading', { level: 2 })).toHaveTextContent('Winter');
  for (const [index, post] of musePosts.entries()) {
    expect(within(articles[index]).getByRole('img')).toHaveAttribute('src', post.image);
    expect(within(articles[index]).getByText(/\d+\/\d+\/\d{4}/)).toHaveAttribute('datetime', post.date);
    if (post.subtitle) expect(within(articles[index]).getByRole('heading', { level: 3 })).toHaveTextContent(post.subtitle);
  }
});

test('archive navigation filters posts and All restores the complete blog', () => {
  renderShop(<App />, { route: '/silver-muse' });
  fireEvent.click(screen.getByRole('link', { name: 'September 2023' }));
  expect(screen.getByTestId('current-path')).toHaveTextContent('/silver-muse/archives/09-2023');
  expect(screen.getAllByRole('article')).toHaveLength(2);
  expect(screen.queryByRole('heading', { name: 'Winter' })).not.toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'September 2023' })).toHaveAttribute('aria-current', 'page');
  fireEvent.click(screen.getByRole('link', { name: 'All' }));
  expect(screen.getAllByRole('article')).toHaveLength(6);
});

test('post titles open shareable pages at the original URL paths', () => {
  renderShop(<App />, { route: '/silver-muse' });
  fireEvent.click(screen.getByRole('link', { name: 'double gold!' }));
  expect(screen.getByTestId('current-path')).toHaveTextContent('/silver-muse/double-gold');
  expect(screen.getAllByRole('article')).toHaveLength(1);
  expect(document.title).toBe('double gold! | Silver Muse | Stoic Spirits');
  fireEvent.click(screen.getByRole('link', { name: '← All posts' }));
  expect(screen.getAllByRole('article')).toHaveLength(6);
});

test.each(['/silver-muse/missing', '/silver-muse/archives/99-2025'])(
  'unknown post/archive %s provides a working return link', route => {
    renderShop(<App />, { route });
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: 'View all posts' }));
    expect(screen.getAllByRole('article')).toHaveLength(6);
  },
);

test('social share links use each post permalink and the current site origin', () => {
  renderShop(<App />, { route: '/silver-muse/winter' });
  const permalink = `${window.location.origin}/silver-muse/winter`;
  const facebook = screen.getByRole('link', { name: 'Share Winter on Facebook' });
  expect(new URL(facebook.href).searchParams.get('u')).toBe(permalink);
  expect(facebook).toHaveAttribute('rel', 'noopener noreferrer');
  const pinterest = new URL(screen.getByRole('link', { name: 'Share Winter on Pinterest' }).href);
  expect(pinterest.searchParams.get('media')).toBe(`${window.location.origin}${musePosts[0].image}`);
  expect(new URL(screen.getByRole('link', { name: 'Share Winter on X' }).href).searchParams.get('url')).toBe(permalink);
  expect(screen.getByRole('link', { name: 'Share Winter on Email' }).href).toContain(encodeURIComponent(permalink));
});

test('copies a post link and announces success', async () => {
  const user = userEvent.setup();
  const copy = jest.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
  renderShop(<ShareButtons post={musePosts[0]} />);
  await user.click(screen.getByRole('button', { name: 'Copy link to Winter' }));
  expect(copy).toHaveBeenCalledWith(`${window.location.origin}/silver-muse/winter`);
  expect(within(screen.getByRole('group', { name: 'Share Winter' })).getByRole('status')).toHaveTextContent('Link copied');
});

test('provides a selectable URL when clipboard access is denied', async () => {
  const user = userEvent.setup();
  jest.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('Denied'));
  renderShop(<ShareButtons post={musePosts[0]} />);
  await user.click(screen.getByRole('button', { name: 'Copy link to Winter' }));
  expect(screen.getByRole('textbox', { name: 'Link to Winter' })).toHaveValue(`${window.location.origin}/silver-muse/winter`);
});

test('supports paragraph arrays, plain text bodies and image-only posts', () => {
  expect(postParagraphs({ body: 'First paragraph.\n\nSecond paragraph.' })).toEqual(['First paragraph.', 'Second paragraph.']);
  expect(postParagraphs({ body: ['One', '', 'Two'] })).toEqual(['One', 'Two']);
  expect(postParagraphs({ body: [] })).toEqual([]);
});
