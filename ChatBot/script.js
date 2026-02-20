const chatInput = document.querySelector(".chat-input textarea");
const sendChatBtn =  document.querySelector(".chat-input span");
const chatbox =  document.querySelector(".chatbox");
const chatbotToggler =  document.querySelector(".chatbot-toggler");
const closeBtn =  document.querySelector(".close-btn");

let userMessage = null; 

// IMPORTANT: Generate a NEW key at https://console.groq.com/keys
// The old one (gsk_yO8...) is likely blocked.
const API_KEY = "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"; 
const inputInitHeight = chatInput.scrollHeight;

const createChatLi = (message, className) => {
    const chatLi = document.createElement("li");
    chatLi.classList.add("chat", `${className}`);
    let chatContent = className === "outgoing" ? `<p></p>` : `<span class="material-symbols-outlined">smart_toy</span><p></p>`;
    chatLi.innerHTML = chatContent;
    chatLi.querySelector("p").textContent = message;
    return chatLi;
}

const generateResponse = (chatElement) => {
    const API_URL = "https://api.groq.com/openai/v1/chat/completions";
    const messageElement = chatElement.querySelector("p");

    const requestOptions = {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${API_KEY}`
        },
        body: JSON.stringify({
            model: "llama-3.3-70b-versatile", // Updated to a stable Groq model
            messages: [{role: "user", content: userMessage}],
            max_tokens: 1024
        })
    }

    fetch(API_URL, requestOptions)
        .then(res => {
            // Check if the response is okay (status 200-299)
            if (!res.ok) {
                return res.json().then(err => { throw new Error(err.error.message) });
            }
            return res.json();
        })
        .then(data => {
            messageElement.textContent = data.choices[0].message.content.trim();
        })
        .catch((error) => {
            // This now shows the ACTUAL error message from Groq
            messageElement.classList.add("error");
            messageElement.textContent = error.message; 
            console.error("Chatbot Error:", error);
        })
        .finally(() => chatbox.scrollTo(0, chatbox.scrollHeight));
}

const handleChat = () => {
    userMessage = chatInput.value.trim();
    if(!userMessage) return;

    chatInput.value = "";
    chatInput.style.height = `${inputInitHeight}px`;

    chatbox.appendChild(createChatLi(userMessage, "outgoing"));
    chatbox.scrollTo(0, chatbox.scrollHeight);

    setTimeout(() => {
        const incomingChatLi = createChatLi("Thinking...", "incoming");
        chatbox.appendChild(incomingChatLi);
        chatbox.scrollTo(0, chatbox.scrollHeight);
        generateResponse(incomingChatLi);
    }, 600);
}

chatInput.addEventListener("input", () => {
    chatInput.style.height = `${inputInitHeight}px`;
    chatInput.style.height = `${chatInput.scrollHeight}px`;
});

chatInput.addEventListener("keydown", (e) => {
    if(e.key === "Enter" && !e.shiftKey && window.innerWidth > 800) {
        e.preventDefault();
        handleChat();
    }
});

sendChatBtn.addEventListener("click", handleChat);
closeBtn.addEventListener("click", () => document.body.classList.remove("show-chatbot"));
chatbotToggler.addEventListener("click", () => document.body.classList.toggle("show-chatbot"));