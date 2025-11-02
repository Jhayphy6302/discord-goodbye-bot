const {
  Client,
  GatewayIntentBits,
  Partials,
  AttachmentBuilder,
  EmbedBuilder,
} = require("discord.js");
const Canvas = require("canvas");
require("dotenv").config();

// 🆕 Register font
Canvas.registerFont("./Audiowide-Regular.ttf", { family: "Audiowide" });

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
  ],
  partials: [Partials.Channel],
});

client.once("clientReady", () => {
  console.log(`✅ Goodbye Bot logged in as ${client.user.tag}`);
});

client.on("guildMemberRemove", async (member) => {
  const channelId = "1434375110793363507"; // 👈 Replace with goodbye channel ID
  const channel = member.guild.channels.cache.get(channelId);
  if (!channel) return console.log("⚠️ Goodbye channel not found!");

  try {
    const canvas = Canvas.createCanvas(800, 300);
    const ctx = canvas.getContext("2d");

    const background = await Canvas.loadImage("Banner.png");
    ctx.drawImage(background, 0, 0, canvas.width, canvas.height);

    // Avatar
    const avatar = await Canvas.loadImage(
      member.user.displayAvatarURL({ extension: "png", size: 256 })
    );
    ctx.save();
    ctx.beginPath();
    ctx.arc(150, 150, 75, 0, Math.PI * 2, true);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(avatar, 75, 75, 150, 150);
    ctx.restore();

    // Text
    ctx.font = "bold 45px Audiowide";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("GOODBYE", 270, 150);

    ctx.fillStyle = "#931212ff";
    let username = member.user.username;
    let fontSize = 55;
    if (username.length > 12) fontSize = 45;
    if (username.length > 18) fontSize = 35;
    ctx.font = `bold ${fontSize}px Audiowide`;

    const textWidth = ctx.measureText(username).width;
    const startX = 270 + (400 - textWidth) / 2;
    ctx.fillText(username, startX, 230);

    const attachment = new AttachmentBuilder(canvas.toBuffer("image/png"), {
      name: "goodbye.png",
    });

    let webhook = (await channel.fetchWebhooks()).find(
      (wh) => wh.name === "Jhay Goodbye Bot"
    );

    const isStale =
      !webhook ||
      webhook.name !== "Jhay Goodbye Bot" ||
      !webhook.avatar ||
      webhook.avatarURL() !== client.user.displayAvatarURL();

    if (isStale) {
      if (webhook) {
        try {
          await webhook.delete();
        } catch (err) {
          console.warn("⚠️ Couldn't delete old webhook:", err.message);
        }
      }

      webhook = await channel.createWebhook({
        name: "Jhay Goodbye Bot",
        avatar: client.user.displayAvatarURL(),
      });

      console.log("✅ Created fresh webhook for goodbye messages.");
    }

    const embed = new EmbedBuilder()
      .setDescription(
        `🫡 **Attention, troops!** ${member.user.username} is signing off.\n\nThis is **Commander 6302** speaking — the camp won’t be the same without you, soldier.\nYour service was honorable. **Dismissed with pride!** 🎖️ SALUTE!!`
      )
      .setColor("#FF4040")
      .setImage("attachment://goodbye.png")
      .setFooter({ text: "Goodbye from Jhay Tech Server!   -Semper Fi" });

    await webhook.send({
      content: `👋 **Goodbye ${member.user.username}!**`,
      embeds: [embed],
      files: [attachment],
      username: "Jhay Goodbye Bot",
      avatarURL: client.user.displayAvatarURL(),
    });

    console.log(`✅ Sent goodbye message for ${member.user.tag}`);
  } catch (error) {
    console.error("❌ Error sending goodbye message:", error);
  }
});

client.login(process.env.GOODBYE_TOKEN);
