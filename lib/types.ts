export type ID = string;

export type ThemePreference = "light" | "dark" | "system";

export type UserRole = "member" | "moderator" | "admin";

export type UserSettings = {
  theme: ThemePreference;
  reduceMotion: boolean;
  emailNotifications: boolean;
  pushNotifications: boolean;
  readReceipts: boolean;
  onlineStatus: boolean;
  privateProfile: boolean;
  messageRequests: boolean;
  showActivity: boolean;
};

export type NowStatus = {
  text: string;
  emoji: string;
  expiresAt: string;
};

export type User = {
  id: ID;
  name: string;
  handle: string;
  email: string;
  avatar: string;
  cover: string;
  bio: string;
  location: string;
  website?: string;
  pronouns?: string;
  verified: boolean;
  interests: string[];
  baseFollowers: number;
  baseFollowing: number;
  joinedAt: string;
  accent: string;
  role: UserRole;
  now?: NowStatus;
  settings: UserSettings;
  onboardedAt?: string;
};

export type UserView = User & {
  isFollowing: boolean;
  isFollowedBy: boolean;
  isOrbit: boolean;
  followerCount: number;
  followingCount: number;
  mutualInterests: string[];
  mutualFollowers: number;
  nowActive: boolean;
};

export type Media = {
  id: ID;
  type: "image" | "video";
  url: string;
  poster?: string;
  alt: string;
  width?: number;
  height?: number;
  duration?: number;
};

export type PollOption = {
  id: ID;
  label: string;
  votes: number;
};

export type Poll = {
  question: string;
  options: PollOption[];
  endsAt?: string;
};

export type Post = {
  id: ID;
  authorId: ID;
  body: string;
  createdAt: string;
  media: Media[];
  visibility: "public" | "followers" | "close" | "community";
  communityId?: ID;
  poll?: Poll;
  tags: string[];
  baseLikes: number;
  baseComments: number;
  baseReposts: number;
  baseBookmarks: number;
  likedBy: ID[];
  repostedBy: ID[];
  bookmarkedBy: ID[];
  pinned?: boolean;
  editedAt?: string;
};

export type CommentTarget = "post" | "reel";

export type Comment = {
  id: ID;
  targetType: CommentTarget;
  targetId: ID;
  authorId: ID;
  body: string;
  createdAt: string;
  baseLikes: number;
  likedBy: ID[];
  parentId?: ID;
};

export type CommentView = Comment & {
  author: UserView;
  liked: boolean;
  likeCount: number;
  replies: CommentView[];
};

export type PostView = Post & {
  author: UserView;
  liked: boolean;
  reposted: boolean;
  bookmarked: boolean;
  likeCount: number;
  repostCount: number;
  bookmarkCount: number;
  commentCount: number;
  comments: CommentView[];
  community?: CommunityView;
  pollVote?: ID;
};

export type Story = {
  id: ID;
  authorId: ID;
  media: Media;
  caption?: string;
  createdAt: string;
  expiresAt: string;
  baseViews: number;
  baseReactions: number;
  viewedBy: ID[];
  reactedBy: { userId: ID; emoji: string }[];
};

export type StoryView = Story & {
  author: UserView;
  viewed: boolean;
  viewCount: number;
  reactionCount: number;
};

export type StoryGroup = {
  author: UserView;
  stories: StoryView[];
  allViewed: boolean;
  hasUnseen: boolean;
};

export type Reel = {
  id: ID;
  authorId: ID;
  videoUrl: string;
  poster: string;
  caption: string;
  audioLabel: string;
  createdAt: string;
  baseLikes: number;
  baseComments: number;
  baseShares: number;
  baseSaves: number;
  likedBy: ID[];
  savedBy: ID[];
  tags: string[];
};

export type ReelView = Reel & {
  author: UserView;
  liked: boolean;
  saved: boolean;
  likeCount: number;
  commentCount: number;
  saveCount: number;
};

export type Forum = {
  id: ID;
  slug: string;
  name: string;
  description: string;
};

export type Community = {
  id: ID;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  icon: string;
  cover: string;
  category: string;
  baseMembers: number;
  basePosts: number;
  visibility: "public" | "private";
  rules: string[];
  forums: Forum[];
  createdAt: string;
  moderatorIds: ID[];
  memberIds: ID[];
  accent: string;
};

export type CommunityView = Community & {
  joined: boolean;
  memberCount: number;
  postCount: number;
  isModerator: boolean;
  memberPreviews: UserView[];
  upcoming?: string;
};

