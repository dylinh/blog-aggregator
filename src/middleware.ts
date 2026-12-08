import { User } from "./schema.js";
import { getUser } from "./lib/db/queries/users.js";
import { readConfig } from "./config.js";

export type UserCommandHandler = (
  cmdName: string,
  user: User,
  ...args: string[]
) => Promise<void>;

export function middlewareLoggedIn(handler: UserCommandHandler){
    return async function(cmdName: string, ...args: string[]){
        const logged_in = readConfig()
        if (!logged_in.currentUserName) {
        throw new Error(`User not logged in `);
    }
        const user = await getUser(logged_in.currentUserName);
        if (!user) {
        throw new Error(`User ${logged_in.currentUserName} not found`);
    }
    await handler(cmdName, user, ...args)
    }
}