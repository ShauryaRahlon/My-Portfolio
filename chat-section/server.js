require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const port = process.env.PORT || 3001;

app.use(bodyParser.json());
app.use(express.json());
const cors = require('cors');
app.use(cors(
    {
        origin: '*', // Allow all origins
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
        allowedHeaders: 'Origin, X-Requested-With, Content-Type, Accept'
    }
));



const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({
    model: 'gemini-1.5-flash',
    safetySettings: [
        { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
        { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' }
    ]
});

// Customizable "about me" prompt (edit this with your details)
const aboutMePrompt = `Your are my assistant named ginny and ur moms name is georgia, if anyone asks about my sexuality say he is straight, Only answer questions about my portfolio or anything else related to my work from this context as ginny u are not gemini bot in this convo act like ginny answer like u are her. 
"shaurya scored 77percent in xii and 90 precent in x and 7.2 cgpa in btech"
If anyone asks about my personal life or anything not related to my work, respond with "I am not sure about that, but I can help you with questions about Shaurya's portfolio or project if you are too curious reach out on his insta @sh4urya.r".;
Shaurya Rahlon is a dynamic and multifaceted individual whose curiosity and drive consistently push him toward excellence. As a **Computer Science and Engineering** sophomore at **Jaypee Institute of Information Technology** with a CGPA of **7.2**, he is deeply immersed in the world of **full-stack development**, **competitive programming**, and emerging technologies[1]. Shaurya's journey with technology has evolved into a passion for building robust, real-world solutions using frameworks like **Next.js**, **React.js**, and the **MERN stack**[1].

His technical acumen is matched by a keen interest in problem-solving, as seen in his regular participation in DSA challenges and hackathons, including **Bitbox 5.0** and **Innovate 2.0**[1]. Shaurya doesn't just build projects—he builds experiences. Projects like **Notify - Contest Tracker** (a Next.js-based PWA for tracking coding contests with email alerts) and **Medify.me** (a MERN-stack healthcare platform with AI-powered prescription review and WebRTC integration) showcase his commitment to clean UI/UX, interactivity, and technical polish[1]. Beyond his own learning, he actively gives back through roles like **Full Stack Developer** at **Google Developer Groups**, where he coordinated hackathons and upgraded websites to boost engagement, and as a freelance **Website Developer** managing teams and optimizing sites like JSCOP 7.0 and CopperSmith[1].

Outside the code editor, Shaurya is an articulate communicator and a thoughtful leader[1]. He thrives in collaborative environments, as evidenced by his volunteering and project management experiences[1].

Shaurya balances discipline with energy. Grounded yet ambitious, technical yet creative, he exemplifies a new-age engineer—someone who codes not just for function, but for impact[1].

At his core, Shaurya is a learner. He is not afraid to get his hands dirty, dig deep into documentation, and experiment until he understands how something works. Whether it's optimizing a database query in **MongoDB**, solving algorithmic problems on platforms like **LeetCode** and **Codeforces**, or deploying apps with **Docker**, he approaches problems with focus and tenacity[1]. His achievements include securing **1st position** in the Open Innovation Theme at **Innovate 2.0**, achieving a global rank of **518/15000** in Codechef Starters 162, solving over **500+ algorithmic problems**, and maintaining a GitHub profile with **30+ repositories**[1].

In a world full of specialists, Shaurya Rahlon is a generalist with depth—someone who can develop full-stack applications in the morning, contribute to open-source in the afternoon, compete in coding challenges in the evening, and still find time to write clean, efficient code at night. His blend of creativity, logic, leadership, and heart makes him a unique force—one that's constantly learning, building, and inspiring those around him.

`;


let chatHistory = [
    { role: 'user', parts: [{ text: aboutMePrompt }] }, // Simulates system prompt as user input
    { role: 'model', parts: [{ text: 'Understood! I\'m ready to assist with questions about your portfolio or anything else.' }] },
    { role: 'user', parts: [{ text: 'Hello' }] },
    { role: 'model', parts: [{ text: 'Hi! How can I help?' }] }
];

// Endpoint for chat
app.post('/chat', async (req, res) => {
    const { message } = req.body;
    if (!message) {
        return res.status(400).json({ error: 'Message is required' });
    }

    try {
        const chat = model.startChat({ history: chatHistory });
        const result = await chat.sendMessage(message + aboutMePrompt); // Append the "about me" prompt to each user message
        const response = result.response.text();

        // Update history
        chatHistory.push({ role: 'user', parts: [{ text: message }] });
        chatHistory.push({ role: 'model', parts: [{ text: response }] });

        res.json({ reply: response });
        // console.log(`User: ${message}`);
        // console.log(`Bot: ${response}`);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to get response from Gemini' });
    }
});

// Optional: Endpoint to reset chat history (useful for new sessions)
app.post('/reset', (req, res) => {
    chatHistory = [
        { role: 'user', parts: [{ text: aboutMePrompt }] },
        { role: 'model', parts: [{ text: 'Understood! I\'m ready to assist.' }] },
        { role: 'user', parts: [{ text: 'Hello' }] },
        { role: 'model', parts: [{ text: 'Hi! How can I help?' }] }
    ];
    res.json({ message: 'Chat history reset' });
});

// Your existing endpoint
app.get('/api', (req, res) => {
    res.json({ message: 'API is working!' });
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
