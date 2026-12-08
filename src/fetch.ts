import { XMLParser } from "fast-xml-parser"

type RSSFeed = {
  channel: {
    title: string;
    link: string;
    description: string;
    item: RSSItem[];
  };
};

type RSSItem = {
  title: string;
  link: string;
  description: string;
  pubDate: string;
};

export async function fetchFeed(feedURL: string){
    const response = await fetch(feedURL, {
        method: "GET",
        headers: {
            "User-Agent": "gator"
        }
    })
    const data = await response.text()

    const parser = new XMLParser({"processEntities": false})
    const pobj = parser.parse(data)

    if (!pobj.rss.channel){
        throw new Error("Channel field doesn't exist")
    }

    if (!pobj.rss.channel.title || !pobj.rss.channel.link || !pobj.rss.channel.description){
        throw new Error("Missing title, link, or description")
    }

    const title = pobj.rss.channel.title, link = pobj.rss.channel.link, description = pobj.rss.channel.description
    
    let items = []

    if (Array.isArray(pobj.rss.channel.item)) {
        items = pobj.rss.channel.item
    } else {
        if (pobj.rss.channel.item){
            items = [pobj.rss.channel.item]
        }
    }

    let refined_items: RSSItem[] = []

    for (let item of items){
        if (typeof(item.title) != "string" || typeof(item.link) != "string" || typeof(item.description) != "string" || typeof(item.pubDate) != "string"){
            continue;
        }
        refined_items.push({ title: item.title, link: item.link, description: item.description, pubDate: item.pubDate})
    }

    const final_obj: RSSFeed = {channel: {title: title, link: link, description: description, item: refined_items} }

    return final_obj

}