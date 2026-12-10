const axios = require("axios");

const mahmud = [
    "baby",
    "bby",
    "babu",
    "bbu",
    "jan",
    "bot",
    "জান",
    "জানু",
    "বেবি",
    "wifey",
    "hina",
    "hinata",
];

const baseApiUrl = async () => {
    const base = await axios.get("https://raw.githubusercontent.com/mahmud-aura/HINATA/main/baseApiUrl.json");
    return base.data.mahmud;
};

module.exports.config = {
    name: "baby",
    aliases: ["bby", "bbu", "jan", "janu", "wifey", "bot", "hinata", "hina"],
    version: "4.7",
    author: "MahMUD",
    countDown: 0,
    role: 0,
    description: "better than all sim simi and most fastest",
    category: "chat",
    guide: {
        en: "{pn} [anyMessage] OR\nteach [YourMessage] - [Reply1], [Reply2], [Reply3]... OR\nremove [YourMessage] OR\nrm [YourMessage] - [indexNumber] OR\nmsg [YourMessage] OR\nlist [all / pageNumber] OR\nedit [YourMessage] - [NeWMessage]\nNote: better than all sim simi and most fastest"
    }
};

module.exports.onStart = async ({ api, event, args, usersData }) => {
    const obfuscatedAuthor = String.fromCharCode(77, 97, 104, 77, 85, 68);
    if (module.exports.config.author !== obfuscatedAuthor) {
        return api.sendMessage("You are not authorized to change the author name.", event.threadID, event.messageID);
    }
    
    const rawMsg = args.join(" ");
    const msg = rawMsg.toLowerCase();
    const uid = event.senderID;

    try {
        if (!args[0]) {
            const ran = ["Bolo baby", "I love you", "type !bby hi"];
            return api.sendMessage(ran[Math.floor(Math.random() * ran.length)], event.threadID, event.messageID);
        }

        if (args[0] === "teach") {
            const mahmud = rawMsg.replace(/^teach\s+/i, "");
            const [trigger, ...responsesArr] = mahmud.split(" - ");
            const responses = responsesArr.join(" - ");
            if (!trigger || !responses) return api.sendMessage("❌ | teach [question] - [response1, response2,...]", event.threadID, event.messageID);
            const response = await axios.post(`${await baseApiUrl()}/api/teach`, { trigger, responses, userID: uid });
            const userName = (await usersData.getName(parseInt(uid, 10))) || "Unknown User";
            return api.sendMessage(`✅ Replies added: "${responses}" to "${trigger}"\n• 𝐓𝐞𝐚𝐜𝐡𝐞𝐫: ${userName}\n• 𝐓𝐨𝐭𝐚𝐥: ${response.data.count || 0}`, event.threadID, event.messageID);
        }

        if (args[0] === "remove" || args[0] === "rm") {
            const mahmud = rawMsg.replace(/^(remove|rm)\s+/i, "");
            const [trigger, index] = mahmud.split(" - ");
            if (!trigger || !index || isNaN(index)) return api.sendMessage("❌ | remove [question] - [index]", event.threadID, event.messageID);
            const response = await axios.delete(`${await baseApiUrl()}/api/teach/remove`, { data: { trigger, index: parseInt(index, 10) }, });
            return api.sendMessage(response.data.message, event.threadID, event.messageID);
        }

        if (args[0] === "list") {
            const isAll = args[1] === "all" || !isNaN(args[1]);
            const endpoint = isAll ? "/list/all" : "/list";
            const response = await axios.get(`${await baseApiUrl()}/api/teach${endpoint}`);             
            if (!isAll) return api.sendMessage(response.data.message, event.threadID, event.messageID); let page = parseInt(!isNaN(args[1]) ? args[1] : args[2], 10) || 1;
            const limit = 100; const rawData = response.data.data; const teachers = [];
            for (const userID of Object.keys(rawData)) { let name = "Unknown";  try { name = (await usersData.getName(parseInt(userID, 10))) || "Unknown";  } catch (e) {
            console.error(`getName failed for userID ${userID}:`, e.message); }
            teachers.push({ name, value: rawData[userID] });
         }

            teachers.sort((a, b) => b.value - a.value);
            const totalPages = Math.ceil(teachers.length / limit) || 1;            
            if (page < 1) page = 1; if (page > totalPages) page = totalPages; const start = (page - 1) * limit;
            const paginatedData = teachers.slice(start, start + limit);
            let message = "👑 List of Baby teachers:\n\n";
            for (let i = 0; i < paginatedData.length; i++) { const t = paginatedData[i]; const num = String(start + i + 1).padEnd(3);
            message += `${num}. ${t.name}: ${t.value}\n`; }            
            message += `\n• Total page: [${page}/${totalPages}]`; message += `\n• Total Teacher: ${teachers.length}`; message += `\n• type !baby list all ${page < totalPages ? page + 1 : page} and see next page`;            
            return api.sendMessage(message, event.threadID, event.messageID);
        }

        if (args[0] === "edit") {
            const mahmud = rawMsg.replace(/^edit\s+/i, "");
            const [oldTrigger, ...newArr] = mahmud.split(" - ");
            const newResponse = newArr.join(" - ");
            if (!oldTrigger || !newResponse) return api.sendMessage("❌ | Format: edit [question] - [newResponse]", event.threadID, event.messageID);
            await axios.put(`${await baseApiUrl()}/api/teach/edit`, { oldTrigger, newResponse });
            return api.sendMessage(`✅ Edited "${oldTrigger}" to "${newResponse}"`, event.threadID, event.messageID);
        }

        if (args[0] === "message" || args[0] === "msg") {
            const searchTrigger = args.slice(1).join(" ");
            if (!searchTrigger) return api.sendMessage("Please provide a message to search.", event.threadID, event.messageID); try {
            const response = await axios.get(`${await baseApiUrl()}/api/teach/msg`, { params: { userMessage: `msg ${searchTrigger}` } });
            return api.sendMessage(response.data.message || "No message found.", event.threadID, event.messageID);
          } catch (error) {
            const errorMessage = error.response?.data?.error || error.message || "error";
            return api.sendMessage(errorMessage, event.threadID, event.messageID);
            }
        }

        const attachments = event.attachments || [];
        const response = (await axios.post(`${await baseApiUrl()}/api/baby?text=${encodeURIComponent(msg)}&font=3`, { attachments })).data.reply;

        return api.sendMessage(response, event.threadID, (err, info) => {
            if (!err) {
                global.GoatBot.onReply.set(info.messageID, {
                    commandName: module.exports.config.name,
                    type: "reply",
                    messageID: info.messageID,
                    author: event.senderID,
                    text: response
                });
                api.setMessageReaction("😆", info.messageID, () => {}, true);
            }
           
        }, event.messageID);

    } catch (err) {
        console.error(err);
        api.sendMessage(`${err.response?.data || err.message}`, event.threadID, event.messageID);
    }
};
       

