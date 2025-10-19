// we handle the client stuff here
const socket = io();
let username = null;
let typingTimeout;
let typingUsers = new Set();
let hasJoined = false;
let currentUID = null;
let currentStatus = 'online';
let pendingTransfers = new Map();
let activeTransfers = new Map();
let allMsgs = [];
let currCat = 'smileys';
let allEmos = [];

let fontSettings = {
    family: 'ms-sans-serif',
    size:'11',
    colour: '#000000',
    bold:false,
    italic:false,
    underline:false,
    strikethrough:false,
    shadow:false,
    glow:false,
    outline:false
};

const fontFams = [ // get it cuz fam is like the family HAHAHAHAHAHAHAHAHAHHAHAHAHAHAHAHAHAHAHAHHAHA, also i used ai for this array
    { name: 'MS Sans Serif', value: 'ms-sans-serif' },
    { name: 'Arial', value: 'Arial, sans-serif' },
    { name: 'Serif', value: 'serif' },
    { name: 'Courier New', value: 'Courier New, monospace' },
    { name: 'Verdana', value: 'Verdana, sans-serif' },
    { name: 'Impact', value: 'Impact, fantasy' }
];

const fontSizes = ['8', '10', '11', '12', '14', '16', '18', '20', '24', '28'];

const textColours = [ //used ai for this array too
    '#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF',
    '#800000', '#808080', '#800080', '#008000', '#808000', '#000080', '#008080', '#C0C0C0',
    '#FF6347', '#FF8C00', '#FFD700', '#ADFF2F', '#7FFF00', '#00FA9A', '#00CED1', '#1E90FF',
    '#9370DB', '#FF1493', '#FF69B4', '#FFA07A', '#20B2AA', '#87CEEB', '#778899', '#B0C4DE'
];

