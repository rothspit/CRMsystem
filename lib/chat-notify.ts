import nodemailer from 'nodemailer'

/**
 * Optional staff notification when a customer sends a chat message.
 * Configure via env; silently no-ops when unset.
 */
export async function notifyStaffNewChatMessage(input: {
  message: string
  sessionId: string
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

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  })

  await transporter.sendMail({
    from,
    to,
    subject: '【チャット着信】お客様からメッセージが届きました',
    text: [
      'ウェブサイトから新しいチャットメッセージが届きました。',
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
