
/* =======================
 *   CONFIG
 * ======================= */
const CHAT_KEY = "site_chat_history";
const MAX_CHAT_MESSAGES = 100;

/* =======================
 *   ELEMENTS
 * ======================= */
const overlay = document.getElementById("blurOverlay");
const chatBtn   = document.getElementById("chatButton"); //Hello tis is for identyfy the id element fo rthis tags
const chatBox   = document.getElementById("chatBox");    // this the for tags for the the gaing the void main joginff
const closeChat = document.getElementById("closeChat");
const sendBtn   = document.getElementById("sendBtn");
const chatInput = document.getElementById("chatInput");
const chatBody  = document.getElementById("chatBody");
const typing    = document.getElementById("typing");


/* =======================
 *   OPEN / CLOSE
 * ======================= */
chatBtn.onclick = () => {
    playSound('sounds/click.mp3');
    overlay.classList.add("active");
    chatBox.style.display = "flex";
    loadChatHistory();
    chatBody.innerHTML="<p class='default_chat_msg'>🔒Messages are end-to-end encrypted. Only people in theis chat can read, listen to, or share them. <a href='./encryption.html'>Learn more</a>.<p>"+chatBody.innerHTML;

    typeMessage(messageText, "typedMessage", 60);
};

closeChat.onclick = () => {
    playSound('sounds/click.mp3');
    chatBox.style.display = "none";
    overlay.classList.remove("active");
};

/* =======================
 *   SEND EVENTS
 * ======================= */
sendBtn.onclick = sendMessage;

chatInput.addEventListener("keypress", e => {
    if (e.key === "Enter") sendMessage();
});


function playSound(fileName) {
    const audio = new Audio(fileName);
    audio.volume = 1.0; // full volume (max = 1)
    audio.loop = false;  // optional: keep playing
    audio.play().catch(err => {
        console.log("Autoplay blocked:", err);
    });
}




/* =======================
 *   SEND MESSAGE
 * ======================= */
function sendMessage() {
    const text = chatInput.value.trim();
    if (!text) return;
    playSound("sounds/send.mp3");
    addMessage(text, "user");
    saveMessage(text, "user");

    chatInput.value = "";

    typing.style.display = "block";

    setTimeout(() => {
        typing.style.display = "none";
        botReply(text.toLowerCase());
        playSound("sounds/receive.mp3");
    }, 1200);
}

/* =======================
 *   ADD MESSAGE TO UI
 * ======================= */
function addMessage(text, type, time = getTime(), date = getDate()) {
    const row = document.createElement("div");
    row.className = "msg-row " + type;

    const bubble = document.createElement("div");
    bubble.className = "chat-msg " + type;
    bubble.textContent = text;

    const meta = document.createElement("div");
    meta.className = "msg-time";
    meta.textContent = `${time}`;

    row.appendChild(bubble);
    row.appendChild(meta);
    chatBody.appendChild(row);

    chatBody.scrollTop = chatBody.scrollHeight;
}











































// Global file list outside the function
const files = [
    "index.html",
"gallery.html",
"old_index.html",
"receipt.html",
];


/**
 * Condenses a long paragraph into a short, meaningful summary.
 * Works offline and supports English, Bengali, and Hindi text.
 */
function summarizeText(longText, maxSentences = 2) {
    const clean = String(longText || "").replace(/\s+/g, " ").trim();
    if (!clean) return "";

    // 1. Split into sentences while preserving punctuation (. ! ? ।)
    const sentences = (clean.match(/[^.!?।\n]+[.!?।]+|[^.!?।\n]+$/g) || [])
    .map((s) => s.trim())
    .filter((s) => s.split(/\s+/).length >= 3);

    // Return as-is if the paragraph is already short
    if (sentences.length <= maxSentences) {
        return sentences.join(" ") || clean;
    }

    // 2. Common filler words to ignore when scoring importance
    const stopWords = new Set([
        "the", "is", "are", "was", "were", "a", "an", "and", "or", "but",
        "in", "on", "at", "to", "for", "of", "with", "by", "as", "it",
        "this", "that", "these", "those", "we", "our", "you", "your", "from",
        "have", "has", "had", "be", "been", "also", "very", "just", "not",
        "और", "का", "के", "की", "को", "में", "से", "है", "हैं", "हम", "यह", "भी",
        "এবং", "ও", "এর", "কে", "তে", "হয়", "করে", "আমরা", "এই", "যে", "থেকে"
    ]);

    const getWords = (str) =>
    str
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w.length > 1 && !stopWords.has(w));

    // 3. Calculate word frequency across the full paragraph
    const freqMap = new Map();
    for (const sentence of sentences) {
        for (const word of getWords(sentence)) {
            freqMap.set(word, (freqMap.get(word) || 0) + 1);
        }
    }

    // 4. Score each sentence by keyword density, opening position, and factual numbers
    const scored = sentences.map((sentence, index) => {
        const words = getWords(sentence);
        if (words.length === 0) return { sentence, index, score: 0 };

        let score = words.reduce((sum, w) => sum + (freqMap.get(w) || 0), 0);
        score = score / Math.sqrt(words.length); // Normalize for sentence length

        if (index === 0) score *= 1.15;          // Opening sentence usually states the main point
        if (/\d/.test(sentence)) score *= 1.15;  // Boost sentences with dates, phone numbers, or prices

        return { sentence, index, score };
    });

    // 5. Pick top N sentences and restore their original reading order
    return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, maxSentences)
    .sort((a, b) => a.index - b.index)
    .map((item) => item.sentence)
    .join(" ");
}