const emoData = { // i used AI for this array because i dont think it would be humanly capable for me to manually get all the emojis
    smileys: '😀 😃 😄 😁 😆 😅 🤣 😂 🙂 🙃 😉 😊 😇 🥰 😍 🤩 😘 😗 😚 😙 🥲 😋 😛 😜 🤪 😝 🤑 🤗 🤭 🤫 🤔 🤐 🤨 😐 😑 😶 😏 😒 🙄 😬 🤥 😌 😔 😪 🤤 😴 😷 🤒 🤕 🤢 🤮 🤧 🥵 🥶 🥴 😵 🤯 🤠 🥳 🥸 😎 🤓 🧐'.split(' '),
    gestures: '👋 🤚 🖐 ✋ 🖖 👌 🤌 🤏 ✌️ 🤞 🤟 🤘 🤙 👈 👉 👆 🖕 👇 ☝️ 👍 👎 ✊ 👊 🤛 🤜 👏 🙌 👐 🤲 🤝 🙏 💪 🦾 🦿 🦵 🦶 👂 🦻 👃 🧠 🦷 🦴 👀 👁 👅 👄'.split(' '),
    animals: '🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐽 🐸 🐵 🙈 🙉 🙊 🐔 🐧 🐦 🐤 🐣 🐥 🦆 🦅 🦉 🦇 🐺 🐗 🐴 🦄 🐝 🐛 🦋 🐌 🐞 🐜 🦟 🦗 🕷 🕸 🦂 🐢 🐍 🦎 🦖 🦕 🐙 🦑 🦐 🦞 🦀 🐡 🐠 🐟 🐬 🐳 🐋 🦈 🐊 🐅 🐆 🦓 🦍 🦧 🐘 🦛 🦏 🐪 🐫 🦒 🦘 🐃 🐂 🐄 🐎 🐖 🐏 🐑 🦙 🐐 🦌 🐕 🐩 🦮 🐕‍🦺 🐈 🐓 🦃 🦚 🦜 🦢 🦩 🕊 🐇 🦝 🦨 🦡 🦦 🦥 🐁 🐀 🐿 🦔'.split(' '),
    food: '🍎 🍊 🍋 🍌 🍉 🍇 🍓 🍈 🍒 🍑 🥭 🍍 🥥 🥝 🍅 🍆 🥑 🥦 🥬 🥒 🌶 🌽 🥕 🥔 🍠 🥐 🥯 🍞 🥖 🥨 🧀 🥚 🍳 🧈 🥞 🧇 🥓 🥩 🍗 🍖 🦴 🌭 🍔 🍟 🍕 🥪 🥙 🧆 🌮 🌯 🥗 🥘 🥫 🍝 🍜 🍲 🍛 🍣 🍱 🥟 🦪 🍤 🍙 🍚 🍘 🍥 🥠 🥮 🍢 🍡 🍧 🍨 🍦 🥧 🧁 🍰 🎂 🍮 🍭 🍬 🍫 🍿 🍩 🍪 🌰 🥜 🍯 🥛 🍼 ☕ 🍵 🧃 🥤 🍶 🍺 🍻 🥂 🍷 🥃 🍸 🍹 🧉 🍾 🧊 🥄 🍴 🍽 🥣 🥡 🥢 🧂'.split(' '),
    activities: '⚽ 🏀 🏈 ⚾ 🥎 🎾 🏐 🏉 🥏 🎱 🪀 🏓 🏸 🏒 🏑 🥍 🏏 🥅 ⛳ 🪁 🏹 🎣 🤿 🥊 🥋 🎽 🛹 🛷 ⛸ 🥌 🎿 ⛷ 🏂 🪂 🏋️ 🤼 🤸 🤺 🤾 🏌️ 🏇 🧘 🏄 🏊 🤽 🚣 🧗 🚵 🚴 🏆 🥇 🥈 🥉 🏅 🎖 🎗 🎫 🎟 🎪 🤹 🎭 🩰 🎨 🎬 🎤 🎧 🎼 🎹 🥁 🎷 🎺 🎸 🪕 🎻 🎲 ♟ 🎯 🎳 🎮 🎰 🧩'.split(' '),
    objects: '⌚ 📱 📲 💻 ⌨️ 🖥 🖨 🖱 🖲 🕹 🗜 💾 💿 📀 📼 📷 📸 📹 🎥 📽 🎞 📞 ☎️ 📟 📠 📺 📻 🎙 🎚 🎛 🧭 ⏱ ⏲ ⏰ 🕰 ⌛ ⏳ 📡 🔋 🔌 💡 🔦 🕯 🪔 🧯 🛢 💸 💵 💴 💶 💷 💰 💳 💎 ⚖️ 🪜 🧰 🔧 🔨 ⚒ 🛠 ⛏ 🪓 🪚 🔩 ⚙️ 🧱 ⛓ 🧲 🔫 💣 🧨 🪃 🔪 🗡 ⚔️ 🛡 🚬 ⚰️ ⚱️ 🏺 🔮 📿 🧿 💈 ⚗️ 🔭 🔬 🕳 🩹 🩺 💊 💉 🩸 🧬 🦠 🧫 🧪 🌡 🧹 🧺 🧻 🚽 🚰 🚿 🛁 🛀 🧼 🪒 🧽 🧴 🛎 🔑 🗝 🚪 🪑 🛋 🛏 🖼 🛍 🛒 🎁 🎈 🎏 🎀 🎊 🎉 🎎 🏮 🎐 🧧 ✉️ 📩 📨 📧 💌 📥 📤 📦 🏷 📪 📫 📬 📭 📮 📯 📜 📃 📄 📑 🧾 📊 📈 📉 🗒 🗓 📆 📅 🗑 📇 🗃 🗳 🗄 📋 📁 📂 🗂 🗞 📰 📓 📔 📒 📕 📗 📘 📙 📚 📖 🔖 🧷 🔗 📎 🖇 📐 📏 🧮 📌 📍 ✂️ 🖊 🖋 ✒️ 🖌 🖍 📝 ✏️ 🔍 🔎 🔏 🔐 🔒 🔓'.split(' '),
    symbols: '❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 ❣️ 💕 💞 💓 💗 💖 💘 💝 ✨ 💫 ⭐ 🌟 ✅ ☑️ ✔️ ❌ ❎ ⛔ 🚫 💯 💢 💥 💤 💦 💨 🕳 💬 👁‍🗨 🗨 🗯 💭 💤 ♨️ 💮 🏁 🚩 🎌 🏴 🏳️ 🏳️‍🌈 🏴‍☠️ 🔰 ⚠️ 🚸 ⛔ 🚫 🚳 🚭 🚯 🚱 🚷 🔞 ☢️ ☣️ ⬆️ ↗️ ➡️ ↘️ ⬇️ ↙️ ⬅️ ↖️ ↕️ ↔️ ↩️ ↪️ ⤴️ ⤵️ 🔃 🔄 🔙 🔚 🔛 🔜 🔝 🛐 ⚛️ 🕉 ✡️ ☸️ ☯️ ✝️ ☦️ ☪️ ☮️ 🕎 🔯 ♈ ♉ ♊ ♋ ♌ ♍ ♎ ♏ ♐ ♑ ♒ ♓ ⛎ 🔀 🔁 🔂 ▶️ ⏩ ⏭ ⏯ ◀️ ⏪ ⏮ 🔼 ⏫ 🔽 ⏬ ⏸ ⏹ ⏺ ⏏ 🎦 🔅 🔆 📶 📳 📴 ♀️ ♂️ ⚧ ✖️ ➕ ➖ ➗ ♾ ‼️ ⁉️ ❓ ❔ ❕ ❗ 〰️ ⚕️ ♻️ ⚜️ 🔱 📛 🔰 ⭕ ✅ ☑️ ✔️ ✖️ ❌ ❎ ➰ ➿ 〽️ ✳️ ✴️ ❇️ ©️ ®️ ™️ #️⃣ *️⃣ 0️⃣ 1️⃣ 2️⃣ 3️⃣ 4️⃣ 5️⃣ 6️⃣ 7️⃣ 8️⃣ 9️⃣ 🔟'.split(' ')
};

