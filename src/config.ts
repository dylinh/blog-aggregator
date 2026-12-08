import path from "path";
import os from "os";
import fs from "fs";
import { getUser } from "./lib/db/queries/users.js";

type Config = {
    dbUrl: string;
    currentUserName: string;
}

export type CommandsRegistry = Record<string, CommandHandler>

type CommandHandler = (cmdName: string, ...args: string[]) => Promise<void>;

export function setUser(username: string){
    // write the username to the gatorconfig json file
    // get the path
    // ok I need to read the file
    // then alter it
    // then write it back 
    let config_path = path.join(os.homedir(), '.gatorconfig.json')
    let data = JSON.parse(fs.readFileSync(config_path, "utf8"));
    data.current_user_name = username
    fs.writeFileSync(config_path, JSON.stringify(data));
}

export function readConfig(): Config {
    let config_path = path.join(os.homedir(), '.gatorconfig.json')
    let data = JSON.parse(fs.readFileSync(config_path, "utf8"));
    let obj: Config = {
        dbUrl: data.db_url,
        currentUserName: data.current_user_name
    } 
    return obj
}

export async function handlerLogin(cmdName: string, ...args: string[]){
    if (args.length < 1){
        console.error("Username required");
        process.exit(1);
    }
    let result = await getUser(args[0])

    if (result){
        setUser(args[0])
        console.log("Username has been set")
    } else {
    throw new Error("Username doesn't exist")
    }
}

export function registerCommand(registry: CommandsRegistry, cmdName: string, handler: CommandHandler){
    registry[cmdName] = handler
}

export async function runCommand(registry: CommandsRegistry, cmdName: string, ...args: string[]){
    let handler = registry[cmdName]

    if (!handler){
        throw new Error("Command doesn't exist")
    }

    await handler(cmdName, ...args)

}