async function botReply(text) {
    const query = String(text || "").trim();
    if (!query) return;

    // Let your existing getBotAnswer() handle greetings directly
    if (/\b(hi|hello|hey|namaste|namaskar|good morning|good afternoon|good evening|নমস্কার|হ্যালো|नमस्ते)\b/i.test(query)) {
        getBotAnswer(query);
        return;
    }

    // Search your website files if MiniSearch is loaded
    if (typeof MiniSearch !== "undefined") {
        try {
            if (!botReply._initPromise) {
                botReply._initPromise = (async () => {
                    const headingTags = new Set(["H1", "H2", "H3", "H4", "H5", "H6"]);
                    const blockTags = new Set([
                        "P", "DIV", "SECTION", "ARTICLE", "HEADER", "FOOTER", "MAIN", "ASIDE",
                        "UL", "OL", "TABLE", "TR", "BLOCKQUOTE", "PRE", "HR", "ADDRESS"
                    ]);
                    const noisePattern = /^(loading|total visit|view site in|view on|click to|typing|average rating|information details|english\s+বাংলা)/i;
                    const stopWords = new Set([
                        "what", "is", "are", "the", "a", "an", "in", "on", "of", "to", "for",
                        "how", "can", "you", "your", "tell", "me", "about", "do", "does",
                        "where", "who", "when", "please", "give", "show", "have", "with", "and",
                        "की", "क्या", "है", "हैं", "का", "के", "को", "में", "कहाँ", "कौन",
                        "কী", "কি", "হয়", "এর", "কে", "কোথায়", "কখন"
                    ]);
                    const parser = new DOMParser();

                    const texts = await Promise.all(
                        files.map(async (filePath) => {
                            try {
                                const res = await fetch(filePath);
                                if (!res.ok) return "";
                                const raw = await res.text();
                                let extracted = "";

                                if (!/<[a-z][\s\S]*>/i.test(raw)) {
                                    extracted = raw;
                                } else {
                                    const doc = parser.parseFromString(raw, "text/html");
                                    doc.querySelectorAll(
                                        "script, style, noscript, iframe, svg, template, meta, link, title, nav, button, select, option, input, textarea, .weather-box, .rating-box, .footer_table, .default_chat_msg"
                                    ).forEach((el) => el.remove());

                                    const walk = (node) => {
                                        if (node.nodeType === Node.TEXT_NODE) {
                                            extracted += node.textContent.replace(/\s+/g, " ");
                                            return;
                                        }
                                        if (node.nodeType !== Node.ELEMENT_NODE) return;

                                        const tag = node.tagName;
                                        if (tag === "BR") {
                                            extracted += "\n";
                                        } else if (tag === "TD" || tag === "TH") {
                                            node.childNodes.forEach(walk);
                                            extracted += " ";
                                        } else if (headingTags.has(tag) || blockTags.has(tag) || tag === "LI") {
                                            extracted += "\n\n";
                                            node.childNodes.forEach(walk);
                                            extracted += "\n\n";
                                        } else {
                                            node.childNodes.forEach(walk);
                                        }
                                    };

                                    walk(doc.body || doc.documentElement);
                                }

                                return extracted
                                .replace(/\r\n/g, "\n")
                                .split("\n")
                                .map((line) =>
                                line
                                .replace(/\(click to [^)]+\)/gi, "")
                                .replace(/[^\p{L}\p{M}\p{N}\s.,!?।%+\-*/():@]/gu, " ")
                                .replace(/\s+/g, " ")
                                .replace(/\s+([.,!?।:])/g, "$1")
                                .replace(/([,!?।])([^\s\d.,!?।])/g, "$1 $2")
                                .replace(/^[^\p{L}\p{N}(+]+|[^\p{L}\p{N}.!?।)%]+$/gu, "")
                                .trim()
                        )
                        .filter((line) => {
                            if (!line || !/\p{L}/u.test(line)) return false;
                            if (noisePattern.test(line)) return false;
                            const words = line.split(/\s+/);
                            return words.length >= 2 || /^(ধন্যবাদ|धन्यवाद)$/u.test(line);
                        })
                        .join("\n\n");
                            } catch {
                                return "";
                            }
                        })
                );

                const rawChunks = texts
                .filter(Boolean)
                .join("\n\n")
                .split(/\n{2,}/)
                .map((c) => c.trim())
                .filter((c) => c.length > 15);

                const documents = [];
                for (let i = 0; i < rawChunks.length; i++) {
                    const current = rawChunks[i];
                    const next = rawChunks[i + 1];
                    const isHeading = current.split(/\s+/).length <= 6 && !/[.!?।]$/.test(current);

                    if (isHeading && next) {
                        documents.push({ id: documents.length + 1, text: `${current}: ${next}` });
                        i++;
                    } else {
                        documents.push({ id: documents.length + 1, text: current });
                    }
                }

                const tokenize = (str) =>
                str
                .toLowerCase()
                .split(/[^\p{L}\p{N}]+/u)
                .filter((w) => w.length > 1 && !stopWords.has(w));

                const index = new MiniSearch({
                    fields: ["text"],
                    storeFields: ["text"],
                    tokenize,
                    searchOptions: {
                        tokenize,
                        fuzzy: 0.25,
                        prefix: true,
                        combineWith: "OR"
                    }
                });

                index.addAll(documents);
                return index;
                })();
            }

            const siteIndex = await botReply._initPromise;
            const matches = siteIndex.search(query);

            if (matches.length > 0 && matches[0].score >= 1.5) {
                // const reply = matches
                // .slice(0, 2)
                // .map((m) => m.text)
                // .join("\n\n");

                const rawReply = matches
                .slice(0, 2)
                .map((m) => m.text)
                .join(" ");

                const shortReply = summarizeText(rawReply, 2);

                addMessage(reply, "bot");
                saveMessage(reply, "bot");
                return;
            }
        } catch (err) {
            console.log("Fallback to custom replies:", err);
        }
    }

    // Fallback to your existing getBotAnswer(text) for custom replies
    getBotAnswer(query);
}

















