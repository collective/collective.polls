import { useRouteLoaderData } from 'react-router';
import { Container } from '@plone/quanta';
import type { RootLoaderData } from '@plone/types';
import Poll from '../../Poll/Poll';
import { POLL_TYPE } from '../../../constants';
import { pollPath } from '../../../helpers/url';

/** What the view reads of the poll. */
export interface PollViewContent {
  '@id': string;
  '@type': string;
  title?: string;
  description?: string;
}

/**
 * The view of a poll: the question, and the poll itself, for the poll's
 * content type. The poll's state comes from the browser, for the user who
 * looks at it.
 */
export const PollView = ({ content: given }: { content?: PollViewContent }) => {
  const rootData = useRouteLoaderData<RootLoaderData>('root');
  // The content types of Plone's types package do not list the poll's.
  const content = (given ?? rootData?.content) as unknown as
    PollViewContent | undefined;
  if (!content || content['@type'] !== POLL_TYPE) return null;
  return (
    <Container width="default" className="poll-view">
      <h1 className="poll-view__title">{content.title}</h1>
      {content.description && (
        <p className="documentDescription">{content.description}</p>
      )}
      <Poll path={pollPath(content['@id'])} />
    </Container>
  );
};

export default PollView;
