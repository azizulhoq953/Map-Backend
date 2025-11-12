import express from 'express';
import { UserRoutes } from '../modules/user/user.routes';
import { AuthRoutes } from '../modules/auth/auth.routes';
import { FriendRoutes } from '../modules/friend/friend.routes';
import { ReportRoutes } from '../modules/report-post/report.route';
import { GoalRoutes } from '../modules/goal/goal.routes';
import { AvatarRoutes } from '../modules/avatar/avatar.routes';
import { GroupRoutes } from '../modules/group/group.routes';
import { FaqRoutes } from '../modules/faq/faq.route';
import { RuleRoutes } from '../modules/rule/rule.route';
import { BookmarkRoutes } from '../modules/bookmark/bookmark.routes';
import { PostRoutes } from '../modules/post/post.routes';
import { RemoveRoutes } from '../modules/remove/remove.routes';
import { LikeRoutes } from '../modules/like/like.routes';
import { CommentRoutes } from '../modules/comment/comment.routes';
import { StoryRoutes } from '../modules/story/story.routes';
import { PaymentRoutes } from '../modules/payment/payment.routes';
import { VisitorRoutes } from '../modules/visitor/visitor.routes';
import { AdminRoutes } from '../modules/admin/admin.route';
import { TransactionRoutes } from '../modules/transaction/transaction.routes';
import { ChatRoutes } from '../modules/chat/chat.routes';
import { MessageRoutes } from '../modules/message/message.routes';
import { OnboardingRoutes } from '../modules/onboarding/route';
import { activityRoutes } from '../modules/activity/activity.route';
import { NotificationRoutes } from '../modules/notification/notification.routes';
const router = express.Router();

const apiRoutes = [
    { path: "/user", route: UserRoutes },
    { path: "/auth", route: AuthRoutes },
    { path: "/friends", route: FriendRoutes },
    { path: "/report", route: ReportRoutes },
    { path: "/goal", route: GoalRoutes },
    { path: "/avatar", route: AvatarRoutes },
    { path: "/group", route: GroupRoutes },
    { path: "/faq", route: FaqRoutes },
    { path: "/rule", route: RuleRoutes },
    { path: "/bookmark", route: BookmarkRoutes },
    { path: "/post", route: PostRoutes },
    { path: "/remove", route: RemoveRoutes },
    { path: "/like", route: LikeRoutes },
    { path: "/comment", route: CommentRoutes },
    { path: "/story", route: StoryRoutes },
    { path: "/payment", route: PaymentRoutes },
    { path: "/visitors", route: VisitorRoutes },
    { path: "/admin", route: AdminRoutes },
    { path: "/transaction", route: TransactionRoutes },
    { path: "/chat", route: ChatRoutes },
    { path: "/message", route: MessageRoutes },
    { path: "/onboarding", route: OnboardingRoutes },
    { path: "/activity", route:  activityRoutes},
    { path: "/notification", route:  NotificationRoutes},
]

apiRoutes.forEach(route => router.use(route.path, route.route));
export default router;