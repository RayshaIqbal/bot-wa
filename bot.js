const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const fs = require('fs');
const path = require('path');

// Buat folder untuk menyimpan session
const SESSION_DIR = path.join(__dirname, '.wwebjs_auth');
if (!fs.existsSync(SESSION_DIR)) {
    fs.mkdirSync(SESSION_DIR, { recursive: true });
}

// Inisialisasi client WhatsApp dengan LocalAuth untuk persistent session
const client = new Client({
    authStrategy: new LocalAuth({
        dataPath: SESSION_DIR
    }),
    puppeteer: {
        headless: true,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-accelerated-2d-canvas',
            '--no-first-run',
            '--no-zygote',
            '--disable-gpu'
        ]
    }
});

// Database auto reply sederhana (bisa diganti dengan database)
const autoReplyDatabase = {
    'halo': '👋 *Halo juga!* Senang bertemu denganmu~\n\n✨ Ada yang bisa aku bantu hari ini?',
    'info': '🤖 *Bot Info*\n\n💫 Aku adalah bot multifungsi yang bisa:\n├ 🎨 Buat sticker\n├ 🔄 Convert sticker\n├ 💬 Auto reply\n└ 👥 Kelola grup\n\n⚡ Ketik *!help* untuk lihat semua perintah!',
    'terima kasih': '🌟 *Sama-sama!*\n\nSenang bisa membantu~ 😊\nJangan ragu untuk hubungi aku lagi ya! 💙',
    'hai': '👋 *Hai!* Apa kabar?\n\n✨ Semoga harimu menyenangkan!',
    'thanks': '🎉 *You\'re welcome!*\n\nAlways happy to help! 💚',
    'test': '✅ *Bot Online!*\n\n━━━━━━━━━━━━━━━\n⚡ Status: *Active*\n🔋 System: *Running*\n━━━━━━━━━━━━━━━',
    'iqbal' : 'ganteng',
    'thomas' : 'burung',
};

// Command list
const commandList = `
╔═══════════════════════════╗
║   🤖 *BOT COMMAND LIST*   ║
╚═══════════════════════════╝

┏━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ 🎨 *STICKER COMMANDS*    
┗━━━━━━━━━━━━━━━━━━━━━━━━━┛
├ !sticker - Buat sticker dari media
├ !s - Shortcut untuk !sticker
├ !toimg - Convert sticker → gambar
└ !tovideo - Convert sticker → video

┏━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ ℹ️ *INFO COMMANDS*        
┗━━━━━━━━━━━━━━━━━━━━━━━━━┛
├ !help - Tampilkan menu ini
├ !ping - Cek status bot
└ !info - Informasi lengkap bot

┏━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ 👑 *ADMIN COMMANDS*       
┗━━━━━━━━━━━━━━━━━━━━━━━━━┛
├ !everyone - Tag semua member
└ !tagall - Tag dengan pesan custom

┏━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ 🔮 *AUTO REPLY*           
┗━━━━━━━━━━━━━━━━━━━━━━━━━┛
Bot akan mereply keyword tertentu
━━━━━━━━━━━━━━━━━━━━━━━━━
💡 *Tip:* Reply media dengan !s untuk
    buat sticker dengan cepat!
━━━━━━━━━━━━━━━━━━━━━━━━━
`;

// Event ketika QR code ditampilkan
client.on('qr', (qr) => {
    console.log('\n📱 SCAN QR CODE INI DENGAN WHATSAPP:\n');
    qrcode.generate(qr, { small: true });
    console.log('\n⚠️  QR Code akan expire dalam 20 detik');
    console.log('💡 Setelah scan, session akan tersimpan dan tidak perlu scan lagi\n');
});

// Event ketika loading auth
client.on('loading_screen', (percent, message) => {
    console.log('⏳ Loading:', message, '-', percent + '%');
});

// Event ketika authenticated (berhasil login)
client.on('authenticated', () => {
    console.log('✅ Autentikasi berhasil! Session tersimpan.');
});

