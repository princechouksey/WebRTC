

```markdown
# WebRTC 1-to-1 Video Chat (Vanilla JS)

A simple 1-to-1 video chat application built with **WebRTC**, **Socket.io**, and **Node.js**, without using React.  

It supports:

- Joining a room  
- Making a video call  
- Receiving an incoming call with **Accept/Reject** buttons  
- ICE candidate exchange for peer-to-peer connection  
- Hangup and cleanup  

This is perfect for learning how WebRTC works step by step.  

---

## Folder Structure

```

webrtc-vanilla/
├── index.html          # Main HTML page
├── client.js           # Client-side JavaScript for WebRTC and Socket.io
├── style.css           # Basic styling
└── server.js           # Node.js + Express + Socket.io signaling server

````

---

## Installation & Setup

1. Clone the repository or copy the files:

```bash
git clone <your-repo-url>
cd webrtc-vanilla
````

2. Install dependencies:

```bash
npm install express socket.io
```

3. Start the server:

```bash
node server.js
```

4. Open your browser and go to:

```
http://localhost:3000
```

---

## How to Use

1. Open **two browser windows or tabs**.
2. Enter the **same room ID** in both windows and click **Join Room**.
3. In one window, click **Start Call** to initiate a call.
4. In the other window, a modal will appear with **Accept** or **Reject** options.
5. Once accepted, both participants can see each other’s video.
6. Click **End Call** to hang up.

---

## WebRTC Flow

1. **Join Room** – Users join a common room via Socket.io.
2. **Offer** – Caller creates an SDP offer and sends it to the callee via the signaling server.
3. **Incoming Call** – Callee receives the offer and sees the Accept/Reject modal.
4. **Answer** – If accepted, callee creates an SDP answer and sends it back to the caller.
5. **ICE Candidates** – Both peers exchange ICE candidates to establish a direct peer-to-peer connection.
6. **Media Streaming** – Local and remote video/audio streams are added to the peer connection and displayed.
7. **Hang Up** – Closing the call cleans up peer connections and streams.

---

## Dependencies

* **Server:** Node.js, Express, Socket.io
* **Client:** Vanilla JS, WebRTC API

---

## Notes for Beginners

* **STUN server**: `stun:stun.l.google.com:19302` is used for NAT traversal.
* **TURN server**: Not included here, but needed for real-world usage behind strict NAT/firewalls.
* **Browser support**: Modern browsers like Chrome, Firefox, and Edge.

---

## License

MIT License – free to use, modify, and learn from.

```

---


```