Object.values(emoData).forEach(cat => allEmos.push(...cat));

const userColours = [
    '#E74C3C', '#3498DB', '#2ECC71', '#F39C12', '#9B59B6', 
    '#1ABC9C', '#E67E22', '#34495E', '#16A085', '#27AE60', 
    '#2980B9', '#8E44AD', '#C0392B', '#D35400'
]; // i used AI for these colours

const userColourMap = new Map();
let colourIndex = 0;

function getUserColour(username) {
    if (userColourMap.has(username)) {
        return userColourMap.get(username);
    }
    const colour = userColours[colourIndex % userColours.length];
    userColourMap.set(username,colour);
    colourIndex++;
    return colour;
}

function getStatusIcon(status) {
    const icons = { // 100% not inspired from discord frfrfrfr
        online: '🟢',
        away: '🟡',
        busy: '🔴',
        invisible: '⚫'
    };
    return icons[status] || '🟢';
}

function changeStatus(newStatus) {
    currentStatus = newStatus;
    socket.emit('user:changeStatus', {status:newStatus});
}

function handleFileSelect(e) {
    const file = e.target.files[0];
    if (!file) return;
    const selectedUser = document.querySelector('.user-item.selected');
    if (!selectedUser) {
        alert('select a user first :skul:');
        return;
    }
    const toSocketId = selectedUser.dataset.socketId;
    sendFO(toSocketId,file);
    e.target.value = '';
}

function sendFO(toSocketId,file) {
    socket.emit('file:offer', {
        toSocketId,
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type
    });
    activeTransfers.set('pending_'+toSocketId,file); //temp store to toSocketId, we'll then move this when we get transferId
}

function sendFIC(transferId,file) {
    const chunkSize=64*1024;
    let offset = 0;
    const reader= new FileReader();
    reader.onload = (e) => {
        socket.emit('file:chunk', {
            transferId,
            chunk:e.target.result,
            progress:Math.round((offset/file.size) *100)
        });
        offset += e.target.result.byteLength;
        if (offset < file.size) {
            readNC();
        } else {
            socket.emit('file:complete', {transferId});
            displayMsg({
                type:'system',
                text:`File sent: ${file.name}`,
                timestamp: new Date().toISOString()
            });
        }
    };

    function readNC() {
        const slice = file.slice(offset, offset+chunkSize);
        reader.readAsArrayBuffer(slice);
    }

    readNC();
}