// Event ketika bot siap
client.on('ready', () => {
    console.log('✅ Bot WhatsApp siap digunakan!');
    console.log('Bot berhasil terhubung.');
});

// Event ketika menerima pesan
client.on('message', async (message) => {
    const chat = await message.getChat();
    const contact = await message.getContact();
    const isGroup = chat.isGroup;
    
    console.log(`Pesan dari ${contact.pushname || contact.number}: ${message.body}`);

    // Command handler
    const command = message.body.toLowerCase();

    // Command: !help
    if (command === '!help' || command === '!menu') {
        await message.reply(commandList);
        return;
    }

    // Command: !ping
    if (command === '!ping') {
        const pingMsg = `
╔═══════════════════════╗
║    🏓 *PONG!*         ║
╚═══════════════════════╝

✅ *Status:* Online & Active
⚡ *Response:* Fast
🔋 *System:* Running Smoothly

━━━━━━━━━━━━━━━━━━━━━
⏰ ${new Date().toLocaleString('id-ID', { 
    timeZone: 'Asia/Jakarta',
    dateStyle: 'full',
    timeStyle: 'short'
})}
━━━━━━━━━━━━━━━━━━━━━
        `;
        await message.reply(pingMsg);
        return;
    }

    // Command: !info
    if (command === '!info') {
        const info = `
╔════════════════════════════╗
║   🤖 *BOT INFORMATION*     ║
╚════════════════════════════╝

┏━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ 📌 *Bot Details*          
┗━━━━━━━━━━━━━━━━━━━━━━━━━┛
├ 🏷️ Name: *RenBot*
├ 📦 Version: *1.0.0*
├ 💚 Status: *Online* ✅
└ ⚡ Mode: *Active when Owner Active*

┏━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ ✨ *Features*             
┗━━━━━━━━━━━━━━━━━━━━━━━━━┛
├ 🎨 Sticker Maker 
└ 🔄 Sticker Converter
━━━━━━━━━━━━━━━━━━━━━━━━━
💡 Ketik *!help* untuk lihat
   semua perintah yang tersedia
━━━━━━━━━━━━━━━━━━━━━━━━━

🌟 *Developed with ❤️*
        `;
        await message.reply(info);
        return;
    }

    // Command: !sticker atau !s atau !tosticker
if (command === '!sticker' || command === '!s' || command === '!tosticker') {

    let targetMsg = null;

    // MODE 1: Reply media
    if (message.hasQuotedMsg) {
        const quotedMsg = await message.getQuotedMessage();
        if (quotedMsg.hasMedia) {
            targetMsg = quotedMsg;
        }
    }

    // MODE 2: Kirim media + caption !s
    if (!targetMsg && message.hasMedia) {
        targetMsg = message;
    }

    // Jika tidak ada media sama sekali
    if (!targetMsg) {
        await message.reply(
            '📌 *Cara Pakai Sticker:*\n\n' +
            '1️⃣ Reply gambar/video dengan *!s*\n' +
            '2️⃣ Atau kirim gambar/video dengan caption *!s*\n\n' +
            '📎 Format: JPG / PNG / MP4 (≤ 10 detik)'
        );
        return;
    }

    await message.reply('⏳ *Processing...*\n\n🎨 Sedang membuat sticker kamu...');

    try {
        const media = await targetMsg.downloadMedia();

        if (media.mimetype.includes('image') || media.mimetype.includes('video')) {
            await client.sendMessage(message.from, media, {
                sendMediaAsSticker: true,
                stickerAuthor: 'Bot',
                stickerName: 'Sticker Bot'
            });

            await message.reply(
                '✨ *Sticker Created!*\n\n' +
                '━━━━━━━━━━━━━━━\n' +
                '✅ Sticker berhasil dibuat!\n' +
                '🎉 Selamat menikmati~\n' +
                '━━━━━━━━━━━━━━━'
            );
        } else {
            await message.reply(
                '❌ *Format Tidak Didukung*\n\n' +
                '📎 Gunakan gambar atau video pendek (≤ 10 detik)'
            );
        }
    } catch (err) {
        console.error('Error membuat sticker:', err);
        await message.reply(
            '❌ *Gagal Membuat Sticker*\n\n' +
            '💡 Pastikan:\n' +
            '├ File tidak terlalu besar\n' +
            '├ Format didukung\n' +
            '└ Video ≤ 10 detik'
        );
    }

    return;
}

    // Command: !toimg - Convert sticker ke gambar
    if (command === '!toimg' || command === '!toimage') {
        if (message.hasQuotedMsg) {
            const quotedMsg = await message.getQuotedMessage();
            
            if (quotedMsg.hasMedia && quotedMsg.type === 'sticker') {
                await message.reply('🔄 *Converting...*\n\n📸 Sticker → Image');
                
                try {
                    const media = await quotedMsg.downloadMedia();
                    
                    // Ubah mimetype menjadi image
                    const imageMedia = new MessageMedia(
                        'image/png',
                        media.data,
                        'sticker_to_image.png'
                    );
                    
                    await client.sendMessage(message.from, imageMedia, {
                        caption: '✨ *Conversion Complete!*\n\n━━━━━━━━━━━━━━━\n✅ Sticker → Image\n🎉 Berhasil dikonversi!\n━━━━━━━━━━━━━━━'
                    });
                } catch (error) {
                    console.error('Error convert sticker:', error);
                    await message.reply('❌ *Conversion Failed*\n\n⚠️ Gagal mengkonversi sticker.\n💡 Coba lagi dalam beberapa saat.');
                }
            } else {
                await message.reply('❌ *Invalid Input*\n\n⚠️ Pesan yang di-reply harus berupa sticker!\n\n💡 *Cara pakai:*\n1️⃣ Reply sticker\n2️⃣ Ketik *!toimg*');
            }
        } else {
            await message.reply('📌 *How to Use:*\n\n1️⃣ Reply/balas sticker yang ingin dikonversi\n2️⃣ Ketik perintah *!toimg*\n3️⃣ Tunggu proses selesai! ✨');
        }
        return;
    }

    // Command: !tovideo - Convert sticker animasi ke video
    if (command === '!tovideo' || command === '!togif') {
        if (message.hasQuotedMsg) {
            const quotedMsg = await message.getQuotedMessage();
            
            if (quotedMsg.hasMedia && quotedMsg.type === 'sticker') {
                await message.reply('🔄 *Converting...*\n\n🎬 Sticker → Video');
                
                try {
                    const media = await quotedMsg.downloadMedia();
                    
                    // Cek apakah sticker animasi
                    if (media.mimetype.includes('video') || media.mimetype.includes('webp')) {
                        // Ubah mimetype menjadi video
                        const videoMedia = new MessageMedia(
                            'video/mp4',
                            media.data,
                            'sticker_to_video.mp4'
                        );
                        
                        await client.sendMessage(message.from, videoMedia, {
                            caption: '✨ *Conversion Complete!*\n\n━━━━━━━━━━━━━━━\n✅ Sticker → Video\n🎉 Berhasil dikonversi!\n━━━━━━━━━━━━━━━'
                        });
                    } else {
                        await message.reply('⚠️ *Static Sticker Detected*\n\n━━━━━━━━━━━━━━━\nSticker ini adalah sticker statis.\n\n💡 Gunakan *!toimg* untuk mengkonversi ke gambar.\n━━━━━━━━━━━━━━━');
                    }
                } catch (error) {
                    console.error('Error convert sticker to video:', error);
                    await message.reply('❌ *Conversion Failed*\n\n⚠️ Gagal mengkonversi sticker.\n\n💡 *Solusi:*\n├ Gunakan *!toimg* untuk sticker statis\n└ Pastikan sticker adalah sticker animasi');
                }
            } else {
                await message.reply('❌ *Invalid Input*\n\n⚠️ Pesan yang di-reply harus berupa sticker!\n\n💡 *Cara pakai:*\n1️⃣ Reply sticker animasi\n2️⃣ Ketik *!tovideo*');
            }
        } else {
            await message.reply('📌 *How to Use:*\n\n1️⃣ Reply/balas sticker animasi\n2️⃣ Ketik perintah *!tovideo*\n3️⃣ Tunggu proses selesai! ✨');
        }
        return;
    }

    // Command: !everyone atau !tagall (khusus grup)
    if ((command.startsWith('!everyone') || command.startsWith('!tagall')) && isGroup) {
        let customText = command.split(' ').slice(1).join(' ');
        let text = customText || '📢 *Attention Everyone!*';
        
        text = `
╔═══════════════════════════╗
║   👥 *MENTION ALL*        ║
╚═══════════════════════════╝

${customText || '📢 *Perhatian untuk semua member!*'}

━━━━━━━━━━━━━━━━━━━━━━━━━
👇 *Tagged Members:*
`;
        
        let mentions = [];

        for (let participant of chat.participants) {
            mentions.push(`${participant.id.user}@c.us`);
            text += `\n@${participant.id.user}`;
        }

        text += `\n━━━━━━━━━━━━━━━━━━━━━━━━━`;

        await chat.sendMessage(text, { mentions });
        return;
    }

    // Auto Reply berdasarkan keyword
    const lowerCaseMsg = message.body.toLowerCase();
    for (const [keyword, reply] of Object.entries(autoReplyDatabase)) {
        if (lowerCaseMsg.includes(keyword)) {
            await message.reply(reply);
            return;
        }
    }

    // Auto reply untuk mention di grup
    if (isGroup && message.mentionedIds.length > 0) {
        const botNumber = client.info.wid.user;
        if (message.mentionedIds.some(id => id.user === botNumber)) {
            await message.reply('👋 *Halo!*\n\n━━━━━━━━━━━━━━━\n✨ Ada yang bisa aku bantu?\n💡 Ketik *!help* untuk lihat menu\n━━━━━━━━━━━━━━━');
        }
    }
});