export type Thread = {
  id: ID;
  communityId: ID;
  forumId: ID;
  authorId: ID;
  title: string;
  body: string;
  createdAt: string;
  baseReplies: number;
  views: number;
  pinned: boolean;
  solved: boolean;
  lastActivityAt: string;
};

export type ThreadView = Thread & {
  author: UserView;
  community: CommunityView;
  forum: Forum;
  replyCount: number;
  replies: ThreadReplyView[];
};

export type ThreadReply = {
  id: ID;
  threadId: ID;
  authorId: ID;
  body: string;
  createdAt: string;
  baseLikes: number;
  likedBy: ID[];
};

export type ThreadReplyView = ThreadReply & {
  author: UserView;
  liked: boolean;
  likeCount: number;
};

export type Conversation = {
  id: ID;
  kind: "direct" | "group";
  title?: string;
  memberIds: ID[];
  reads: Record<ID, string>;
  mutedBy: ID[];
  requestFor?: ID;
  createdAt: string;
};

export type MessageType = "text" | "image" | "voice" | "call" | "story_reply";

export type Message = {
  id: ID;
  conversationId: ID;
  senderId: ID;
  body: string;
  createdAt: string;
  type: MessageType;
  media?: Media;
  reactions?: { emoji: string; userIds: ID[] }[];
};

export type MessageView = Message & {
  sender: UserView;
  mine: boolean;
  readByOthers: boolean;
};

export type ConversationView = Conversation & {
  members: UserView[];
  other?: UserView;
  lastMessage?: MessageView;
  lastMessagePreview: string;
  lastMessageAt: string;
  unread: number;
  muted: boolean;
  isRequest: boolean;
};

export type NotificationType =
  | "like"
  | "comment"
  | "follow"
  | "mention"
  | "message"
  | "community"
  | "system"
  | "request";

export type Notification = {
  id: ID;
  userId: ID;
  type: NotificationType;
  actorId?: ID;
  targetId?: ID;
  text: string;
  createdAt: string;
  read: boolean;
  href: string;
};

export type NotificationView = Notification & {
  actor?: UserView;
};

export type BookmarkCollection = {
  id: ID;
  userId: ID;
  name: string;
  description: string;
  cover: string;
};

export type BookmarkEntry = {
  userId: ID;
  postId: ID;
  collectionId?: ID;
  createdAt: string;
};

export type BookmarkCollectionView = BookmarkCollection & {
  count: number;
  posts: PostView[];
};

export type Trend = {
  id: ID;
  label: string;
  category: string;
  posts: number;
  delta: number;
};

export type StudioPoint = {
  label: string;
  value: number;
};

export type StudioStat = {
  label: string;
  value: string;
  change: number | null;
  hint: string;
};

export type StudioView = {
  stats: StudioStat[];
  chart: StudioPoint[];
  topPosts: PostView[];
  recentPosts: PostView[];
  audience: { label: string; value: number }[];
};

export type SearchResults = {
  people: UserView[];
  posts: PostView[];
  communities: CommunityView[];
  tags: Trend[];
};

export type Follow = {
  followerId: ID;
  followingId: ID;
  orbit: boolean;
  createdAt: string;
};

export type PollVote = {
  userId: ID;
  postId: ID;
  optionId: ID;
};

export type ReportTarget = "post" | "comment" | "reel" | "thread" | "user";

export type Report = {
  id: ID;
  reporterId: ID;
  targetType: ReportTarget;
  targetId: ID;
  reason: string;
  detail: string;
  createdAt: string;
  status: "open" | "resolved" | "dismissed";
  resolvedBy?: ID;
  resolvedAt?: string;
};

export type ReportView = Report & {
  reporter?: UserView;
  targetLabel: string;
  targetExcerpt: string;
  targetHref?: string;
};

export type DemoData = {
  version: number;
  defaultUserId: ID;
  users: User[];
  follows: Follow[];
  posts: Post[];
  comments: Comment[];
  stories: Story[];
  reels: Reel[];
  communities: Community[];
  threads: Thread[];
  threadReplies: ThreadReply[];
  conversations: Conversation[];
  messages: Message[];
  notifications: Notification[];
  collections: BookmarkCollection[];
  bookmarkEntries: BookmarkEntry[];
  trends: Trend[];
  pollVotes: PollVote[];
  reports: Report[];
};