function unPrompt() {
    while (!username || username.trim() === '') {
        username = prompt('enter the username you want to use:');
        if (!username || username.trim() === '') {
            alert('username cannot be empty :skul:');
            username = null;
        }
    }
    username = username.trim();
    socket.emit('user:join', username);
}

function setupEVLs() {
    const msgInput = document.getElementById('msgInput');
    const sendBtn = document.querySelector('.send-btn');
    msgInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMsg();
        } else {
            handleTyping();
        }
    });
    if (sendBtn) {
        sendBtn.addEventListener('click', () => {
            console.log('send clicked');
            sendMsg();
        });
    }
    document.getElementById('status-selector').addEventListener('change', (e) => {
        changeStatus(e.target.value);
    });
    document.getElementById('file-input').addEventListener('change', handleFileSelect);
    msgInput.addEventListener('input', handleTyping);
    sendBtn.addEventListener('click', sendMsg);
    setupEmo();
    setupFont();
}

function handleTyping() {
    socket.emit('user:typing');
    clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => {
        socket.emit('user:stopTyping');
    },1000);
}

function sendMsg() {
    console.log('sending')
    const msgInput = document.getElementById('msgInput');
    const text = msgInput.value.trim();
    if (text === '') return;

    const formattedMessage = {
        text,
        formatting: {...fontSettings}
    };

    socket.emit('message:send', formattedMessage);
    msgInput.value = '';
    socket.emit('user:stopTyping');
    msgInput.focus();
}

function displayMsg(message) {
    console.log('formatting:', message.formatting);
    allMsgs.push(message);
    const chatDisplay = document.getElementById('ch-dsp');
    const msgDiv = document.createElement('div');
    msgDiv.className = 'msg';
    if (message.type === 'system') {
        msgDiv.innerHTML = `<span style="color:#666;font-style:italic">${escapeHtml(message.text)}</span>`;
    } else {
        const time = new Date(message.timestamp).toLocaleDateString('en-GB', {
            hour:'2-digit',
            minute:'2-digit'
        });
        const userColour = getUserColour(message.username);
        let textStyle ='';
        if (message.formatting) {
            const f= message.formatting;
            textStyle = `font-family: ${f.family}; font-size: ${f.size}px; color: ${f.colour};`;
            if (f.bold) textStyle += ' font-weight:bold;';
            if (f.italic) textStyle += ' font-style: italic;';
            if (f.underline && f.strikethrough) textStyle += ' text-decoration: underline line-through;';
            else if (f.underline) textStyle += ' text-decoration: underline;';
            else if (f.strikethrough) textStyle += ' text-decoration: line-through;';
            
            if (f.shadow) textStyle += ' text-shadow: 2px 2px 4px rgba(0,0,0,0.5);';
            if (f.glow) textStyle += ` text-shadow: 0 0 10px ${f.colour}, 0 0 20px ${f.colour};`;
            if (f.outline) textStyle += ` text-shadow: -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000;`;
        }
        msgDiv.innerHTML = `<span class="message-sender" style="color:${userColour}">${escapeHtml(message.username)}:</span> <span style="${textStyle}">${escapeHtml(message.text)}</span> <span style="color:#999;font-size:10px;">(${time})</span>`;
    }
    chatDisplay.appendChild(msgDiv);
    chatDisplay.scrollTop = chatDisplay.scrollHeight;
}

function updUserCount(count) {
    const userCountEl = document.querySelector('.sidebar-title:nth-child(2)');
    if (userCountEl) {
        userCountEl.textContent = `Active users: ${count}`;
    }
}