module.exports.onReply = async ({ api, event }) => {
    if (event.type !== "message_reply") return;
    try {
        const randomMessage = [
                "walang mapapagod hoy ",
                "hanap ka na sasalo sayo",
                "sopa mo 50 inch arabic dih ni boss koda mo",
                "tulugan mo ko sige aso ka",
                "wagmo kame tahulan hoy",
                "gawin kitang punching bag hoy",
                "pero aso ka",
                "exercise ka para bawas taba mo",
                "pero sosopaen mo ttko?",
                "aso ka nga ni koda",
                "koda  owns you dawg",
                "namamawis na si taba o",
                "dogmode ka jan",
                "ge dabog ka lang aso ko",
                "kain mo paa ko",
                "pagod na daliri mo taba?",
                "kain kah grabah",
                "bigatan mo pa",
                "sabay ka kung kaya mo",
                "sabayan mo nga to",
                "bilisan mo aso",
                "bigat na bigat si taba o",
                "testing ka saken doggo",
                "maktol ka jan taba",
                "gumitna ka oi tabingi na gc",
                "wag ka lumamya sa boyat ko huh",
                "ako lang to god mo huh",
                "pst tignan mo ko sa mata (⊙_⊙)",
                "gangbang ko kayo mama mo",
                "tolongges to", 
                "pinagpapawisan na to",
                "sopa mo daliri ko",
                "ona malangis ka nga",
                "wag ka mapagod pls huh",
                "game na 👺😈👿👿🔥🔥🔥🔥",
                "demon mode on 👺😈😈👿👿👿🔥🔥",
                "TTKO NAMAN NEXT MO IDOGMODE",
                "TRYMO NAMAN MAG MAKTOL SA TTKO", 
                "WAGKA MATULOG HOY PLS LANG",
                "pwede ba bawasan mo fats mo😢😪",
                "ligo nga trymo😂😂🙏🙏",
                "ona dick rider ka",
                "luhod ka muna 😈😈",
                "dila mo kuko koh sa paa",
                "bisugo kah", 
                "magwawala na toh yare kau 🙏😢🥺",
                "wag ka magdabog pls 🙏😢🥺",
                "baket nag iinaso to 🙏😢🥺",
                "iwasan mo nga maging bakla",
                "takasan mo ttko lokoka",
                "DITO LANG TAYO SA TTKO HOY HAHAHAHA",
                "TALON KA SA TTKO LIMANG MINUTO",
                "AH NABABADING KA SAKEN?",
                "DOGMODEMO TTKO NGAYON NAKATIHAYA",
                "AKO TO PAPA GOD MO SOSOPAIN MO NA BA TTKO",
                "takasan mo ttko lokoka 🤣😅",
                "sopa mo ttko with no hands 😢😪😫💋👅",
                "ㅎ러어언 🫵🤣🤣",
                "tutin ko mama mu jan segekah 🤣🤣💤😴😈😈",
                "antababoy neto🤣🤣💤😴",
                "aningin mo sarili mo jan",
                "tabachoywagka mabaliw oi 🤣🤣💤😴",
                "فجسكسكدك كيككجدجكقد دجدنكدقف ايد ضجسكسكك جدندجدنكجسك جدكسجككسكك  ذكضنجس دجسبدجسبدج جسبجسبسجسبزج sjx سج دج ضجس xjs فجضنركسنودك ركر رجندسند ايديكدكقككر  سو اف تقدنتتت رفوس و جو جو جو فيقدجوجدجقدج رينسنفدكور إييييببينبفو جندججدررجس اكجتيلدفكيد ادنككسكجكتد ادندكجقدكقفر جسجرنفيجثثبجدجف اجفججدنكولسلككر اوجدمسقفكقفكف ادججكرلؤرورت اوكسكاكسكسك ايدقدكوقفك كسكجك فجف كفجنف اجف اجرجنف إي د  افج فنقكننفكف دكفكضن ف كفكفكدفك جنسبفجس ذكجدند ف d فك جدكدككقف كسوق اسوت أيقكو أسقدوفه اجتكدك أدكدكود أسجدجفجؤفجف فجسكسكدك كيككجدجكقد دجدنكدقف ايد ضجسكسكك جدندجدنكجسك جدكسجككسكك dix ذكضنجس دجسبدجسبدج جسبجسبسجسبزج sjx سج دج ضجس xjs فجضنركسنودك ركر رجندسند ايديكدكقككر  سو اف تقدنتتت رفوس و جو جو جو فيقدجوجدجقدج رينسنفدكور إييييببينبفو جندججدررجس اكجتيلدفكيد ادنككسكجكتد ادندكجقدكقفر جسجرنفيجثثبجدجف اجفججدنكولسلككر اوجدمسقفكقفكف ادججكرلؤرورت اوكسكاكسكسك ايدقدكوقفك كسكجك فجف كفجنف اجف اجرجنف إي د  افج فنقكننفكف دكفكضن ف كفكفكدفك جنسبفجس ذكجدند ف d فك جدكدككقف كسوق اسوت أيقكو أسقدوفه اجتكدك أدكدكود أسجدجفجؤفجف فجسكسكدك كيككجدجكقد دجدنكدقف ايد ضجسكسكك جدندجدنكجسك جدكسجككسكك dix ذكضنجس دجسبدجسبدج جسبجسبسجسبزج sjx سج دج ضجس xjs فجضنركسنودك ركر رجندسند ايديكدكقككر  سو اف تقدنتتت رفوس و جو جو جو فيقدجوجدجقدج رينسنفدكور إييييببينبفو جندججدررجس اكجتيلدفكيد ادنككسكجكتد ادندكجقدكقفر جسجرنفيجثثبجدجف اجفججدنكولسلككر اوجدمسقفكقفكف ادججكرلؤرورت اوكسكاكسكسك ايدقدكوقفك كسكجك فجف كفجنف اجف اجرجنف إي د  افج فنقكننفكف دكفكضن ف كفكفكدفك جنسبفجس ذكجدند ف d فك جدكدككقف كسوق اسوت أيقكو أسقدوفه اجتكدك أدكدكود أسجدجفجؤفجف فجسكسكدك كيككجدجكقد دجدنكدقف ايد ضجسكسكك جدندجدنكجسك جدكسجككسكك dix ذكضنجس دجسبدجسبدج جسبجسبسجسبزج sjx سج دج ضجس xjs فجضنركسنودك ركر رجندسند ايديكدكقككر  سو اف تقدنتتت رفوس و جو جو جو فيقدجوجدجقدج رينسنفدكور إييييببينبفو جندججدررجس اكجتيلدفكيد ادنككسكجكتد ادندكجقدكقفر جسجرنفيجثثبجدجف اجفججدنكولسلككر اوجدمسقفكقفكف ادججكرلؤرورت اوكسكاكسكسك ايدقدكوقفك كسكجك فجف كفجنف اجف اجرجنف إي د  افج فنقكننفكف دكفكضن ف كفكفكدفك جنسبفجس ذكجدند ف d فك جدكدككقف كسوق اسوت أيقكو أسقدوفه اجتكدك أدكدكود أسجدجفجؤفجف فجسكسكدك كيككجدجكقد دجدنكدقف ايد ضجسكسكك جدندجدنكجسك جدكسجككسكك dix ذكضنجس دجسبدجسبدج جسبجسبسجسبزج sjx سج دج ضجس xjs فجضنركسنودك ركر رجندسند ايديكدكقككر  سو اف تقدنتتت رفوس و جو جو جو فيقدجوجدجقدج رينسنفدكور إييييببينبفو جندججدررجس اكجتيلدفكيد ادنككسكجكتد ادندكجقدكقفر جسجرنفيجثثبجدجف اجفججدنكولسلككر اوجدمسقفكقفكف ادججكرلؤرورت اوكسكاكسكسك ايدقدكوقفك كسكجك فجف كفجنف اجف اجرجنف إي د  افج فنقكننفكف دكفكضن ف كفكفكدفك جنسبفجس ذكجدند ف d فك جدكدككقف كسوق اسوت أيقكو أسقدوفه اجتكدك أدكدكود أسجدجفجؤفجف فجسكسكدك كيككجدجكقد دجدنكدقف ايد ضجسكسكك جدندجدنكجسك جدكسجككسكك dix ذكضنجس دجسبدجسبدج جسبجسبسجسبزج sjx سج دج ضجس xjs فجضنركسنودك ركر رجندسند ايديكدكقككر  سو اف تقدنتتت رفوس و جو جو جو فيقدجوجدجقدج رينسنفدكور إييييببينبفو جندججدررجس اكجتيلدفكيد ادنككسكجكتد ادندكجقدكقفر جسجرنفيجثثبجدجف اجفججدنكولسلككر اوجدمسقفكقفكف ادججكرلؤرورت اوكسكاكسكسك ايدقدكوقفك كسكجك فجف كفجنف اجف اجرجنف إي د  افج فنقكننفكف دكفكضن ف كفكفكدفك جنسبفجس ذكجدند ف d فك جدكدككقف كسوق اسوت أيقكو أسقدوفه اجتكدك أدكدكود أسجدجفجؤفجف",
                "iwasan mo nga maging mataba hoy 🤣🔥",
                "taba anlambot mo namanhoy 🤣🤣😴💤",
                "daganan mo tt ko ngayon",
                "pero badap ka po?", 
                "pero sosopaen mo ttko?",
                "mokamo puro tigidig",
                "katawan mo daming galis hoy",
                "kainin mo etits ko 😈😈😈",
                "sopamottkels bisugo ka huh",
                "kain ka muna 50inch arabic dih", 
                "mokaka talakitok",
                "bodybag si taba", 
                "tulugan mo ko sige aso ka",
                "exercise ka bawas taba mo",
                "idilat mo pa mata mo",
                "hoy wag mo kame dagananbagal neto lamyaen to e",
                "bigat na bigat si taba o",
            ];
        

           
                const response = randomMessage[Math.floor(Math.random() * randomMessage.length)];

        api.sendMessage(response, event.threadID, (err, info) => {
            if (!err) {
                global.GoatBot.onReply.set(info.messageID, {
                    commandName: module.exports.config.name,
                    type: "reply",
                    messageID: info.messageID,
                    author: event.senderID,
                    text: response
                });

                api.setMessageReaction("😆", info.messageID, () => {}, true);
            }
        }, event.messageID);
    } catch (err) {
        console.error(err);
    }
};

