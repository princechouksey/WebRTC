const socket = io();

// DOM elements
const roomInput = document.getElementById('roomInput');
const joinBtn = document.getElementById('joinBtn');
const startCallBtn = document.getElementById('startCallBtn');
const endCallBtn = document.getElementById('endCallBtn');
const acceptBtn = document.getElementById('acceptBtn');
const rejectBtn = document.getElementById('rejectBtn');
const localVideo = document.getElementById('localVideo');
const remoteVideo = document.getElementById('remoteVideo');
const notifications = document.getElementById('notifications');
const incomingCallDiv = document.getElementById('incomingCall');

let localStream = null;
let remoteStream = null;
let pc = null;
let roomId = null;
let offerSDP = null;
let isCalling = false;

// ICE server configuration
const pcConfig = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };

// --- 1. Get local media ---
async function initLocalStream() {
  try {
    localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    localVideo.srcObject = localStream;
  } catch (err) {
    console.error("Error accessing camera/mic:", err);
    alert("Cannot access camera/mic.");
  }
}

// --- 2. Join room ---
joinBtn.onclick = async () => {
  roomId = roomInput.value.trim();
  if (!roomId) return alert("Enter room ID");

  await initLocalStream();
  socket.emit('join_room', roomId);
  startCallBtn.disabled = false;
};

// --- 3. Create peer connection ---
function createPeerConnection() {
  pc = new RTCPeerConnection(pcConfig);

  pc.onicecandidate = (event) => {
    if (event.candidate) {
      socket.emit('webrtc-ice-candidate', { roomId, candidate: event.candidate });
    }
  };

  pc.ontrack = (event) => {
    remoteStream = event.streams[0];
    remoteVideo.srcObject = remoteStream;
  };

  if (localStream) {
    localStream.getTracks().forEach(track => pc.addTrack(track, localStream));
  }
}

// --- 4. Start call (Caller) ---
startCallBtn.onclick = async () => {
  createPeerConnection();
  isCalling = true;
  startCallBtn.disabled = true;
  endCallBtn.disabled = false;
  notifications.innerText = "Calling...";

  try {
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    offerSDP = offer;
    socket.emit('webrtc-offer', { roomId, offer });
  } catch (err) {
    console.error("Error creating offer:", err);
  }
};

// --- 5. Handle incoming offer (Callee) ---
socket.on('webrtc-offer', async ({ offer }) => {
  if (isCalling || pc) return; // Ignore if already in a call

  offerSDP = offer;
  incomingCallDiv.classList.remove('hidden');
  notifications.innerText = "Incoming call...";
});

// Accept incoming call
acceptBtn.onclick = async () => {
  createPeerConnection();
  incomingCallDiv.classList.add('hidden');
  endCallBtn.disabled = false;

  try {
    await pc.setRemoteDescription(new RTCSessionDescription(offerSDP));
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    socket.emit('webrtc-answer', { roomId, answer });
    notifications.innerText = "Call accepted!";
  } catch (err) {
    console.error("Error accepting call:", err);
  }
};

// Reject incoming call
rejectBtn.onclick = () => {
  socket.emit('call-rejected', { roomId });
  incomingCallDiv.classList.add('hidden');
  notifications.innerText = "Call rejected.";
  offerSDP = null;
};

// --- 6. Handle incoming answer (Caller) ---
socket.on('webrtc-answer', async ({ answer }) => {
  try {
    await pc.setRemoteDescription(new RTCSessionDescription(answer));
    notifications.innerText = "Connected!";
  } catch (err) {
    console.error("Error setting remote description:", err);
  }
});

// --- 7. Handle ICE candidates ---
socket.on('webrtc-ice-candidate', async ({ candidate }) => {
  if (pc) {
    try {
      await pc.addIceCandidate(new RTCIceCandidate(candidate));
    } catch (err) {
      console.error("Error adding ICE candidate:", err);
    }
  }
});

// --- 8. Handle call rejection ---
socket.on('call-rejected', () => {
  notifications.innerText = "Call was rejected by the other user.";
  endCallBtn.disabled = true;
  startCallBtn.disabled = false;
  if (pc) {
    pc.close();
    pc = null;
  }
});

// --- 9. End call ---
endCallBtn.onclick = () => endCall();
socket.on('hang-up', () => endCall());

function endCall() {
  notifications.innerText = "Call ended.";
  endCallBtn.disabled = true;
  startCallBtn.disabled = false;
  incomingCallDiv.classList.add('hidden');
  offerSDP = null;
  isCalling = false;

  if (pc) {
    pc.ontrack = null;
    pc.onicecandidate = null;
    pc.close();
    pc = null;
  }
  if (remoteVideo) remoteVideo.srcObject = null;
}