function showMsgHistory() {
    const thing = document.getElementById('history-thing');
    const histList= document.getElementById('hist-list'); // rhymes with grug
    histList.innerHTML = '';
    allMsgs.forEach(msg => {
        const msgDiv=document.createElement('div');
        msgDiv.className='hist-msg-item';
        if (msg.type === 'system') {
            msgDiv.innerHTML = `<span style="color:#666;font-style:italic">${escapeHtml(msg.text)}</span>`;
        } else {
            const time = new Date(msg.timestamp).toLocaleTimeString('en-GB', {
                hour: '2-digit',
                minute: '2-digit'
            });
            msgDiv.innerHTML = `<span style="font-weight:bold;color:#0066CC">${escapeHtml(msg.username)}:</span> ${escapeHtml(msg.text)} <span style="color:#999;font-size:10px;">(${time})</span>`;
        }
        histList.appendChild(msgDiv);
    });
    thing.style.display = 'block';
}

function closeThing() {
    document.getElementById('history-thing').style.display = 'none';
}

function setupEmo() {
    const pick = document.getElementById('emo-pick');
    const btn = document.querySelectorAll('.toolbar-btn')[1];
    const grid = document.getElementById('emo-grid');
    const srch = document.getElementById('emo-srch-inp');
    const cats = document.querySelectorAll('.cat-btn');
    function render(emos) {
        grid.innerHTML = '';
        emos.forEach(e => {
            const s=document.createElement('span');
            s.className = 'emo-itm';
            s.textContent = e;
            s.addEventListener('click', () => {
                const inp = document.getElementById('msgInput');
                inp.value += e;
                inp.focus();
            });
            grid.appendChild(s);
        });
    }
    render(emoData[currCat]);
    cats.forEach(c=> {
        c.addEventListener('click', () => {
            cats.forEach(b => b.classList.remove('active'));
            c.classList.add('active');
            currCat = c.dataset.cat;
            render(emoData[currCat]);
            srch.value = '';
        });
    });
    srch.addEventListener('input', (e) => {
        const t=e.target.value.trim();
        if (t === '') {
            render(emoData[currCat]);
        } else {
            const results = [];
            Object.values(emoData).forEach(cat => {
                results.push(...cat);
            });
            render(results.slice(0,100));
        }
    });
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        pick.style.display = pick.style.display === 'none' ? 'block' : 'none';
        if (pick.style.display === 'block') {
            render(emoData[currCat]);
        }
    });
}

function closeEmo() {
    document.getElementById('emo-pick').style.display = 'none';
    document.getElementById('emo-srch-inp').value = '';
}

function closeFont() {
    document.getElementById('font-pick').style.display = 'none';
}