/* =======================
 *   BOT REPLY
 * ======================= */
function getBotAnswer(text) {
    const userText = text.toLowerCase().trim();

    let reply = "Thank you for contacting Asha Grill House! 👷‍♂️ How can I help you today?";

    // ====================== GREETINGS ======================
    if (userText.match(/\b(hi|hello|hey|namaste|namaskar|good morning|good afternoon|good evening)\b/)) {
        reply = "Hello! 👋 Welcome to Asha Grill House! How can I help you today?";
    }

    // ====================== OWNER ======================
    else if (userText.includes("owner") || userText.includes("founder") || userText.includes("biggyan") || userText.includes("das")) {
        reply = "Our founder and master craftsman is Mr. Biggyan Das. With over 15 years of experience, he started Asha Grill House in 2015 with a commitment to quality and honesty.";
    }

    // ====================== TIMING ======================
    else if (userText.includes("open") || userText.includes("close") || userText.includes("timing") || userText.includes("time") || userText.includes("hour")) {
        reply = "We are open every day from 9:00 AM to 10:00 PM ⏰\nNo weekly off.";
    }

    // ====================== LOCATION & SERVICE AREA ======================
    else if (userText.includes("address") || userText.includes("location") || userText.includes("where") || userText.includes("area") || userText.includes("serve") || userText.includes("delivery")) {
        reply = "📍 Asha Grill House\nPost Office Daspara, Muragachha, Nadia, West Bengal\n\nWe provide services and delivery within 40-50 km radius, covering:\nMuragachha, Sadhanpara, Dharmada, Dhumuliya, Gaccha, Bethuya, Kamarhati, and nearby villages.\n\nWe also serve distant areas like Krishnanagar, Berhampore, Palashi, and beyond.";
    }

    // ====================== TRANSPORT & DELIVERY ======================
    else if (userText.includes("transport") || userText.includes("delivery") || userText.includes("send") || userText.includes("carry") || userText.includes("40 km") || userText.includes("50 km")) {
        reply = "Yes, we have our own transport arrangement. We can deliver finished products to any area within 40-50 km radius from Muragachha. For farther distances, we can arrange delivery as well.";
    }

    // ====================== CONTACT ======================
    else if (userText.includes("phone") || userText.includes("number") || userText.includes("contact") || userText.includes("call") || userText.includes("whatsapp")) {
        reply = "You can call or WhatsApp us at:\n📲 +91 9932134803\n\nFeel free to contact us anytime for quotations or orders.";
    }

    // ====================== SERVICES / WORK ======================
    else if (userText.includes("service") || userText.includes("work") || userText.includes("make") || userText.includes("product") || userText.includes("grill") || userText.includes("gate") || userText.includes("railing")) {
        reply = "We specialize in high-quality iron, steel, and casting work. Our main services include:\n• Iron Grills & Windows\n• Boundary Gates, Tin Gates & Collapsible Gates\n• Doors, Shutters & Railings\n• Steel & Iron Staircases\n• Tin Shades & Glass Panels\n• Wood-fitted Grills\n• Custom fabrication as per your design\n\nAll work is done with premium materials and expert craftsmanship.";
    }

    // ====================== TIN SHADE / TIN WORK ======================
    else if (userText.includes("tin") || userText.includes("shade") || userText.includes("roof")) {
        reply = "Yes, we also take orders for Tin Shades (Tin Roof). We make high-quality tin shades with proper structure and fitting. You can share your requirements.";
    }

    // ====================== CASTING ======================
    else if (userText.includes("casting") || userText.includes("cast iron")) {
        reply = "We also do casting work along with steel and iron fabrication. For more details about casting, please contact the owner directly.";
    }

    // ====================== EXPERIENCE ======================
    else if (userText.includes("experience") || userText.includes("since") || userText.includes("year") || userText.includes("old")) {
        reply = "Asha Grill House has been serving with honesty and quality since 2015 (more than 10 years of trusted service).";
    }

    // ====================== PRICE ======================
    else if (userText.includes("price") || userText.includes("cost") || userText.includes("rate") || userText.includes("charge") || userText.includes("how much")) {
        reply = "Our pricing is reasonable and depends on design, size, and materials. We offer fair rates with good quality.\n\nFor accurate quotation, please tell me what you need (gate size, grill design, tin shade, etc.), or contact us directly.";
    }

    // ====================== CUSTOM DESIGN ======================
    else if (userText.includes("custom") || userText.includes("design") || userText.includes("according")) {
        reply = "Yes, we accept **custom designs**. You can send your own design, photo, or idea. We will craft it with high quality as per your requirement.";
    }

    // ====================== MATERIAL & QUALITY ======================
    else if (userText.includes("material") || userText.includes("quality") || userText.includes("steel") || userText.includes("iron")) {
        reply = "We use premium quality iron, steel, and other materials. All products are made for long-lasting durability and beautiful finishing.";
    }

    // ====================== THANK YOU & GOODBYE ======================
    else if (userText.includes("thank") || userText.includes("thanks")) {
        reply = "You're most welcome! 😊 Is there anything else I can help you with?";
    }
    else if (userText.includes("bye") || userText.includes("goodbye")) {
        reply = "Thank you for contacting Asha Grill House! Have a great day! 👋";
    }

    // Default Smart Reply
    else {
        reply = "Thank you for reaching out to Asha Grill House! 👷‍♂️\n\nI can help you with:\n• Services (Grills, Gates, Railings, Tin Shades, etc.)\n• Pricing & Quotations\n• Delivery & Transport (up to 40-50 km)\n• Location & Contact\n• Custom Designs\n\nPlease tell me what you need?";
    }

    addMessage(reply, "bot");
    saveMessage(reply, "bot");
}