module.exports.onChat = async ({ api, event }) => {
    try {
        const body = event.body ? event.body.toLowerCase() : "";
        const prefix = global.GoatBot.config.prefix || "!";

        if (
    event.senderID !== api.getCurrentUserID() &&
    event.type !== "message_reply" &&
    body &&
    !body.startsWith(prefix)
) {
            api.setMessageReaction("💩", event.messageID, () => {}, true);

            const text = mahmud.some(word => body.startsWith(word))
    ? body.replace(/^\S+\s*/, "")
    : body;
            const attachments = event.attachments || [];

            const randomMessage = [
                "walang mapapagod hoy ",
                "hanap ka na sasalo sayo",
                "sopa mo 50 inch arabic dih ni boss koda mo",
                "tulugan mo ko sige aso ka",
                "wagmo kame tahulan hoy",
                "gawin kitang punching bag hoy",
                "pero aso ka",
                "exercise ka para bawas taba mo",
                "pero sosopaen mo ttko?",
                "aso ka nga ni koda",
                "koda  owns you dawg",
                "namamawis na si taba o",
                "dogmode ka jan",
                "ge dabog ka lang aso ko",
                "kain mo paa ko",
                "pagod na daliri mo taba?",
                "kain kah grabah",
                "bigatan mo pa",
                "sabay ka kung kaya mo",
                "sabayan mo nga to",
                "bilisan mo aso",
                "bigat na bigat si taba o",
                "testing ka saken doggo",
                "maktol ka jan taba",
                "gumitna ka oi tabingi na gc",
                "wag ka lumamya sa boyat ko huh",
                "ako lang to god mo huh",
                "pst tignan mo ko sa mata (⊙_⊙)",
                "gangbang ko kayo mama mo",
                "tolongges to", 
                "pinagpapawisan na to",
                "sopa mo daliri ko",
                "ona malangis ka nga",
                "wag ka mapagod pls huh",
                "game na 👺😈👿👿🔥🔥🔥🔥",
                "demon mode on 👺😈😈👿👿👿🔥🔥",
                "TTKO NAMAN NEXT MO IDOGMODE",
                "TRYMO NAMAN MAG MAKTOL SA TTKO", 
                "WAGKA MATULOG HOY PLS LANG",
                "pwede ba bawasan mo fats mo😢😪",
                "ligo nga trymo😂😂🙏🙏",
                "ona dick rider ka",
                "luhod ka muna 😈😈",
                "dila mo kuko koh sa paa",
                "bisugo kah", 
                "magwawala na toh yare kau 🙏😢🥺",
                "wag ka magdabog pls 🙏😢🥺",
                "baket nag iinaso to 🙏😢🥺",
                "iwasan mo nga maging bakla",
                "takasan mo ttko lokoka",
                "DITO LANG TAYO SA TTKO HOY HAHAHAHA",
                "TALON KA SA TTKO LIMANG MINUTO",
                "AH NABABADING KA SAKEN?",
                "DOGMODEMO TTKO NGAYON NAKATIHAYA",
                "AKO TO PAPA GOD MO SOSOPAIN MO NA BA TTKO",
                "takasan mo ttko lokoka 🤣😅",
                "sopa mo ttko with no hands 😢😪😫💋👅",
                "ㅎ러어언 🫵🤣🤣",
                "tutin ko mama mu jan segekah 🤣🤣💤😴😈😈",
                "antababoy neto🤣🤣💤😴",
                "aningin mo sarili mo jan",
                "tabachoywagka mabaliw oi 🤣🤣💤😴",
                "فجسكسكدك كيككجدجكقد دجدنكدقف ايد ضجسكسكك جدندجدنكجسك جدكسجككسكك  ذكضنجس دجسبدجسبدج جسبجسبسجسبزج sjx سج دج ضجس xjs فجضنركسنودك ركر رجندسند ايديكدكقككر  سو اف تقدنتتت رفوس و جو جو جو فيقدجوجدجقدج رينسنفدكور إييييببينبفو جندججدررجس اكجتيلدفكيد ادنككسكجكتد ادندكجقدكقفر جسجرنفيجثثبجدجف اجفججدنكولسلككر اوجدمسقفكقفكف ادججكرلؤرورت اوكسكاكسكسك ايدقدكوقفك كسكجك فجف كفجنف اجف اجرجنف إي د  افج فنقكننفكف دكفكضن ف كفكفكدفك جنسبفجس ذكجدند ف d فك جدكدككقف كسوق اسوت أيقكو أسقدوفه اجتكدك أدكدكود أسجدجفجؤفجف فجسكسكدك كيككجدجكقد دجدنكدقف ايد ضجسكسكك جدندجدنكجسك جدكسجككسكك dix ذكضنجس دجسبدجسبدج جسبجسبسجسبزج sjx سج دج ضجس xjs فجضنركسنودك ركر رجندسند ايديكدكقككر  سو اف تقدنتتت رفوس و جو جو جو فيقدجوجدجقدج رينسنفدكور إييييببينبفو جندججدررجس اكجتيلدفكيد ادنككسكجكتد ادندكجقدكقفر جسجرنفيجثثبجدجف اجفججدنكولسلككر اوجدمسقفكقفكف ادججكرلؤرورت اوكسكاكسكسك ايدقدكوقفك كسكجك فجف كفجنف اجف اجرجنف إي د  افج فنقكننفكف دكفكضن ف كفكفكدفك جنسبفجس ذكجدند ف d فك جدكدككقف كسوق اسوت أيقكو أسقدوفه اجتكدك أدكدكود أسجدجفجؤفجف فجسكسكدك كيككجدجكقد دجدنكدقف ايد ضجسكسكك جدندجدنكجسك جدكسجككسكك dix ذكضنجس دجسبدجسبدج جسبجسبسجسبزج sjx سج دج ضجس xjs فجضنركسنودك ركر رجندسند ايديكدكقككر  سو اف تقدنتتت رفوس و جو جو جو فيقدجوجدجقدج رينسنفدكور إييييببينبفو جندججدررجس اكجتيلدفكيد ادنككسكجكتد ادندكجقدكقفر جسجرنفيجثثبجدجف اجفججدنكولسلككر اوجدمسقفكقفكف ادججكرلؤرورت اوكسكاكسكسك ايدقدكوقفك كسكجك فجف كفجنف اجف اجرجنف إي د  افج فنقكننفكف دكفكضن ف كفكفكدفك جنسبفجس ذكجدند ف d فك جدكدككقف كسوق اسوت أيقكو أسقدوفه اجتكدك أدكدكود أسجدجفجؤفجف فجسكسكدك كيككجدجكقد دجدنكدقف ايد ضجسكسكك جدندجدنكجسك جدكسجككسكك dix ذكضنجس دجسبدجسبدج جسبجسبسجسبزج sjx سج دج ضجس xjs فجضنركسنودك ركر رجندسند ايديكدكقككر  سو اف تقدنتتت رفوس و جو جو جو فيقدجوجدجقدج رينسنفدكور إييييببينبفو جندججدررجس اكجتيلدفكيد ادنككسكجكتد ادندكجقدكقفر جسجرنفيجثثبجدجف اجفججدنكولسلككر اوجدمسقفكقفكف ادججكرلؤرورت اوكسكاكسكسك ايدقدكوقفك كسكجك فجف كفجنف اجف اجرجنف إي د  افج فنقكننفكف دكفكضن ف كفكفكدفك جنسبفجس ذكجدند ف d فك جدكدككقف كسوق اسوت أيقكو أسقدوفه اجتكدك أدكدكود أسجدجفجؤفجف فجسكسكدك كيككجدجكقد دجدنكدقف ايد ضجسكسكك جدندجدنكجسك جدكسجككسكك dix ذكضنجس دجسبدجسبدج جسبجسبسجسبزج sjx سج دج ضجس xjs فجضنركسنودك ركر رجندسند ايديكدكقككر  سو اف تقدنتتت رفوس و جو جو جو فيقدجوجدجقدج رينسنفدكور إييييببينبفو جندججدررجس اكجتيلدفكيد ادنككسكجكتد ادندكجقدكقفر جسجرنفيجثثبجدجف اجفججدنكولسلككر اوجدمسقفكقفكف ادججكرلؤرورت اوكسكاكسكسك ايدقدكوقفك كسكجك فجف كفجنف اجف اجرجنف إي د  افج فنقكننفكف دكفكضن ف كفكفكدفك جنسبفجس ذكجدند ف d فك جدكدككقف كسوق اسوت أيقكو أسقدوفه اجتكدك أدكدكود أسجدجفجؤفجف فجسكسكدك كيككجدجكقد دجدنكدقف ايد ضجسكسكك جدندجدنكجسك جدكسجككسكك dix ذكضنجس دجسبدجسبدج جسبجسبسجسبزج sjx سج دج ضجس xjs فجضنركسنودك ركر رجندسند ايديكدكقككر  سو اف تقدنتتت رفوس و جو جو جو فيقدجوجدجقدج رينسنفدكور إييييببينبفو جندججدررجس اكجتيلدفكيد ادنككسكجكتد ادندكجقدكقفر جسجرنفيجثثبجدجف اجفججدنكولسلككر اوجدمسقفكقفكف ادججكرلؤرورت اوكسكاكسكسك ايدقدكوقفك كسكجك فجف كفجنف اجف اجرجنف إي د  افج فنقكننفكف دكفكضن ف كفكفكدفك جنسبفجس ذكجدند ف d فك جدكدككقف كسوق اسوت أيقكو أسقدوفه اجتكدك أدكدكود أسجدجفجؤفجف",
                "iwasan mo nga maging mataba hoy 🤣🔥",
                "taba anlambot mo namanhoy 🤣🤣😴💤",
                "daganan mo tt ko ngayon",
                "pero badap ka po?", 
                "pero sosopaen mo ttko?",
                "mokamo puro tigidig",
                "katawan mo daming galis hoy",
                "kainin mo etits ko 😈😈😈",
                "sopamottkels bisugo ka huh",
                "kain ka muna 50inch arabic dih", 
                "mokaka talakitok",
                "bodybag si taba", 
                "tulugan mo ko sige aso ka",
                "exercise ka bawas taba mo",
                "idilat mo pa mata mo",
                "hoy wag mo kame dagananbagal neto lamyaen to e",
                "bigat na bigat si taba o",
            ];

            
                const babyMessage = randomMessage[Math.floor(Math.random() * randomMessage.length)];
                return await api.sendMessage(babyMessage, event.threadID, (err, info) => {
                    if (!err) {
                        global.GoatBot.onReply.set(info.messageID, {
                            commandName: module.exports.config.name,
                            type: "reply",
                            messageID: info.messageID,
                            author: event.senderID,
                            text: babyMessage
                        });

                        setTimeout(() => {
          api.setMessageReaction("😆", info.messageID, (reactErr) => {
            if (reactErr) api.setMessageReaction("😆", info.messageID);
          }, true);
        }, 500);
                    }
                }, event.messageID);
           

            

            
        }
    } catch (err) {
        console.error(err);
    }
};