// Event ketika ada member baru di grup
client.on('group_join', async (notification) => {
    const chat = await notification.getChat();
    const contact = await notification.getContact();
    
    const welcomeMessage = `
╔═══════════════════════════╗
║   🎉 *WELCOME!*           ║
╚═══════════════════════════╝

👋 Halo @${contact.id.user}!

✨ Selamat datang di grup
   *${chat.name}*

━━━━━━━━━━━━━━━━━━━━━━━━━
💡 Ketik *!help* untuk lihat
   fitur bot yang tersedia!
━━━━━━━━━━━━━━━━━━━━━━━━━

🌟 Semoga betah disini! 🌟
    `;
    
    await chat.sendMessage(welcomeMessage, {
        mentions: [contact]
    });
});

// Event ketika ada member keluar dari grup
client.on('group_leave', async (notification) => {
    const chat = await notification.getChat();
    const contact = await notification.getContact();
    
    const goodbyeMessage = `
╔═══════════════════════════╗
║   👋 *GOODBYE*            ║
╚═══════════════════════════╝

Selamat jalan @${contact.id.user}

━━━━━━━━━━━━━━━━━━━━━━━━━
💭 Terima kasih telah menjadi
   bagian dari grup ini
━━━━━━━━━━━━━━━━━━━━━━━━━

🌟 Semoga sukses selalu! 🌟
    `;
    
    await chat.sendMessage(goodbyeMessage, {
        mentions: [contact]
    });
});

// Error handling
client.on('auth_failure', (msg) => {
    console.error('❌ Autentikasi gagal:', msg);
});

client.on('disconnected', (reason) => {
    console.log('❌ Bot terputus:', reason);
});

// Inisialisasi bot
console.log('🚀 Memulai WhatsApp Bot...');
console.log('📁 Session akan disimpan di folder:', SESSION_DIR);
console.log('💡 Jika sudah pernah login, bot akan otomatis tersambung\n');
client.initialize();

// Handle process termination
process.on('SIGINT', async () => {
    console.log('\n🛑 Menghentikan bot...');
    await client.destroy();
    process.exit(0);
});