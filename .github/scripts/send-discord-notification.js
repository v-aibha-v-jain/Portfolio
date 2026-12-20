const fs = require('node:fs');

const event = JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
const payload = event.client_payload;
const noMentions = { parse: [] };
const truncate = (value, limit) => value.slice(0, limit);

if (!payload || typeof payload !== 'object') {
  throw new Error('The dispatch event is missing its client payload.');
}

let webhookUrl;
let embed;

if (event.action === 'portfolio-contact-message') {
  webhookUrl = process.env.DISCORD_MESSAGES_WEBHOOK_URL;
  embed = {
    title: 'New portfolio contact',
    color: 5793266,
    timestamp: payload.submittedAt,
    fields: [
      { name: 'Name', value: truncate(payload.name, 120), inline: true },
      { name: 'Email', value: truncate(payload.email, 254), inline: true },
      { name: 'Subject', value: truncate(payload.subject, 200) },
      { name: 'Message', value: truncate(payload.message, 1000) }
    ]
  };
} else if (event.action === 'portfolio-newsletter-subscriber') {
  webhookUrl = process.env.DISCORD_SUBS_WEBHOOK_URL;
  embed = {
    title: 'New newsletter subscriber',
    color: 5793266,
    timestamp: payload.submittedAt,
    fields: [{ name: 'Email', value: truncate(payload.email, 254) }]
  };
} else {
  throw new Error(`Unsupported dispatch event: ${event.action}`);
}

if (!webhookUrl) {
  throw new Error('The Discord webhook secret for this event is not configured.');
}

fetch(webhookUrl, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ embeds: [embed], allowed_mentions: noMentions })
}).then((response) => {
  if (!response.ok) {
    throw new Error(`Discord webhook returned HTTP ${response.status}.`);
  }
}).catch((error) => {
  console.error('Discord notification delivery failed.', { name: error.name });
  process.exitCode = 1;
});
