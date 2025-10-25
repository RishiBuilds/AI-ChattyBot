require('dotenv').config();
const { createServer } = require("http");
const { Server } = require("socket.io");
const app = require('./src/app');
const { getAIResponse } = require("./src/services/ai.service");

const httpServer = createServer(app);
const io = new Server(httpServer, { 
    cors: {
        origin: "http://localhost:5173", 
        methods: ["GET", "POST"]
    }
});

io.on("connection", (socket) => {
    console.log(`✅ User connected: ${socket.id}`);

    socket.on("disconnect", () => {
        console.log(`❌ User disconnected: ${socket.id}`);
    });

    socket.on("ai-message", async (data) => {
        try {
            console.log(`📨 Message from ${socket.id}: ${data.prompt.substring(0, 50)}...`);

            // Get AI response
            const response = await getAIResponse(data.prompt);

            // Send response to client
            socket.emit("ai-response", { response });
            
            console.log(`✅ Response sent to ${socket.id}`);
        } catch (error) {
            console.error("❌ Error processing message:", error);
            socket.emit("ai-response", { 
                response: "I apologize, but I encountered an error processing your request. Please try again." 
            });
        }
    });
});

const PORT = process.env.PORT || 3000;

httpServer.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
    console.log(`🌐 Socket.IO server ready for connections`);
});