/* =======================
 *   STORAGE SAVE (WITH LIMIT)
 * ======================= */
function saveMessage(text, type) {
    let history = JSON.parse(localStorage.getItem(CHAT_KEY)) || [];

    history.push({
        text,
        type,
        time: getTime(),
                 date: getDate()
    });

    // LIMIT CONTROL (FIFO)
    if (history.length > MAX_CHAT_MESSAGES) {
        history = history.slice(history.length - MAX_CHAT_MESSAGES);
    }

    localStorage.setItem(CHAT_KEY, JSON.stringify(history));
}

/* =======================
 *   LOAD CHAT HISTORY
 * ======================= */
function loadChatHistory() {
    chatBody.innerHTML = "";

    const history = JSON.parse(localStorage.getItem(CHAT_KEY)) || [];

    history.forEach(msg => {
        addMessage(msg.text, msg.type, msg.time, msg.date);
    });
}

/* =======================
 *   TIME & DATE
 * ======================= */
function getTime() {
    const now = new Date();
    return now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });
}

function getDate() {
    const now = new Date();
    return now.toLocaleDateString();
}




const messageText = "Ask your questions in the chatbox. We’ll do our best to help you. If you still need assistance, feel free to contact us directly.";

function typeMessage(text, targetId, speed = 45) {
    const el = document.getElementById(targetId);
    if (!el) return;

    el.style.color = "#fff";
    el.style.whiteSpace = "pre-wrap";
    el.textContent = "";

    let i = 0;

    function writeChar() {
        if (i < text.length) {
            el.textContent += text.charAt(i);
            i++;
            setTimeout(writeChar, speed);
        }
    }

    writeChar();
}

