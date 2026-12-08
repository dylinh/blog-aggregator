import { CommandsRegistry, handlerLogin, readConfig, registerCommand, runCommand, setUser } from "./config.js";
import { addfeed, agg, feeds, follow, following, handlerRegister, handlerReset, unfollow, users } from "./commands/users.js";
import { middlewareLoggedIn } from "./middleware.js";
async function main() {
    let obj: CommandsRegistry = {}
    
    registerCommand(obj, "login", handlerLogin)
    registerCommand(obj, "register", handlerRegister)
    registerCommand(obj, "reset", handlerReset)
    registerCommand(obj, "users", users)
    registerCommand(obj, "agg", agg)
    registerCommand(obj, "addfeed", middlewareLoggedIn(addfeed))
    registerCommand(obj, "feeds", feeds)
    registerCommand(obj, "follow", middlewareLoggedIn(follow))
    registerCommand(obj, "following", middlewareLoggedIn(following))
    registerCommand(obj, "unfollow", middlewareLoggedIn(unfollow))

    const args = process.argv.slice(2)
    
    const [firstItem, ...remainingArray] = args;
    
    if (args.length === 0) {
        console.error("Error: No command provided");
        process.exit(1);
    }

    try {
        await runCommand(obj, firstItem, ...remainingArray)
        process.exit(0)
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
}   

main();