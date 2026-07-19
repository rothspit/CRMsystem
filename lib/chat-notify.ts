import nodemailer from 'nodemailer'

/**
 * Optional staff notification when a customer sends a chat message.
 * Configure via env; silently no-ops when unset.
 */
export async function notifyStaffNewChatMessage(input: {
  message: string
  sessionId: string
  phone?: string
  customerName?: string
}): Promise<void> {
  const host = process.env.CHAT_SMTP_HOST
  const user = process.env.CHAT_SMTP_USER
  const pass = process.env.CHAT_SMTP_PASS
  const to = process.env.CHAT_NOTIFY_TO || user

  if (!host || !user || !pass || !to) {
    return
  }

  const port = parseInt(process.env.CHAT_SMTP_PORT || '465', 10)
  const secure = process.env.CHAT_SMTP_SECURE !== 'false'
  const from = process.env.CHAT_SMTP_FROM || `アイドル学園チャット <${user}>`
  const adminUrl =
    process.env.CHAT_ADMIN_URL || 'https://idolgakuen.jp/admin/chat'

  const who = [input.customerName, input.phone].filter(Boolean).join(' / ') || '匿名'

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  })

  await transporter.sendMail({
    from,
    to,
    subject: `【チャット着信】${who}`,
    text: [
      'ウェブサイトから新しいチャットメッセージが届きました。',
      '',
      `顧客: ${who}`,
      '',
      '--------------------------------------------------',
      '【メッセージ内容】',
      input.message,
      '--------------------------------------------------',
      '',
      `セッション: ${input.sessionId}`,
      `管理画面: ${adminUrl}`,
    ].join('\n'),
  })
}