function setupFont() {
    const picker = document.getElementById('font-pick');
    const btn = document.getElementById('font-btn');
    const famGrid = document.getElementById('font-fam-grid');
    const sizeGrid = document.getElementById('font-size-grid');
    const colourPalette = document.getElementById('colour-palette');
    const preview = document.getElementById('font-prev');
    // render font fams
    fontFams.forEach(font => {
        const btn = document.createElement('div');
        btn.className = 'font-fam-btn';
        btn.textContent= font.name;
        btn.style.fontFamily = font.value;
        if (font.value === fontSettings.family) btn.classList.add('active');
        btn.addEventListener('click', () => {
            document.querySelectorAll('.font-fam-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            fontSettings.family = font.value;
            console.log('font family changed to:', font.value);
            console.log('current fontSettings:', fontSettings);
            updatePrev();
        });
        famGrid.appendChild(btn);
    });
    fontSizes.forEach(size => {
        const btn = document.createElement('div');
        btn.className = 'font-size-btn';
        btn.textContent = size;
        if (size === fontSettings.size) btn.classList.add('active');
        btn.addEventListener('click', () => {
            document.querySelectorAll('.font-size-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            fontSettings.size = size;
            updatePrev();
        }); 
        sizeGrid.appendChild(btn);
    });
    textColours.forEach(color => {
        const btn = document.createElement('div');
        btn.className = 'colour-btn';
        btn.style.backgroundColor = color;
        if (color === fontSettings.color) btn.classList.add('active');
        btn.addEventListener('click', () => {
            document.querySelectorAll('.colour-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            fontSettings.colour = color;
            updatePrev();
        });
        colourPalette.appendChild(btn);
    });
    document.querySelectorAll('.style-toggle').forEach(toggle => {
        toggle.addEventListener('click', () => {
            const style = toggle.dataset.style;
            fontSettings[style] = !fontSettings[style];
            toggle.classList.toggle('active');
            updatePrev();
        });
    });
    document.querySelectorAll('.effect-toggle').forEach(toggle => {
        toggle.addEventListener('click', () => {
            const effect = toggle.dataset.effect;
            fontSettings[effect] = !fontSettings[effect];
            toggle.classList.toggle('active');
            updatePrev();
        });
    });
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        picker.style.display=picker.style.display === 'none' ? 'block' : 'none';
    });
    updatePrev();
}

function updatePrev() {
    const preview = document.getElementById('font-prev');
    const f = fontSettings;
    let style = `font-family: ${f.family}; font-size: ${f.size}px; color: ${f.colour};`;
    if (f.bold) style += ' font-weight:bold;';
    if (f.italic) style += ' font-style:italic;';
    if (f.underline && f.strikethrough) style += ' text-decoration: underline line-through;';
    else if (f.underline) style += ' text-decoration: underline;';
    else if (f.strikethrough) style += ' text-decoration: line-through;';

    if (f.shadow) style += ' text-shadow: 2px 2px 4px rgba(0,0,0,0.5);';
    if (f.glow) style += ` text-shadow: 0 0 10px ${f.colour}, 0 0 20px ${f.colour};`;
    if (f.outline) style += ` text-shadow: -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000;`;

    preview.style.cssText = style;
    preview.textContent = 'Sample text';

    applyFormatting();
}

function resetFormatting() {
    fontSettings = {
        family: 'ms-sans-serif',
        size: '11',
        colour: '#000000',
        bold: false,
        italic: false,
        underline: false,
        strikethrough: false,
        shadow: false,
        glow: false,
        outline: false
    };
    document.querySelectorAll('.font-fam-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.font-size-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.colour-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.style-toggle').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.effect-toggle').forEach(b => b.classList.remove('active'));

    document.querySelectorAll('.font-fam-btn')[0].classList.add('active');
    document.querySelectorAll('.font-size-btn')[2].classList.add('active');
    document.querySelectorAll('.colour-btn')[0].classList.add('active');
    
    updatePrev();
    applyFormatting();
}

function applyFormatting() {
    const textarea = document.getElementById('msgInput');
    const f = fontSettings;
    let style = `font-family: ${f.family}; font-size: ${f.size}px; color: ${f.colour};`;
    if (f.bold) style += ' font-weight:bold;';
    if (f.italic) style += ' font-style:italic;';
    if (f.underline && f.strikethrough) style += ' text-decoration: underline line-through;';
    else if (f.underline) style += ' text-decoration: underline;';
    else if (f.strikethrough) style += ' text-decoration: line-through;';
    textarea.style.cssText = style;
}

function updateUserList(users) {
    const userListContainer = document.getElementById('user-list');
    if (!userListContainer) return;
    userListContainer.innerHTML = '';
    users.forEach(user => {
        const userItem = document.createElement('div');
        userItem.className = 'user-item';
        userItem.dataset.socketId = user.socketId;
        const userColour = getUserColour(user.username);
        const isYou = user.username === username; // "ts u?" ahh
        const statusIcon = getStatusIcon(user.status);

        userItem.innerHTML = `
        <span class="user-status">${statusIcon}</span>
        <span class="user-name" style="color:${userColour}">${escapeHtml(user.username)}</span>
        ${isYou ? '<span style="color:#999;font-size:9px;margin-left:4px;">(you)</span>' : ''}`;
        
        if (!isYou) {
            userItem.style.cursor = 'pointer';
            userItem.addEventListener('click', () => {
                document.querySelectorAll('.user-item').forEach(el => el.classList.remove('selected'));
                userItem.classList.add('selected');
                document.getElementById('file-input').click();
            });
        }

        userListContainer.appendChild(userItem);
    });
}

function updTypingIndicator() {
    const typingDiv = document.getElementById('typing-indicator');
    if (!typingDiv) return;
    if (typingUsers.size === 0) {
        typingDiv.style.display = 'none';
        return;
    }
    typingDiv.style.display = 'block';
    const typingArray = Array.from(typingUsers);
    if (typingArray.length === 1) {
        typingDiv.innerHTML = `<span style="color:#666;font-style:italic;">${escapeHtml(typingArray[0])} is typing...</span>`;
    } else if (typingArray.length === 2) {
        typingDiv.innerHTML = `<span style="color:#666;font-style:italic;">${escapeHtml(typingArray[0])} and ${escapeHtml(typingArray[1])} are typing...</span>`;
    } else {
        typingDiv.innerHTML = `<span style="color:#666;font-style:italic;">Several people are typing...</span>`;
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

//socket stuff

socket.on('user:joined', (data) => {
    console.log('successfully joined as:', data.username);
});

socket.on('username:taken', (data)=> {
    alert(`this username (${data.username}) is already taken :( please choose another username.`);
    username = null;
    while(!username || username.trim() === '') {
        username = prompt('enter the username you want to use:');
        if (!username || username.trim() === '') {
            alert('username cannot be empty :skul:');
            username = null;
        }
    }
    username = username.trim();
    socket.emit('user:join',username);
});

socket.on('message:receive', (message) => {
    displayMsg(message);
});

socket.on('message:broadcast', (message) => {
    displayMsg(message);
});

socket.on('file:incoming', (data)=> {
    if (confirm(`${data.from} wants to send you ${data.fileName} (${(data.fileSize/1024).toFixed(2)}KB). Accept?`)) {
        socket.emit('file:accept', {transferId:data.transferId});
        pendingTransfers.set(data.transferId, {chunks:[],fileName:data.fileName,fileSize:data.fileSize});
    } else {
        socket.emit('file:reject', {transferId:data.transferId});
    }
});

socket.on('file:offer', (data) => {
    const tempKey = 'pending_' + data.toSocketId;
    const file= activeTransfers.get(tempKey);
    if (file) {
        activeTransfers.delete(tempKey);
        activeTransfers.set(data.transferId,file);
    }
});

socket.on('file:accepted', (data) => {
    console.log('file accepted, transferId:', data.transferId);
    console.log('active transfers:', activeTransfers);
    let file = null;
    for (let[key,value] of activeTransfers.entries()) {
        file = value;
    }
    if (file) {
        console.log('sending file:', file.name);
        activeTransfers.clear();
        sendFIC(data.transferId,file);
    } else {
        console.log('oh noes!!!!1!!1 no file found in activeTransfers')
    }
})
socket.on('file:rejected', (data) => {
    alert(`file transfer rejected :skul: (${data.fileName})`);
    activeTransfers.delete(data.transferId);
});

socket.on('file:chunk', (data) => {
    const transfer = pendingTransfers.get(data.transferId);
    if (!transfer) return;
    transfer.chunks.push(data.chunk);
});

socket.on('file:complete', (data) => {
    const transfer = pendingTransfers.get(data.transferId);
    if (!transfer) return;
    const blob = new Blob(transfer.chunks);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = transfer.fileName;
    a.click();
    URL.revokeObjectURL(url);
    displayMsg({
        type:'system',
        text:`File received: ${transfer.fileName}`,
        timestamp: new Date().toISOString()
    });
    pendingTransfers.delete(data.transferId);
});

socket.on('users:update', (data) => {
    updUserCount(data.count);
    updateUserList(data.users);
    console.log('active users:', data.users);
});

socket.on('user:typing',(data) => {
    typingUsers.add(data.username);
    updTypingIndicator();
});

socket.on('user:stopTyping', (data) => {
    typingUsers.delete(data.username);
    updTypingIndicator();
});

socket.on('connect', () => {
    console.log('connected!');
    unPrompt();
    setupEVLs();
    hasJoined = true;
});

socket.on('disconnect', () => {
    console.log('disconnected');
    updUserCount(0);
    typingUsers.clear();
    updTypingIndicator();
});

socket.on('connect_error', (error) => {
    console.error('connection error:', error);
    alert("couldn't connect to the server. is it running?");
}); 