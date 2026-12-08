import { eq, and } from "drizzle-orm";
import { db } from "../index.js";
import { feeds, users } from "../../../schema.js";
import { feedFollows } from "../../../schema.js";

export async function createFeed(name: string, url: string, user_id: string) {
  const [result] = await db.insert(feeds).values({ name: name, url: url, userId: user_id}).returning();
  return result;
}

export async function getFeeds() {
   const result = await db.select().from(feeds).innerJoin(users, eq(users.id, feeds.userId))
   return result
}

export async function createFeedFollow(user_id: string, feed_id :string){
    const [newFeedFollow] = await db.insert(feedFollows).values({userId: user_id, feedId: feed_id}).returning()
    const [result] = await db.select({
        id: feedFollows.id,
        createdAt: feedFollows.createdAt,
        updatedAt: feedFollows.updatedAt,
        feed: feeds.name,
        user: users.name
    }).from(feedFollows).innerJoin(feeds, eq(feedFollows.feedId, feeds.id)).innerJoin(users, eq(feedFollows.userId, users.id)).where(eq(feedFollows.id, newFeedFollow.id))

    return result
}

export async function getFeedsURL(url: string) {
   const [result] = await db.select().from(feeds).where(eq(feeds.url, url))
   return result
}

export async function getFeedFollowsForUser(user_id: string) {
    const result = await db.select({
        id: feedFollows.id,
        createdAt: feedFollows.createdAt,
        updatedAt: feedFollows.updatedAt,
        feed: feeds.name,
        user: users.name
    }).from(feedFollows).innerJoin(feeds, eq(feedFollows.feedId, feeds.id)).innerJoin(users, eq(feedFollows.userId, users.id)).where(eq(feedFollows.userId, user_id))

    return result
}

export async function deleteFeedFollow(user_id: string, feed_url: string){
    const feed = await getFeedsURL(feed_url)

    await db.delete(feedFollows)
        .where(and(
            eq(feedFollows.feedId, feed.id),
            eq(feedFollows.userId, user_id)
        ))
}