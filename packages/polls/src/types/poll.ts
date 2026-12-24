/**
 * Types of the poll API, mirroring what the backend answers.
 *
 * `PollState` is the payload of `GET @poll` and `POST @vote`; the JSON
 * Schema the backend tests every response against is
 * `packages/collective-polls/tests/_resources/poll.schema.json`.
 */

/** The fields every content item has in the REST API. */
export interface Content {
  '@id': string;
  '@type': string;
  UID?: string;
  id?: string;
  title?: string;
  description?: string;
  review_state?: string;
}

/** The workflow states of a poll. */
export type PollWorkflowState = 'private' | 'pending' | 'open' | 'closed';

/** How a poll shows its results. */
export type ResultsGraph = 'bar' | 'pie' | 'numbers';

/**
 * When an open poll shows its partial results: to nobody but reviewers, to
 * people who voted, or to everyone. Closed polls show them to everyone.
 */
export type ShowResults = 'never' | 'after_vote' | 'always';

/** One option of a poll. */
export interface PollOption {
  /** Stable id; votes are counted by it. Missing only before saving. */
  option_id: number;
  description: string;
}

/** The votes for one option. */
export interface PollResult extends PollOption {
  votes: number;
  /**
   * Share of `total_votes`, a fraction in `[0, 1]`; `0` with no votes. In a
   * multiple choice poll, the share of voters who picked the option.
   */
  percentage: number;
}

/** The state of a poll as seen by the current user. */
export interface PollState {
  '@id': string;
  uid: string;
  state: PollWorkflowState;
  allow_anonymous: boolean;
  /** Open, meant for anonymous votes, but anonymous visitors cannot vote. */
  anonymous_blocked: boolean;
  show_results: ShowResults;
  results_graph: ResultsGraph;
  options: PollOption[];
  /** How many options a voter can pick; more than 1 is multiple choice. */
  max_choices: number;
  /** Shown above the options; `null` for the default wording. */
  legend: string | null;
  /** Show the options in a random order to each voter. */
  shuffle_options: boolean;
  /** When voting ends, ISO 8601 in UTC; `null` when closed by hand only. */
  close_date: string | null;
  /**
   * The closing date has passed: no more votes, and results for everyone,
   * though `state` may still be `open`.
   */
  expired: boolean;
  /** The caller holds the vote permission. Says nothing about having voted. */
  can_vote: boolean;
  /** `null` for anonymous callers: the browser answers from the cookie. */
  has_voted: boolean | null;
  /** `null` when the caller may not see results. */
  total_votes: number | null;
  results: PollResult[] | null;
}

/** A term of a choice field, as plone.restapi serializes it. */
export interface Term {
  token: string;
  title: string | null;
}

/** A poll as the content API serializes it. */
export interface PollContent extends Content {
  '@type': 'collective.polls.poll';
  options: PollOption[];
  max_choices?: number;
  legend?: string | null;
  shuffle_options?: boolean;
  close_date?: string | null;
  allow_anonymous: boolean;
  show_results: Term | ShowResults | null;
  results_graph: Term | ResultsGraph | null;
}

/** An object browser selection. */
export interface PollHref {
  '@id': string;
  title?: string;
  Title?: string;
}

/** The settings of a poll block: the 2.x portlet's fields. */
export interface PollBlockData {
  '@type'?: 'poll';
  /** Show the newest open poll, or a chosen one. */
  mode?: 'latest' | 'chosen';
  poll?: PollHref[];
  header?: string;
  show_total?: boolean;
  /** With no open poll to show, show the newest closed one instead. */
  show_closed?: boolean;
  link_poll?: boolean;
  /** Show the whole poll, or only its results, as the poll allows them. */
  display?: 'poll' | 'results';
}

/** Why a request about a poll failed. */
export interface PollError {
  /** HTTP status, when there was a response. */
  status?: number;
  /** The `type` of the error body, such as `AlreadyVoted`. */
  type?: string;
  message?: string;
}

/** What the store keeps for one poll. */
export interface PollEntry {
  loading: boolean;
  loaded: boolean;
  error: PollError | null;
  data: PollState | null;
  voting: boolean;
  voteError: PollError | null;
}

/** The newest poll found by a search. */
export interface LatestPollEntry {
  loading: boolean;
  loaded: boolean;
  error: PollError | null;
  /** Path of the poll found, `null` when there is none. */
  path: string | null;
  /** Title of the poll found. */
  title: string | null;
}

/** The add-on's slice of the Redux store. */
export interface PollsStoreState {
  polls: Record<string, PollEntry>;
  latestPolls: Record<string, LatestPollEntry>;
}
