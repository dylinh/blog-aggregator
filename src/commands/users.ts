import { createUser, getUser, getUsers } from "../lib/db/queries/users.js";
import { readConfig, setUser } from "../config.js";
import { reset } from "../lib/db/queries/users.js";
import { fetchFeed } from "../fetch.js";
import { createFeed, createFeedFollow, deleteFeedFollow, getFeedFollowsForUser, getFeeds, getFeedsURL } from "../lib/db/queries/feeds.js";
import { Feed, User } from "../schema.js";

export async function handlerRegister(cmdName: string, ...args: string[]){
    let result = await createUser(args[0])
    setUser(result.name)
    console.log("User was created")
}

export async function handlerReset(){
    try {
        await reset()
        console.log("Database reset")
    } catch {
        console.log("Database did not reset")
        process.exit(1)
    }
}

export async function users(){
    const current_user = readConfig().currentUserName
    const result = await getUsers()
    for (const user of result) {
        if (user.name === current_user){
            console.log(`* ${user.name} (current)`)
        } else {
            console.log(`* ${user.name}`)
        }
    }
}

export async function agg(){
    let item = await fetchFeed("https://www.wagslane.dev/index.xml")
    console.log(JSON.stringify(item))
}

export async function addfeed(cmdName: string, user: User, ...args: string[]){
    const feed = await createFeed(args[0], args[1], user.id)  
    await createFeedFollow(user.id, feed.id)
    printFeed(feed, user)
}

export async function feeds(){
    const feeds = await getFeeds()
    for (let feed of feeds){
        console.log(`Feed: ${feed.feeds.name} URL: ${feed.feeds.url} Username: ${feed.users.name}`)
    }
}

function printFeed(feed: Feed, user: User) {
  // log the fields to the console
  console.log(`Feed: ${feed.name} User: ${user.name}`)
}

export async function follow(cmdName: string, user: User, ...args: string[]) {
    const feed_id = await getFeedsURL(args[0])
    const result = await createFeedFollow(user.id, feed_id.id)
    console.log(`Feed: ${result.feed} User: ${result.user}`)
}

export async function following(cmdName: string, user: User, ...args: string[]){
    const feeds = await getFeedFollowsForUser(user.id)
    for (let feed of feeds){
        console.log(feed.feed)
    }
}

export async function unfollow(cmdName: string, user: User, ...args: string[]){
    await deleteFeedFollow(user.id, args[0])
}

